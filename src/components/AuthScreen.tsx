import { useState, type FormEvent } from 'react';
import { ShieldCheck, Wrench, Activity, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAquaPulse } from '../context/AquaPulseContext';
import { Logo } from './Logo';
import type { UserRole } from '../types';

const HERO_IMG = '/src/assets/images/hero_water_network_1798786413032.jpg';

export function AuthScreen() {
  const { loginWithGithub, loginWithEmail, registerWithEmail, loginAsDemoRole } = useAquaPulse();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [municipality, setMunicipality] = useState('Jalgaon Municipal Corp');
  const [role, setRole] = useState<UserRole>('monitoring_operator');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'register' && name.trim().length < 2) {
      setError('Enter your full name.');
      return;
    }
    setBusy(true);
    const res =
      mode === 'login'
        ? await loginWithEmail(email.trim(), password)
        : await registerWithEmail(name.trim(), email.trim(), password, role, municipality.trim() || 'Jalgaon Municipal Corp');
    setBusy(false);
    if (!res.ok && res.error) setError(res.error);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#f4f7fa]">
      {/* Left Hero Panel */}
      <div className="relative lg:col-span-7 bg-[#081221] text-white flex flex-col justify-between p-8 sm:p-12 overflow-hidden min-h-[380px]">
        <img
          src={HERO_IMG}
          alt="Smart municipal water distribution control facility"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#081221] via-[#081221]/70 to-[#081221]/45" />

        <div className="relative z-10 flex items-center justify-between">
          <Logo dark />
          <span className="text-xs text-slate-300 font-mono">INCURSION 2027</span>
        </div>

        <div className="relative z-10 my-10 max-w-xl">
          <p className="text-xs font-medium text-teal-300 tracking-wide mb-3">
            Surge-Aware IoT Leak &amp; Contamination Detection
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight tracking-tight text-white [text-wrap:balance]">
            Saving Every Drop Before It Disappears Underground
          </h1>
          <p className="mt-5 text-[15px] leading-relaxed text-slate-300 max-w-lg">
            Traditional leak detection fails during intermittent water supply because normal pipe-filling surges cause false alarms. AquaPulse IWS combines three-state surge-aware logic, dual-point flow monitoring, and AI-assisted anomaly verification.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-6 pt-6 border-t border-white/15">
            <div>
              <div className="font-mono text-2xl font-semibold text-teal-300 tabular-nums">3-State</div>
              <div className="text-xs text-slate-300 mt-0.5">Surge-masking logic</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-semibold text-cyan-300 tabular-nums">1–3 hr</div>
              <div className="text-xs text-slate-300 mt-0.5">IWS daily window</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-semibold text-emerald-300 tabular-nums">₹2.5k+</div>
              <div className="text-xs text-slate-300 mt-0.5">Projected node cost</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <span>Team STORMBREAKER · SSBT&apos;s College of Engineering and Technology, Jalgaon</span>
          <span className="inline-flex items-center gap-1.5 text-slate-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
            Municipal SCADA Prototype
          </span>
        </div>
      </div>

      {/* Right Auth Panel */}
      <div className="lg:col-span-5 flex items-center justify-center p-6 sm:p-10 bg-white">
        <div className="w-full max-w-md">
          <div className="mb-7">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              {mode === 'login' ? 'Sign in to Control Center' : 'Create Municipal Account'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {mode === 'login'
                ? 'Access live DMA telemetry, GIS leak mapping, and technician dispatch.'
                : 'Register an operator or technician account for your water supply network.'}
            </p>
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-lg mb-5">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); }}
              className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError(''); }}
              className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Amit Kulkarni"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Role</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as UserRole)}
                      className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
                    >
                      <option value="monitoring_operator">Monitoring Operator</option>
                      <option value="field_technician">Field Technician</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Municipality</label>
                    <input
                      type="text"
                      value={municipality}
                      onChange={(e) => setMunicipality(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@jalgaon-water.gov.in"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
                required
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#0b1628] text-white text-sm font-semibold rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-60 cursor-pointer"
            >
              <span>{busy ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setError('');
              setBusy(true);
              const res = await loginWithGithub();
              setBusy(false);
              if (!res.ok && res.error) setError(res.error);
            }}
            className="w-full mt-3 flex items-center justify-center gap-2.5 py-2.5 px-4 border border-slate-200 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-60 cursor-pointer"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
            <span>Continue with GitHub</span>
          </button>

          {/* Instant Demo Role Access */}
          <div className="mt-7 pt-6 border-t border-slate-200">
            <div className="text-xs font-medium text-slate-500 mb-3">
              Quick Demo Access (Hackathon Evaluation)
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => loginAsDemoRole('super_admin')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-slate-200 hover:border-teal-500 hover:bg-teal-50/40 transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900">Super Admin / Municipal Authority</div>
                    <div className="text-[11px] text-slate-500">Full analytics, GIS map, admin controls &amp; dispatch</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => loginAsDemoRole('monitoring_operator')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-slate-200 hover:border-cyan-500 hover:bg-cyan-50/40 transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Activity className="w-4 h-4 text-cyan-700 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900">Monitoring Operator</div>
                    <div className="text-[11px] text-slate-500">Live SCADA telemetry, simulator, AI engine &amp; alerts</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => loginAsDemoRole('field_technician')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Wrench className="w-4 h-4 text-emerald-700 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900">Field Technician</div>
                    <div className="text-[11px] text-slate-500">Assigned leak tickets, GIS localization &amp; repair logs</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
