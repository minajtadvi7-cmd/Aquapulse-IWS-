export type UserRole = 'super_admin' | 'field_technician' | 'monitoring_operator';

export type OperatingState = 'dry' | 'surge_masking' | 'steady_flow';

export type ZoneStatus = 'normal' | 'warning' | 'critical' | 'active_supply';

export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical';

export type AlertStatus = 'pending' | 'acknowledged' | 'assigned' | 'resolved';

export type AlertType =
  | 'leak_detected'
  | 'abnormal_pressure_drop'
  | 'negative_pressure'
  | 'contamination_risk'
  | 'sensor_disconnected'
  | 'low_battery'
  | 'comm_failure';

export type SensorType =
  | 'inlet_flow'
  | 'outlet_flow'
  | 'inlet_pressure'
  | 'outlet_pressure';

export type SimScenario =
  | 'dry'
  | 'filling_surge'
  | 'steady_normal'
  | 'small_leak'
  | 'major_burst'
  | 'negative_pressure'
  | 'sensor_failure';

export type PageId =
  | 'dashboard'
  | 'simulator'
  | 'surge_engine'
  | 'sensors'
  | 'ai_engine'
  | 'gis_map'
  | 'contamination'
  | 'alerts'
  | 'technicians'
  | 'analytics'
  | 'architecture'
  | 'feasibility'
  | 'impact'
  | 'roadmap'
  | 'reports'
  | 'admin'
  | 'profile';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  municipality: string;
  assignedZone?: string;
  isDemo?: boolean;
  authMode?: 'firebase' | 'demo';
  createdAt: string;
  updatedAt: string;
}

export interface Zone {
  id: string;
  name: string;
  sector: string;
  pipelineId: string;
  status: ZoneStatus;
  operatingState: OperatingState;
  inletFlow: number; // L/min
  outletFlow: number; // L/min
  inletPressure: number; // bar
  outletPressure: number; // bar
  imbalance: number; // L/min
  lossPercent: number; // %
  leakSeverity: 'none' | SeverityLevel;
  coords: [number, number][]; // polyline coords for Leaflet
  inletCoord: [number, number];
  outletCoord: [number, number];
  leakCoord?: [number, number];
  lastDetectionTime?: string;
  populationServed: number;
  pipeDiameterMm: number;
  pipeLengthM: number;
  ownerId: string;
  updatedAt: string;
}

export interface SensorReadingPoint {
  time: string;
  flowRate: number;
  pressure: number;
}

export interface Sensor {
  id: string;
  name: string;
  zoneId: string;
  location: string;
  type: SensorType;
  controller: string;
  lorawanStatus: 'connected' | 'weak' | 'offline';
  flowRate: number;
  pressure: number;
  battery: number;
  active: boolean;
  status: 'normal' | 'warning' | 'critical' | 'offline';
  lastSeen: string;
  history?: SensorReadingPoint[];
  ownerId: string;
  updatedAt: string;
}

export interface AlertItem {
  id: string;
  type: AlertType;
  zoneId: string;
  zoneName: string;
  severity: SeverityLevel;
  status: AlertStatus;
  sensorInfo: string;
  summary: string;
  recommendedAction: string;
  assignedTechId?: string;
  assignedTechName?: string;
  timestamp: string;
  estimatedLossLph: number;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Technician {
  id: string;
  name: string;
  assignedZone: string;
  currentTask: string;
  contact: string;
  availability: 'available' | 'dispatched' | 'off_duty';
  completionRate: number;
  avgResponseMin: number;
  coord: [number, number];
  ownerId: string;
  updatedAt: string;
}

export interface MaintenanceTask {
  id: string;
  title: string;
  zoneId: string;
  alertId?: string;
  technicianId: string;
  technicianName: string;
  priority: SeverityLevel;
  status: 'open' | 'in_progress' | 'completed';
  notes: string;
  waterSavedLiters: number;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLog {
  id: string;
  actor: string;
  action: string;
  category: 'auth' | 'simulation' | 'alert' | 'sensor' | 'task' | 'settings';
  ownerId: string;
  createdAt: string;
}

export interface SystemSettings {
  surgeMaskMinutes: number;
  imbalanceThresholdPct: number;
  pressureDropBar: number;
  negativePressureBar: number;
  minSteadyDurationSec: number;
  ownerId: string;
  updatedAt: string;
}

export interface AnomalyRecord {
  id: string;
  timestamp: string;
  zoneId: string;
  zoneName: string;
  inletFlow: number;
  outletFlow: number;
  pressureDiff: number;
  imbalance: number;
  lossPercent: number;
  abnormalDurationSec: number;
  operatingState: OperatingState;
  anomalyScore: number; // -1 to +1 simulated Isolation Forest score (0-1 normalized risk)
  classification: 'normal' | 'suspicious' | 'confirmed_leak' | 'masked_surge' | 'contamination_risk';
  severity: 'none' | SeverityLevel;
  explanation: string;
}

export interface SimTelemetryPoint {
  time: string;
  qIn: number;
  qOut: number;
  pIn: number;
  pOut: number;
  imbalance: number;
  state: OperatingState;
}

export interface DemoUserRecord {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  municipality: string;
  assignedZone: string;
  status: 'active' | 'invited';
}
