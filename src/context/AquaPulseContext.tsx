import { createContext, useContext, useState, useEffect, useCallback, useRef, type ReactNode } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  limit,
  onSnapshot,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, githubProvider, handleFirestoreError, OperationType, testFirestoreConnection } from '../lib/firebase';
import {
  INITIAL_ZONES,
  INITIAL_SENSORS,
  INITIAL_ALERTS,
  INITIAL_TECHNICIANS,
  INITIAL_TASKS,
  INITIAL_LOGS,
  INITIAL_SETTINGS,
  INITIAL_ANOMALIES,
  DEMO_USERS,
} from '../data/seedData';
import { evaluateSurgeAwareState, type DetectionEvaluation } from '../lib/detectionEngine';
import type {
  Zone,
  Sensor,
  AlertItem,
  Technician,
  MaintenanceTask,
  ActivityLog,
  SystemSettings,
  AnomalyRecord,
  SimScenario,
  SimTelemetryPoint,
  UserProfile,
  UserRole,
  PageId,
  DemoUserRecord,
  OperatingState,
} from '../types';

const STORAGE_KEY = 'aquapulse_iws_state_v1';

interface SimState {
  running: boolean;
  scenario: SimScenario;
  targetZoneId: string;
  operatingState: OperatingState;
  surgeMaskRemainingSec: number; // simulated countdown for masking window
  elapsedSec: number;
  qIn: number;
  qOut: number;
  pIn: number;
  pOut: number;
  sensorOffline: boolean;
  evaluation: DetectionEvaluation;
  history: SimTelemetryPoint[];
  lastAlertScenario: string | null;
}

interface ToastMessage {
  id: string;
  tone: 'info' | 'success' | 'warning' | 'critical';
  title: string;
  detail?: string;
}

interface AquaPulseContextValue {
  user: UserProfile | null;
  authReady: boolean;
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  firestoreSynced: boolean;
  seeding: boolean;

  // Auth actions
  loginWithGithub: () => Promise<{ ok: boolean; error?: string }>;
  loginWithEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerWithEmail: (name: string, email: string, password: string, role: UserRole, municipality: string) => Promise<{ ok: boolean; error?: string }>;
  loginAsDemoRole: (role: UserRole) => void;
  logout: () => Promise<void>;
  updateUserProfile: (patch: Partial<Pick<UserProfile, 'name' | 'phone' | 'municipality' | 'assignedZone'>>) => Promise<void>;
  seedDemoDataToFirestore: () => Promise<void>;

  // Domain state
  zones: Zone[];
  sensors: Sensor[];
  alerts: AlertItem[];
  technicians: Technician[];
  tasks: MaintenanceTask[];
  logs: ActivityLog[];
  settings: SystemSettings;
  anomalies: AnomalyRecord[];
  directoryUsers: DemoUserRecord[];
  totalWaterSavedLiters: number;

  // Zone / Map focus
  selectedZoneId: string | null;
  setSelectedZoneId: (id: string | null) => void;

  // Live simulation
  sim: SimState;
  triggerSimScenario: (scenario: SimScenario) => void;
  setSimZone: (zoneId: string) => void;
  resetSimulation: () => void;
  fastForwardMasking: () => void;

  // Mutations
  addSensor: (sensor: Omit<Sensor, 'ownerId' | 'updatedAt'>) => Promise<void>;
  updateSensor: (id: string, patch: Partial<Sensor>) => Promise<void>;
  deleteSensor: (id: string) => Promise<void>;
  toggleSensorActive: (id: string) => Promise<void>;

  acknowledgeAlert: (id: string) => Promise<void>;
  assignTechnicianToAlert: (alertId: string, techId: string) => Promise<void>;
  resolveAlert: (id: string, waterSavedLiters?: number) => Promise<void>;

  createTask: (task: Omit<MaintenanceTask, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateTaskStatus: (id: string, status: MaintenanceTask['status'], waterSavedLiters?: number) => Promise<void>;

  updateZone: (id: string, patch: Partial<Zone>) => Promise<void>;
  addZone: (zone: Omit<Zone, 'ownerId' | 'updatedAt'>) => Promise<void>;

  updateSettings: (patch: Partial<Omit<SystemSettings, 'ownerId' | 'updatedAt'>>) => Promise<void>;
  updateDirectoryUserRole: (uid: string, role: UserRole) => void;

  // Notifications
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

const AquaPulseContext = createContext<AquaPulseContextValue | null>(null);

function formatClock(d = new Date()) {
  return d.toLocaleTimeString('en-IN', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function makeInitialSim(settings: SystemSettings): SimState {
  const evaluation = evaluateSurgeAwareState({
    qIn: 0,
    qOut: 0,
    pIn: 0.04,
    pOut: 0.02,
    state: 'dry',
    durationSec: 0,
    settings,
  });
  return {
    running: false,
    scenario: 'dry',
    targetZoneId: 'zone-sec-1',
    operatingState: 'dry',
    surgeMaskRemainingSec: 0,
    elapsedSec: 0,
    qIn: 0,
    qOut: 0,
    pIn: 0.04,
    pOut: 0.02,
    sensorOffline: false,
    evaluation,
    history: [
      { time: formatClock(), qIn: 0, qOut: 0, pIn: 0.04, pOut: 0.02, imbalance: 0, state: 'dry' },
    ],
    lastAlertScenario: null,
  };
}

function loadLocal<T>(fallback: T, key: string): T {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed[key] ?? fallback;
  } catch {
    return fallback;
  }
}

export function AquaPulseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [firestoreSynced, setFirestoreSynced] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [zones, setZones] = useState<Zone[]>(() => loadLocal(INITIAL_ZONES, 'zones'));
  const [sensors, setSensors] = useState<Sensor[]>(() => loadLocal(INITIAL_SENSORS, 'sensors'));
  const [alerts, setAlerts] = useState<AlertItem[]>(() => loadLocal(INITIAL_ALERTS, 'alerts'));
  const [technicians, setTechnicians] = useState<Technician[]>(() => loadLocal(INITIAL_TECHNICIANS, 'technicians'));
  const [tasks, setTasks] = useState<MaintenanceTask[]>(() => loadLocal(INITIAL_TASKS, 'tasks'));
  const [logs, setLogs] = useState<ActivityLog[]>(() => loadLocal(INITIAL_LOGS, 'logs'));
  const [settings, setSettings] = useState<SystemSettings>(() => loadLocal(INITIAL_SETTINGS, 'settings'));
  const [anomalies, setAnomalies] = useState<AnomalyRecord[]>(() => loadLocal(INITIAL_ANOMALIES, 'anomalies'));
  const [directoryUsers, setDirectoryUsers] = useState<DemoUserRecord[]>(DEMO_USERS);
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>('zone-sec-2');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [sim, setSim] = useState<SimState>(() => makeInitialSim(INITIAL_SETTINGS));

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const zonesRef = useRef(zones);
  zonesRef.current = zones;
  const userRef = useRef(user);
  userRef.current = user;

  const isFirebaseUser = Boolean(user && user.authMode === 'firebase');

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [{ ...toast, id }, ...prev].slice(0, 4));
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist demo state to localStorage (debounced gently on meaningful changes)
  useEffect(() => {
    if (isFirebaseUser) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ zones, sensors, alerts, technicians, tasks, logs, settings, anomalies })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [zones, sensors, alerts, technicians, tasks, logs, settings, anomalies, isFirebaseUser]);

