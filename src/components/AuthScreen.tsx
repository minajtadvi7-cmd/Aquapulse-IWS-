import { useState, type FormEvent } from 'react';
import { ShieldCheck, Wrench, Activity, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAquaPulse } from '../context/AquaPulseContext';
import { Logo } from './Logo';
import type { UserRole } from '../types';

const HERO_IMG = '/src/assets/images/hero_water_network_1798786413032.jpg';

export function AuthScreen() {
  const { loginWithGoogle, loginWithEmail, registerWithEmail, loginAsDemoRole } = useAquaPulse();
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
            onClick={() => void loginWithGoogle()}
            className="w-full mt-3 flex items-center justify-center gap-2.5 py-2.5 px-4 border border-slate-200 bg-white text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span>Continue with Google</span>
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