  // Test Firestore connection at boot
  useEffect(() => {
    void testFirestoreConnection();
  }, []);

  // Observe Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const ref = doc(db, 'users', fbUser.uid);
        try {
          const snap = await getDoc(ref);
          if (snap.exists()) {
            const data = snap.data() as UserProfile;
            setUser({ ...data, authMode: 'firebase', isDemo: false });
          } else {
            const now = new Date().toISOString();
            const isOwnerAdmin = fbUser.email === 'minajtadvi7@gmail.com' && fbUser.emailVerified;
            const newProfile: UserProfile = {
              uid: fbUser.uid,
              name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Municipal Operator',
              email: fbUser.email || 'user@aquapulse.local',
              phone: '',
              role: isOwnerAdmin ? 'super_admin' : 'monitoring_operator',
              municipality: 'Jalgaon Municipal Corp',
              assignedZone: isOwnerAdmin ? 'All Sectors' : 'Central SCADA',
              createdAt: now,
              updatedAt: now,
            };
            await setDoc(ref, newProfile);
            setUser({ ...newProfile, authMode: 'firebase', isDemo: false });
          }
        } catch (err) {
          console.warn('Could not read/create user profile in Firestore; falling back to local profile view.', err);
          setUser({
            uid: fbUser.uid,
            name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Operator',
            email: fbUser.email || '',
            role: 'monitoring_operator',
            municipality: 'Jalgaon Municipal Corp',
            authMode: 'firebase',
            isDemo: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Attach bounded Firestore listeners when a Firebase user is signed in
  useEffect(() => {
    if (!authReady || !user || user.authMode !== 'firebase') {
      setFirestoreSynced(false);
      return;
    }
    const uid = user.uid;
    const unsubs: (() => void)[] = [];

    const listen = <T,>(
      colName: string,
      setter: (items: T[]) => void,
      onHasData?: (has: boolean) => void
    ) => {
      const q = query(collection(db, colName), where('ownerId', '==', uid), limit(50));
      const u = onSnapshot(
        q,
        (snap) => {
          setFirestoreSynced(true);
          if (!snap.empty) {
            setter(snap.docs.map((d) => d.data() as T));
            onHasData?.(true);
          } else {
            onHasData?.(false);
          }
        },
        (error) => {
          try {
            handleFirestoreError(error, OperationType.LIST, colName);
          } catch {
            // handled via console logging in helper
          }
        }
      );
      unsubs.push(u);
    };

    listen<Zone>('zones', (docs) => {
      setZones((prev) =>
        docs.map((z) => {
          const match = prev.find((p) => p.id === z.id) || INITIAL_ZONES.find((p) => p.id === z.id);
          return match ? { ...match, ...z } : z;
        })
      );
    });
    listen<Sensor>('sensors', (docs) => {
      setSensors((prev) =>
        docs.map((s) => {
          const match = prev.find((p) => p.id === s.id) || INITIAL_SENSORS.find((p) => p.id === s.id);
          return { ...s, history: match?.history || INITIAL_SENSORS[0].history };
        })
      );
    });
    listen<AlertItem>('alerts', (docs) => {
      setAlerts(docs.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)));
    });
    listen<Technician>('technicians', (docs) => {
      setTechnicians((prev) =>
        docs.map((t) => {
          const match = prev.find((p) => p.id === t.id) || INITIAL_TECHNICIANS.find((p) => p.id === t.id);
          return { ...t, coord: match?.coord || [21.0077, 75.5626] };
        })
      );
    });
    listen<MaintenanceTask>('tasks', setTasks);
    listen<ActivityLog>('activityLogs', (docs) => {
      setLogs(docs.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 30));
    });

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [authReady, user]);

  const appendLog = useCallback(
    async (action: string, category: ActivityLog['category'], actorOverride?: string) => {
      const now = new Date().toISOString();
      const entry: ActivityLog = {
        id: `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        actor: actorOverride || userRef.current?.name || 'System',
        action: action.slice(0, 235),
        category,
        ownerId: userRef.current?.uid || 'demo-owner',
        createdAt: now,
      };
      setLogs((prev) => [entry, ...prev].slice(0, 35));
      if (userRef.current?.authMode === 'firebase') {
        try {
          await setDoc(doc(db, 'activityLogs', entry.id), entry);
        } catch {
          // non-blocking audit log write
        }
      }
    },
    []
  );

  // Strip local-only UI geometry fields before persisting to Firestore blueprint
  const sanitizeZoneForDb = (z: Zone) => ({
    id: z.id,
    name: z.name.slice(0, 100),
    sector: z.sector.slice(0, 40),
    pipelineId: z.pipelineId.slice(0, 64),
    status: z.status,
    operatingState: z.operatingState,
    inletFlow: z.inletFlow,
    outletFlow: z.outletFlow,
    inletPressure: z.inletPressure,
    outletPressure: z.outletPressure,
    imbalance: z.imbalance,
    lossPercent: z.lossPercent,
    leakSeverity: z.leakSeverity,
    ownerId: userRef.current?.uid || z.ownerId,
    updatedAt: new Date().toISOString(),
  });

  const sanitizeSensorForDb = (s: Sensor) => ({
    id: s.id,
    name: s.name.slice(0, 120),
    zoneId: s.zoneId,
    location: s.location.slice(0, 160),
    type: s.type,
    controller: s.controller.slice(0, 60),
    lorawanStatus: s.lorawanStatus,
    flowRate: s.flowRate,
    pressure: s.pressure,
    battery: Math.min(100, Math.max(0, s.battery)),
    active: s.active,
    status: s.status,
    lastSeen: s.lastSeen.slice(0, 60),
    ownerId: userRef.current?.uid || s.ownerId,
    updatedAt: new Date().toISOString(),
  });

  const seedDemoDataToFirestore = useCallback(async () => {
    if (!userRef.current || userRef.current.authMode !== 'firebase') return;
    setSeeding(true);
    try {
      const uid = userRef.current.uid;
      const now = new Date().toISOString();
      const batch = writeBatch(db);
      INITIAL_ZONES.forEach((z) => {
        batch.set(doc(db, 'zones', z.id), { ...sanitizeZoneForDb(z), ownerId: uid, updatedAt: now });
      });
      INITIAL_SENSORS.slice(0, 8).forEach((s) => {
        batch.set(doc(db, 'sensors', s.id), { ...sanitizeSensorForDb(s), ownerId: uid, updatedAt: now });
      });
      INITIAL_ALERTS.forEach((a) => {
        batch.set(doc(db, 'alerts', a.id), { ...a, ownerId: uid, createdAt: now, updatedAt: now });
      });
      INITIAL_TECHNICIANS.forEach((t) => {
        batch.set(doc(db, 'technicians', t.id), {
          id: t.id,
          name: t.name,
          assignedZone: t.assignedZone,
          currentTask: t.currentTask,
          contact: t.contact,
          availability: t.availability,
          completionRate: t.completionRate,
          avgResponseMin: t.avgResponseMin,
          ownerId: uid,
          updatedAt: now,
        });
      });
      INITIAL_TASKS.forEach((tk) => {
        batch.set(doc(db, 'tasks', tk.id), { ...tk, ownerId: uid, createdAt: now, updatedAt: now });
      });
      batch.set(doc(db, 'settings', uid), { ...settingsRef.current, ownerId: uid, updatedAt: now });
      await batch.commit();
      pushToast({ tone: 'success', title: 'Synced demo network to Firestore', detail: 'Zones, sensors, alerts, and crew saved to cloud database.' });
      void appendLog('Seeded initial Jalgaon DMA dataset to Firestore', 'settings');
    } catch (error) {
      pushToast({ tone: 'warning', title: 'Cloud seed failed', detail: 'Check Firestore rules or connection.' });
      handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
    } finally {
      setSeeding(false);
    }
  }, [appendLog, pushToast]);

  // Auth actions
  const loginWithGithub = useCallback(async () => {
    try {
      await signInWithPopup(auth, githubProvider);
      pushToast({ tone: 'success', title: 'Signed in with GitHub', detail: 'Connected to AquaPulse cloud workspace.' });
      return { ok: true };
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        return {
          ok: false,
          error: 'GitHub sign-in is not enabled in Firebase Console yet. Enable it under Authentication > Sign-in method > GitHub with your GitHub OAuth App Client ID and Secret.',
        };
      }
      if (code === 'auth/account-exists-with-different-credential') {
        return {
          ok: false,
          error: 'An account already exists with this email using another sign-in method. Sign in with your email and password instead.',
        };
      }
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'GitHub sign-in was cancelled or failed.',
      };
    }
  }, [pushToast]);

  const hashPassword = async (password: string): Promise<string> => {
    try {
      const data = new TextEncoder().encode(`aquapulse-local:${password}`);
      const buf = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      return `fallback-${password.length}`;
    }
  };

  const LOCAL_USERS_KEY = 'aquapulse_local_users_v1';

  const readLocalUsers = (): Record<string, { profile: UserProfile; hash: string }> => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '{}');
    } catch {
      return {};
    }
  };

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      pushToast({ tone: 'success', title: 'Signed in', detail: `Welcome back, ${email}` });
      return { ok: true };
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        const key = email.toLowerCase();
        const localUsers = readLocalUsers();
        const hash = await hashPassword(password);
        const existing = localUsers[key];
        if (existing) {
          if (existing.hash !== hash) {
            return { ok: false, error: 'Incorrect password for this local account.' };
          }
          setUser({ ...existing.profile, authMode: 'demo', isDemo: true });
          setActivePage('dashboard');
          pushToast({
            tone: 'info',
            title: `Signed in locally as ${existing.profile.name}`,
            detail: 'Enable Email/Password in Firebase Console for cloud sync.',
          });
          return { ok: true };
        }
        const now = new Date().toISOString();
        const displayName = email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || 'Operator';
        const profile: UserProfile = {
          uid: `local-${Date.now().toString(36)}`,
          name: displayName,
          email: key,
          phone: '',
          role: 'monitoring_operator',
          municipality: 'Jalgaon Municipal Corp',
          assignedZone: 'Central SCADA',
          isDemo: true,
          authMode: 'demo',
          createdAt: now,
          updatedAt: now,
        };
        localUsers[key] = { profile, hash };
        try {
          localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(localUsers));
        } catch {
          // ignore storage quota errors
        }
        setUser(profile);
        setActivePage('dashboard');
        pushToast({
          tone: 'info',
          title: `Signed in locally as ${profile.name}`,
          detail: 'Saved in this browser. Enable Email/Password in Firebase Console for cloud sync.',
        });
        return { ok: true };
      }
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Invalid email or password.',
      };
    }
  }, [pushToast]);

  const registerWithEmail = useCallback(
    async (name: string, email: string, password: string, role: UserRole, municipality: string) => {
      try {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(cred.user, { displayName: name });
        const now = new Date().toISOString();
        const safeRole: UserRole = role === 'super_admin' ? 'monitoring_operator' : role;
        const profile: UserProfile = {
          uid: cred.user.uid,
          name,
          email,
          role: safeRole,
          municipality,
          assignedZone: safeRole === 'field_technician' ? 'Sector 2' : 'Central SCADA',
          createdAt: now,
          updatedAt: now,
        };
        await setDoc(doc(db, 'users', cred.user.uid), profile);
        setUser({ ...profile, authMode: 'firebase', isDemo: false });
        pushToast({ tone: 'success', title: 'Account created', detail: `Signed in as ${name}.` });
        return { ok: true };
      } catch (err: unknown) {
        const code = (err as { code?: string })?.code || '';
        if (code === 'auth/operation-not-allowed') {
          const key = email.toLowerCase();
          const localUsers = readLocalUsers();
          if (localUsers[key]) {
            return { ok: false, error: 'An account with this email already exists on this device. Use Sign In instead.' };
          }
          const now = new Date().toISOString();
          const safeRole: UserRole = role === 'super_admin' ? 'monitoring_operator' : role;
          const profile: UserProfile = {
            uid: `local-${Date.now().toString(36)}`,
            name,
            email: key,
            phone: '',
            role: safeRole,
            municipality,
            assignedZone: safeRole === 'field_technician' ? 'Sector 2' : 'Central SCADA',
            isDemo: true,
            authMode: 'demo',
            createdAt: now,
            updatedAt: now,
          };
          localUsers[key] = { profile, hash: await hashPassword(password) };
          try {
            localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(localUsers));
          } catch {
            // ignore storage quota errors
          }
          setUser(profile);
          setActivePage('dashboard');
          pushToast({
            tone: 'info',
            title: `Account created locally for ${name}`,
            detail: 'Saved in this browser. Enable Email/Password in Firebase Console for cloud sync.',
          });
          return { ok: true };
        }
        return { ok: false, error: err instanceof Error ? err.message : 'Registration failed.' };
      }
    },
    [pushToast]
  );

  const loginAsDemoRole = useCallback(
    (role: UserRole) => {
      const now = new Date().toISOString();
      const presets: Record<UserRole, UserProfile> = {
        super_admin: {
          uid: 'demo-admin',
          name: 'Dr. R. Kumar',
          email: 'admin@aquapulse-jalgaon.gov.in',
          phone: '+91 257 222 4100',
          role: 'super_admin',
          municipality: 'Jalgaon Municipal Corp',
          assignedZone: 'All Sectors',
          isDemo: true,
          authMode: 'demo',
          createdAt: now,
          updatedAt: now,
        },
        field_technician: {
          uid: 'demo-tech',
          name: 'Rohan Deshmukh',
          email: 'rohan.tech@aquapulse-jalgaon.gov.in',
          phone: '+91 98230 44120',
          role: 'field_technician',
          municipality: 'Jalgaon Municipal Corp',
          assignedZone: 'Sector 2',
          isDemo: true,
          authMode: 'demo',
          createdAt: now,
          updatedAt: now,
        },
        monitoring_operator: {
          uid: 'demo-op',
          name: 'Meera Joshi',
          email: 'meera.ops@aquapulse-jalgaon.gov.in',
          phone: '+91 94239 11208',
          role: 'monitoring_operator',
          municipality: 'Jalgaon Municipal Corp',
          assignedZone: 'Central SCADA',
          isDemo: true,
          authMode: 'demo',
          createdAt: now,
          updatedAt: now,
        },
      };
      setUser(presets[role]);
      setActivePage('dashboard');
      pushToast({ tone: 'info', title: `Signed in (Demo): ${presets[role].name}`, detail: 'Changes save locally in this browser.' });
    },
    [pushToast]
  );

  const logout = useCallback(async () => {
    if (userRef.current?.authMode === 'firebase') {
      await signOut(auth);
    }
    setUser(null);
    setActivePage('dashboard');
  }, []);

  const updateUserProfile = useCallback(
    async (patch: Partial<Pick<UserProfile, 'name' | 'phone' | 'municipality' | 'assignedZone'>>) => {
      if (!userRef.current) return;
      const now = new Date().toISOString();
      const updated: UserProfile = { ...userRef.current, ...patch, updatedAt: now };
      setUser(updated);
      if (updated.authMode === 'firebase') {
        try {
          await updateDoc(doc(db, 'users', updated.uid), {
            name: updated.name,
            phone: updated.phone || '',
            municipality: updated.municipality,
            assignedZone: updated.assignedZone || '',
            updatedAt: now,
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${updated.uid}`);
        }
      }
      pushToast({ tone: 'success', title: 'Profile updated' });
    },
    [pushToast]
  );

  // Subtle ambient telemetry jitter on active zones (keeps overview feeling alive without spamming Firestore!)
  useEffect(() => {
    const id = window.setInterval(() => {
      setZones((prev) =>
        prev.map((z) => {
          if (z.operatingState === 'dry') return z;
          if (z.id === sim.targetZoneId && sim.running) return z;
          const jitter = (Math.random() - 0.5) * 1.4;
          const nextIn = Math.max(0, Number((z.inletFlow + jitter).toFixed(1)));
          const ratio = z.inletFlow > 0 ? z.outletFlow / z.inletFlow : 0.97;
          const nextOut = Math.max(0, Number((nextIn * ratio + (Math.random() - 0.5) * 0.6).toFixed(1)));
          const imb = Number((nextIn - nextOut).toFixed(1));
          const loss = nextIn > 0.5 ? Number(((imb / nextIn) * 100).toFixed(1)) : 0;
          return { ...z, inletFlow: nextIn, outletFlow: nextOut, imbalance: imb, lossPercent: loss };
        })
      );
    }, 3200);
    return () => window.clearInterval(id);
  }, [sim.targetZoneId, sim.running]);

  // Helper to emit alert + anomaly + update zone status from simulation
  const applySimEffects = useCallback(
    (scenario: SimScenario, qIn: number, qOut: number, pIn: number, pOut: number, state: OperatingState, evaluation: DetectionEvaluation, zoneId: string) => {
      const zone = zonesRef.current.find((z) => z.id === zoneId);
      if (!zone) return;

      const nextStatus =
        evaluation.classification === 'confirmed_leak' || evaluation.classification === 'contamination_risk'
          ? 'critical'
          : evaluation.classification === 'suspicious'
          ? 'warning'
          : state === 'dry'
          ? 'normal'
          : 'active_supply';

      setZones((prev) =>
        prev.map((z) =>
          z.id === zoneId
            ? {
                ...z,
                status: nextStatus,
                operatingState: state,
                inletFlow: qIn,
                outletFlow: qOut,
                inletPressure: pIn,
                outletPressure: pOut,
                imbalance: evaluation.imbalance,
                lossPercent: evaluation.lossPercent,
                leakSeverity: evaluation.severity,
                leakCoord:
                  evaluation.classification === 'confirmed_leak' || evaluation.classification === 'suspicious'
                    ? z.leakCoord || z.coords[Math.floor(z.coords.length / 2)]
                    : z.status === 'critical'
                    ? z.leakCoord
                    : undefined,
                lastDetectionTime: evaluation.shouldAlert ? formatClock() : z.lastDetectionTime,
                updatedAt: new Date().toISOString(),
              }
            : z
        )
      );

      // Push anomaly record
      const anomaly: AnomalyRecord = {
        id: `ANM-${Date.now().toString().slice(-5)}`,
        timestamp: formatClock(),
        zoneId: zone.id,
        zoneName: zone.name,
        inletFlow: qIn,
        outletFlow: qOut,
        pressureDiff: evaluation.pressureDiff,
        imbalance: evaluation.imbalance,
        lossPercent: evaluation.lossPercent,
        abnormalDurationSec: state === 'steady_flow' ? 45 : 15,
        operatingState: state,
        anomalyScore: evaluation.anomalyScore,
        classification: evaluation.classification,
        severity: evaluation.severity,
        explanation: evaluation.explanation,
      };
      setAnomalies((prev) => [anomaly, ...prev].slice(0, 18));

      // Automatically generate alert on suspicious/critical events
      if (evaluation.shouldAlert && evaluation.alertType) {
        const now = new Date().toISOString();
        const alertId = `ALT-${Date.now().toString().slice(-4)}`;
        const recommendedAction =
          evaluation.alertType === 'negative_pressure'
            ? 'Inspect air-release valves immediately, flag potential groundwater intrusion, and run chlorine residual check before next supply.'
            : evaluation.alertType === 'sensor_disconnected'
            ? 'Verify ESP32 power rail, battery charge, and LoRaWAN gateway RSSI.'
            : evaluation.severity === 'critical'
            ? `Dispatch field crew immediately to ${zone.sector} (${zone.pipelineId}), isolate valve segment, and confirm underground burst.`
            : `Monitor ${zone.sector} for 5 minutes and inspect lateral tee connections for seepage.`;

        const newAlert: AlertItem = {
          id: alertId,
          type: evaluation.alertType,
          zoneId: zone.id,
          zoneName: zone.name,
          severity: evaluation.severity === 'none' ? 'medium' : evaluation.severity,
          status: 'pending',
          sensorInfo: `${zone.pipelineId} · Q_in ${qIn.toFixed(1)} vs Q_out ${qOut.toFixed(1)} L/min · ΔP ${evaluation.pressureDiff.toFixed(2)} bar`,
          summary: evaluation.explanation.slice(0, 390),
          recommendedAction,
          timestamp: `2026-12-31 ${formatClock()}`,
          estimatedLossLph: Math.max(0, Math.round(evaluation.imbalance * 60)),
          ownerId: userRef.current?.uid || 'demo-owner',
          createdAt: now,
          updatedAt: now,
        };
        setAlerts((prev) => [newAlert, ...prev]);
        setSelectedZoneId(zone.id);
        pushToast({
          tone: evaluation.severity === 'critical' ? 'critical' : 'warning',
          title: `Alert ${alertId}: ${evaluation.alertType.replace(/_/g, ' ')}`,
          detail: `${zone.sector} · ${evaluation.lossPercent > 0 ? `${evaluation.lossPercent}% loss` : `${Math.min(pIn, pOut).toFixed(2)} bar`}`,
        });
        void appendLog(`Simulator triggered ${scenario} — created alert ${alertId} in ${zone.sector}`, 'alert', 'Simulation Engine');
      } else if (scenario === 'filling_surge') {
        pushToast({
          tone: 'info',
          title: 'Startup surge masked (no false alarm)',
          detail: `Transient ΔP suppressed inside ${settingsRef.current.surgeMaskMinutes}-min window.`,
        });
        void appendLog(`Normal filling surge detected in ${zone.sector} and masked automatically`, 'simulation', 'Surge-Aware Engine');
      }
    },
    [appendLog, pushToast]
  );

  // Live simulation ticker (1.1s interval when running)
  useEffect(() => {
    if (!sim.running) return;
    const timer = window.setInterval(() => {
      setSim((prev) => {
        const nextElapsed = prev.elapsedSec + 1;
        let nextState = prev.operatingState;
        let nextMask = prev.surgeMaskRemainingSec;
        if (prev.scenario === 'filling_surge' && prev.surgeMaskRemainingSec > 0) {
          nextMask = Math.max(0, prev.surgeMaskRemainingSec - 1);
          if (nextMask === 0) {
            nextState = 'steady_flow';
          }
        }

        const n = () => (Math.random() - 0.5) * 1.8;
        const np = () => (Math.random() - 0.5) * 0.08;

        let qIn = prev.qIn;
        let qOut = prev.qOut;
        let pIn = prev.pIn;
        let pOut = prev.pOut;

        if (prev.scenario === 'dry') {
          qIn = 0; qOut = 0; pIn = 0.04; pOut = 0.02;
        } else if (prev.scenario === 'filling_surge' && nextState === 'surge_masking') {
          qIn = Number((158 + Math.sin(nextElapsed * 1.2) * 18).toFixed(1));
          qOut = Number((Math.min(qIn * 0.92, 62 + nextElapsed * 7.5)).toFixed(1));
          pIn = Number((3.85 + Math.cos(nextElapsed * 1.4) * 0.55).toFixed(2));
          pOut = Number((1.45 + nextElapsed * 0.09).toFixed(2));
        } else if (prev.scenario === 'steady_normal' || (prev.scenario === 'filling_surge' && nextState === 'steady_flow')) {
          qIn = Number((122 + n()).toFixed(1));
          qOut = Number((118.4 + n()).toFixed(1));
          pIn = Number((2.95 + np()).toFixed(2));
          pOut = Number((2.81 + np()).toFixed(2));
        } else if (prev.scenario === 'small_leak') {
          qIn = Number((124 + n()).toFixed(1));
          qOut = Number((106.5 + n()).toFixed(1));
          pIn = Number((2.86 + np()).toFixed(2));
          pOut = Number((2.28 + np()).toFixed(2));
        } else if (prev.scenario === 'major_burst') {
          qIn = Number((166 + n()).toFixed(1));
          qOut = Number((94.2 + n()).toFixed(1));
          pIn = Number((3.1 + np()).toFixed(2));
          pOut = Number((1.35 + np()).toFixed(2));
        } else if (prev.scenario === 'negative_pressure') {
          qIn = 0;
          qOut = 0;
          pIn = Number((-0.14 + np() * 0.3).toFixed(2));
          pOut = Number((-0.21 + np() * 0.3).toFixed(2));
        } else if (prev.scenario === 'sensor_failure') {
          qIn = 0; qOut = 0; pIn = 0; pOut = 0;
        }

        const evaluation = evaluateSurgeAwareState({
          qIn,
          qOut,
          pIn,
          pOut,
          state: nextState,
          durationSec: nextElapsed,
          sensorOffline: prev.scenario === 'sensor_failure',
          settings: settingsRef.current,
        });

        const pt: SimTelemetryPoint = {
          time: formatClock(),
          qIn,
          qOut,
          pIn,
          pOut,
          imbalance: evaluation.imbalance,
          state: nextState,
        };

        return {
          ...prev,
          operatingState: nextState,
          surgeMaskRemainingSec: nextMask,
          elapsedSec: nextElapsed,
          qIn,
          qOut,
          pIn,
          pOut,
          evaluation,
          history: [...prev.history, pt].slice(-24),
        };
      });
    }, 1150);
    return () => window.clearInterval(timer);
  }, [sim.running]);

  const triggerSimScenario = useCallback(
    (scenario: SimScenario) => {
      const zoneId = sim.targetZoneId;
      let state: OperatingState = 'steady_flow';
      let maskSec = 0;
      let qIn = 0, qOut = 0, pIn = 0.04, pOut = 0.02;
      let sensorOffline = false;

      if (scenario === 'dry') {
        state = 'dry'; qIn = 0; qOut = 0; pIn = 0.04; pOut = 0.02;
      } else if (scenario === 'filling_surge') {
        state = 'surge_masking'; maskSec = 15; qIn = 164; qOut = 62; pIn = 4.1; pOut = 1.45;
      } else if (scenario === 'steady_normal') {
        state = 'steady_flow'; qIn = 122.4; qOut = 118.6; pIn = 2.95; pOut = 2.81;
      } else if (scenario === 'small_leak') {
        state = 'steady_flow'; qIn = 124.2; qOut = 106.5; pIn = 2.86; pOut = 2.28;
      } else if (scenario === 'major_burst') {
        state = 'steady_flow'; qIn = 166.5; qOut = 94.2; pIn = 3.12; pOut = 1.35;
      } else if (scenario === 'negative_pressure') {
        state = 'dry'; qIn = 0; qOut = 0; pIn = -0.14; pOut = -0.21;
      } else if (scenario === 'sensor_failure') {
        state = 'steady_flow'; qIn = 0; qOut = 0; pIn = 0; pOut = 0; sensorOffline = true;
      }

      const evaluation = evaluateSurgeAwareState({
        qIn,
        qOut,
        pIn,
        pOut,
        state,
        durationSec: 45,
        sensorOffline,
        settings: settingsRef.current,
      });

      setSim((prev) => ({
        ...prev,
        running: scenario !== 'dry',
        scenario,
        operatingState: state,
        surgeMaskRemainingSec: maskSec,
        elapsedSec: 0,
        qIn,
        qOut,
        pIn,
        pOut,
        sensorOffline,
        evaluation,
        history: [
          ...prev.history,
          { time: formatClock(), qIn, qOut, pIn, pOut, imbalance: evaluation.imbalance, state },
        ].slice(-24),
        lastAlertScenario: scenario,
      }));

      applySimEffects(scenario, qIn, qOut, pIn, pOut, state, evaluation, zoneId);
    },
    [sim.targetZoneId, applySimEffects]
  );

  const setSimZone = useCallback((zoneId: string) => {
    setSim((prev) => ({ ...prev, targetZoneId: zoneId }));
    setSelectedZoneId(zoneId);
  }, []);

  const fastForwardMasking = useCallback(() => {
    triggerSimScenario('steady_normal');
    pushToast({ tone: 'success', title: 'Entered Steady Flow Monitoring', detail: '15-minute surge masking window completed.' });
  }, [triggerSimScenario, pushToast]);

  const resetSimulation = useCallback(() => {
    setSim(makeInitialSim(settingsRef.current));
    pushToast({ tone: 'info', title: 'Simulation reset to Dry Mode' });
  }, [pushToast]);

  // CRUD: Sensors
  const addSensor = useCallback(async (data: Omit<Sensor, 'ownerId' | 'updatedAt'>) => {
    const sensor: Sensor = {
      ...data,
      history: [{ time: formatClock(), flowRate: data.flowRate, pressure: data.pressure }],
      ownerId: userRef.current?.uid || 'demo-owner',
      updatedAt: new Date().toISOString(),
    };
    setSensors((prev) => [sensor, ...prev]);
    if (userRef.current?.authMode === 'firebase') {
      try {
        await setDoc(doc(db, 'sensors', sensor.id), sanitizeSensorForDb(sensor));
      } catch (e) {
        handleFirestoreError(e, OperationType.CREATE, `sensors/${sensor.id}`);
      }
    }
    pushToast({ tone: 'success', title: `Added sensor ${sensor.id}` });
    void appendLog(`Added IoT sensor ${sensor.id} (${sensor.location})`, 'sensor');
  }, [appendLog, pushToast]);

  const updateSensor = useCallback(async (id: string, patch: Partial<Sensor>) => {
    let nextObj: Sensor | undefined;
    setSensors((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          nextObj = { ...s, ...patch, updatedAt: new Date().toISOString() };
          return nextObj;
        }
        return s;
      })
    );
    if (userRef.current?.authMode === 'firebase' && nextObj) {
      try {
        await updateDoc(doc(db, 'sensors', id), sanitizeSensorForDb(nextObj));
      } catch (e) {
        handleFirestoreError(e, OperationType.UPDATE, `sensors/${id}`);
      }
    }
    pushToast({ tone: 'success', title: `Updated sensor ${id}` });
  }, [pushToast]);

  const deleteSensor = useCallback(async (id: string) => {
    setSensors((prev) => prev.filter((s) => s.id !== id));
    if (userRef.current?.authMode === 'firebase') {
      try {
        await deleteDoc(doc(db, 'sensors', id));
      } catch (e) {
        handleFirestoreError(e, OperationType.DELETE, `sensors/${id}`);
      }
    }
    pushToast({ tone: 'info', title: `Removed sensor ${id}` });
    void appendLog(`Removed sensor node ${id}`, 'sensor');
  }, [appendLog, pushToast]);

  const toggleSensorActive = useCallback(async (id: string) => {
    let updated: Sensor | undefined;
    setSensors((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const active = !s.active;
          updated = {
            ...s,
            active,
            status: active ? 'normal' : 'offline',
            lorawanStatus: active ? 'connected' : 'offline',
            lastSeen: active ? 'just now' : 'deactivated',
            updatedAt: new Date().toISOString(),
          };
          return updated;
        }
        return s;
      })
    );
    if (userRef.current?.authMode === 'firebase' && updated) {
      try {
        await updateDoc(doc(db, 'sensors', id), sanitizeSensorForDb(updated));
      } catch (e) {
        handleFirestoreError(e, OperationType.UPDATE, `sensors/${id}`);
      }
    }
  }, []);

  // CRUD: Alerts
  const acknowledgeAlert = useCallback(async (id: string) => {
    const now = new Date().toISOString();
    setAlerts((prev) => prev.map((a) => (a.id === id && a.status === 'pending' ? { ...a, status: 'acknowledged', updatedAt: now } : a)));
    if (userRef.current?.authMode === 'firebase') {
      try {
        await updateDoc(doc(db, 'alerts', id), { status: 'acknowledged', updatedAt: now });
      } catch {
        // non-blocking for demo alerts not yet seeded
      }
    }
    pushToast({ tone: 'info', title: `Acknowledged ${id}` });
    void appendLog(`Acknowledged alert ${id}`, 'alert');
  }, [appendLog, pushToast]);

  const assignTechnicianToAlert = useCallback(async (alertId: string, techId: string) => {
    const tech = technicians.find((t) => t.id === techId);
    const alert = alerts.find((a) => a.id === alertId);
    if (!tech || !alert) return;
    const now = new Date().toISOString();
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId
          ? { ...a, status: 'assigned', assignedTechId: tech.id, assignedTechName: tech.name, updatedAt: now }
          : a
      )
    );
    setTechnicians((prev) =>
      prev.map((t) =>
        t.id === techId
          ? { ...t, availability: 'dispatched', currentTask: `Dispatched to ${alert.id} (${alert.zoneName})`, updatedAt: now }
          : t
      )
    );
    const newTask: MaintenanceTask = {
      id: `TSK-${Date.now().toString().slice(-4)}`,
      title: `Resolve ${alert.type.replace(/_/g, ' ')} — ${alert.zoneName}`,
      zoneId: alert.zoneId,
      alertId: alert.id,
      technicianId: tech.id,
      technicianName: tech.name,
      priority: alert.severity,
      status: 'in_progress',
      notes: alert.recommendedAction.slice(0, 380),
      waterSavedLiters: 0,
      ownerId: userRef.current?.uid || 'demo-owner',
      createdAt: now,
      updatedAt: now,
    };
    setTasks((prev) => [newTask, ...prev]);

    if (userRef.current?.authMode === 'firebase') {
      try {
        await updateDoc(doc(db, 'alerts', alertId), { status: 'assigned', assignedTechId: tech.id, assignedTechName: tech.name, updatedAt: now });
        await setDoc(doc(db, 'tasks', newTask.id), newTask);
      } catch {
        // fallback if record was local only
      }
    }
    pushToast({ tone: 'success', title: `Assigned ${tech.name} to ${alertId}`, detail: `Created maintenance task ${newTask.id}.` });
    void appendLog(`Assigned ${tech.name} (${tech.id}) to alert ${alertId}`, 'task');
  }, [alerts, technicians, appendLog, pushToast]);

  const resolveAlert = useCallback(async (id: string, waterSavedLiters = 14200) => {
    const alert = alerts.find((a) => a.id === id);
    const now = new Date().toISOString();
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, status: 'resolved', updatedAt: now } : a)));
    if (alert) {
      setZones((prev) =>
        prev.map((z) =>
          z.id === alert.zoneId
            ? {
                ...z,
                status: z.operatingState === 'dry' ? 'normal' : 'active_supply',
                leakSeverity: 'none',
                leakCoord: undefined,
                imbalance: z.operatingState === 'dry' ? 0 : 2.8,
                lossPercent: z.operatingState === 'dry' ? 0 : 2.4,
                outletFlow: z.operatingState === 'dry' ? 0 : Number((z.inletFlow * 0.976).toFixed(1)),
                updatedAt: now,
              }
            : z
        )
      );
      setTasks((prev) =>
        prev.map((tk) =>
          tk.alertId === id
            ? { ...tk, status: 'completed', waterSavedLiters: tk.waterSavedLiters || waterSavedLiters, updatedAt: now }
            : tk
        )
      );
      if (alert.assignedTechId) {
        setTechnicians((prev) =>
          prev.map((t) =>
            t.id === alert.assignedTechId
              ? { ...t, availability: 'available', currentTask: 'Standby — last repair verified nominal', updatedAt: now }
              : t
          )
        );
      }
    }
    if (userRef.current?.authMode === 'firebase') {
      try {
        await updateDoc(doc(db, 'alerts', id), { status: 'resolved', updatedAt: now });
      } catch {
        // non-blocking for local alerts
      }
    }
    pushToast({
      tone: 'success',
      title: `Alert ${id} marked resolved`,
      detail: `Estimated ${waterSavedLiters.toLocaleString()} L water saved.`,
    });
    void appendLog(`Marked alert ${id} resolved — est. ${waterSavedLiters.toLocaleString()} L saved`, 'alert');
  }, [alerts, appendLog, pushToast]);

  // CRUD: Tasks
  const createTask = useCallback(async (data: Omit<MaintenanceTask, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const task: MaintenanceTask = {
      ...data,
      id: `TSK-${Date.now().toString().slice(-4)}`,
      ownerId: userRef.current?.uid || 'demo-owner',
      createdAt: now,
      updatedAt: now,
    };
    setTasks((prev) => [task, ...prev]);
    if (userRef.current?.authMode === 'firebase') {
      try {
        await setDoc(doc(db, 'tasks', task.id), task);
      } catch (e) {
        handleFirestoreError(e, OperationType.CREATE, `tasks/${task.id}`);
      }
    }
    pushToast({ tone: 'success', title: `Created task ${task.id}` });
    void appendLog(`Created maintenance task ${task.id}: ${task.title}`, 'task');
  }, [appendLog, pushToast]);

  const updateTaskStatus = useCallback(async (id: string, status: MaintenanceTask['status'], waterSavedLiters?: number) => {
    const now = new Date().toISOString();
    const task = tasks.find((t) => t.id === id);
    const saved = waterSavedLiters ?? (status === 'completed' ? task?.waterSavedLiters || 12500 : 0);
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status, waterSavedLiters: saved, updatedAt: now } : t))
    );
    if (status === 'completed' && task?.alertId) {
      void resolveAlert(task.alertId, saved);
    }
    if (userRef.current?.authMode === 'firebase') {
      try {
        await updateDoc(doc(db, 'tasks', id), { status, waterSavedLiters: saved, updatedAt: now });
      } catch {
        // non-blocking for local tasks
      }
    }
    if (status !== 'completed') {
      pushToast({ tone: 'info', title: `Task ${id} set to ${status.replace('_', ' ')}` });
    }
  }, [tasks, resolveAlert, pushToast]);

  // Zones
  const updateZone = useCallback(async (id: string, patch: Partial<Zone>) => {
    let next: Zone | undefined;
    setZones((prev) =>
      prev.map((z) => {
        if (z.id === id) {
          next = { ...z, ...patch, updatedAt: new Date().toISOString() };
          return next;
        }
        return z;
      })
    );
    if (userRef.current?.authMode === 'firebase' && next) {
      try {
        await updateDoc(doc(db, 'zones', id), sanitizeZoneForDb(next));
      } catch {
        // non-blocking
      }
    }
  }, []);

  const addZone = useCallback(async (zone: Omit<Zone, 'ownerId' | 'updatedAt'>) => {
    const newZone: Zone = {
      ...zone,
      ownerId: userRef.current?.uid || 'demo-owner',
      updatedAt: new Date().toISOString(),
    };
    setZones((prev) => [...prev, newZone]);
    if (userRef.current?.authMode === 'firebase') {
      try {
        await setDoc(doc(db, 'zones', newZone.id), sanitizeZoneForDb(newZone));
      } catch (e) {
        handleFirestoreError(e, OperationType.CREATE, `zones/${newZone.id}`);
      }
    }
    pushToast({ tone: 'success', title: `Added monitoring zone ${zone.sector}` });
  }, [pushToast]);

  // Settings
  const updateSettings = useCallback(async (patch: Partial<Omit<SystemSettings, 'ownerId' | 'updatedAt'>>) => {
    const now = new Date().toISOString();
    const next: SystemSettings = { ...settingsRef.current, ...patch, updatedAt: now };
    setSettings(next);
    if (userRef.current?.authMode === 'firebase') {
      try {
        await setDoc(doc(db, 'settings', userRef.current.uid), { ...next, ownerId: userRef.current.uid });
      } catch {
        // non-blocking
      }
    }
    pushToast({ tone: 'success', title: 'Surge-aware thresholds saved' });
    void appendLog(`Updated thresholds: mask=${next.surgeMaskMinutes}m, imbalance=${next.imbalanceThresholdPct}%`, 'settings');
  }, [appendLog, pushToast]);

  const updateDirectoryUserRole = useCallback((uid: string, role: UserRole) => {
    setDirectoryUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, role } : u)));
    pushToast({ tone: 'info', title: 'Updated user role assignment' });
  }, [pushToast]);

  const totalWaterSavedLiters = tasks.reduce((acc, t) => acc + (t.status === 'completed' ? t.waterSavedLiters || 0 : 0), 0);

  return (
    <AquaPulseContext.Provider
      value={{
        user,
        authReady,
        activePage,
        setActivePage,
        firestoreSynced,
        seeding,
        loginWithGithub,
        loginWithEmail,
        registerWithEmail,
        loginAsDemoRole,
        logout,
        updateUserProfile,
        seedDemoDataToFirestore,
        zones,
        sensors,
        alerts,
        technicians,
        tasks,
        logs,
        settings,
        anomalies,
        directoryUsers,
        totalWaterSavedLiters,
        selectedZoneId,
        setSelectedZoneId,
        sim,
        triggerSimScenario,
        setSimZone,
        resetSimulation,
        fastForwardMasking,
        addSensor,
        updateSensor,
        deleteSensor,
        toggleSensorActive,
        acknowledgeAlert,
        assignTechnicianToAlert,
        resolveAlert,
        createTask,
        updateTaskStatus,
        updateZone,
        addZone,
        updateSettings,
        updateDirectoryUserRole,
        toasts,
        dismissToast,
        pushToast,
      }}
    >
      {children}
    </AquaPulseContext.Provider>
  );
}

export function useAquaPulse() {
  const ctx = useContext(AquaPulseContext);
  if (!ctx) throw new Error('useAquaPulse must be used within AquaPulseProvider');
  return ctx;
}
