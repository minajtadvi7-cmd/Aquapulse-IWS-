import {
  Play,
  Square,
  Waves,
  Activity,
  Droplets,
  AlertOctagon,
  ShieldAlert,
  WifiOff,
  RotateCcw,
  FastForward,
  CheckCircle2,
  Map as MapIcon,
  Bell,
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useAquaPulse } from '../context/AquaPulseContext';
import { OperatingStateLabel } from '../components/StatusText';
import type { SimScenario } from '../types';

const DEMO_STEPS = [
  { step: '1', label: 'Start in Dry Mode' },
  { step: '2', label: 'Start Supply / Surge' },
  { step: '3', label: 'Surge Masking Active' },
  { step: '4', label: 'Enter Steady Flow' },
  { step: '5', label: 'Simulate Leak' },
  { step: '6', label: 'Inspect Alert & Map' },
];

export function SimulatorPage() {
  const {
    zones,
    settings,
    sim,
    triggerSimScenario,
    setSimZone,
    resetSimulation,
    fastForwardMasking,
    setActivePage,
    setSelectedZoneId,
  } = useAquaPulse();

  const targetZone = zones.find((z) => z.id === sim.targetZoneId) || zones[0];
  const isFlowing = sim.qIn > 1;
  const isLeak = sim.scenario === 'small_leak' || sim.scenario === 'major_burst';
  const isBurst = sim.scenario === 'major_burst';
  const isSurge = sim.operatingState === 'surge_masking';
  const isNegPressure = sim.scenario === 'negative_pressure' || Math.min(sim.pIn, sim.pOut) <= settings.negativePressureBar;

  const pipeFillColor = sim.sensorOffline
    ? '#64748b'
    : isNegPressure
    ? '#b45309'
    : isLeak
    ? '#dc2626'
    : isSurge
    ? '#0284c7'
    : isFlowing
    ? '#0d9488'
    : '#334155';

  const activeDemoStep =
    sim.scenario === 'dry'
      ? 1
      : sim.operatingState === 'surge_masking'
      ? 3
      : sim.scenario === 'steady_normal'
      ? 4
      : isLeak
      ? 5
      : sim.scenario === 'negative_pressure'
      ? 6
      : 2;

  const controls: {
    id: SimScenario;
    label: string;
    desc: string;
    icon: typeof Play;
    tone: string;
  }[] = [
    { id: 'filling_surge', label: 'Start Supply (Filling Surge)', desc: 'State 2 · Masks startup pressure spikes', icon: Waves, tone: 'border-cyan-200 hover:border-cyan-500 hover:bg-cyan-50 text-cyan-900' },
    { id: 'steady_normal', label: 'Steady Normal Flow', desc: 'State 3 · Balanced Q_in & Q_out', icon: Activity, tone: 'border-emerald-200 hover:border-emerald-500 hover:bg-emerald-50 text-emerald-900' },
    { id: 'small_leak', label: 'Simulate Small Leak', desc: '14% imbalance · Triggers warning', icon: Droplets, tone: 'border-amber-200 hover:border-amber-500 hover:bg-amber-50 text-amber-900' },
    { id: 'major_burst', label: 'Major Pipeline Burst', desc: '43% imbalance · Critical alert', icon: AlertOctagon, tone: 'border-red-200 hover:border-red-500 hover:bg-red-50 text-red-900' },
    { id: 'negative_pressure', label: 'Negative Pressure', desc: 'Vacuum / back-siphonage risk', icon: ShieldAlert, tone: 'border-orange-200 hover:border-orange-500 hover:bg-orange-50 text-orange-900' },
    { id: 'sensor_failure', label: 'Sensor Failure', desc: 'LoRaWAN uplink dropout', icon: WifiOff, tone: 'border-slate-300 hover:border-slate-500 hover:bg-slate-100 text-slate-900' },
    { id: 'dry', label: 'Stop Water Supply', desc: 'State 1 · Return to Dry Mode', icon: Square, tone: 'border-slate-200 hover:border-slate-400 hover:bg-slate-50 text-slate-800' },
  ];

  const evalBoxTone =
    sim.evaluation.classification === 'confirmed_leak' || sim.evaluation.classification === 'contamination_risk'
      ? 'bg-red-50 border-red-200 text-red-900'
      : sim.evaluation.classification === 'suspicious'
      ? 'bg-amber-50 border-amber-200 text-amber-900'
      : sim.evaluation.classification === 'masked_surge'
      ? 'bg-cyan-50 border-cyan-200 text-cyan-900'
      : 'bg-emerald-50 border-emerald-200 text-emerald-900';

  return (
    <div className="space-y-6">
      {/* Hackathon Guided Demo Sequence Strip */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h1 className="font-display text-lg font-bold text-slate-900">Live Pipeline Demonstration Workbench</h1>
            <p className="text-xs text-slate-500">Prove how AquaPulse masks normal filling surges and flags real underground leaks in steady flow.</p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={sim.targetZoneId}
              onChange={(e) => setSimZone(e.target.value)}
              className="text-xs font-medium border border-slate-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30"
              aria-label="Target pipeline zone"
            >
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.sector} — {z.pipelineId}
                </option>
              ))}
            </select>
            <button
              onClick={resetSimulation}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-3 border-t border-slate-100">
          {DEMO_STEPS.map((s) => {
            const num = Number(s.step);
            const done = num < activeDemoStep;
            const current = num === activeDemoStep;
            return (
              <div
                key={s.step}
                className={`px-2.5 py-2 rounded-lg text-[11px] font-medium flex items-center gap-1.5 border ${
                  current
                    ? 'bg-[#0b1628] text-white border-[#0b1628]'
                    : done
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-slate-50 text-slate-500 border-slate-200'
                }`}
              >
                {done ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <span className="font-mono">{s.step}.</span>}
                <span className="truncate">{s.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive SVG Pipeline Canvas */}
      <section className="bg-[#081221] text-white rounded-xl p-5 sm:p-6 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="text-[11px] font-mono text-teal-300">
              {targetZone.sector} · {targetZone.pipelineId} · {OperatingStateLabel(sim.operatingState)}
            </div>
            <div className="text-sm text-slate-300 mt-0.5">
              {isSurge
                ? `Startup surge masking active — ${sim.surgeMaskRemainingSec}s demo countdown (represents ${settings.surgeMaskMinutes} min window)`
                : isNegPressure
                ? 'Vacuum / sub-atmospheric condition detected inside depressurized pipeline'
                : isLeak
                ? 'Active flow loss detected between dual inlet and outlet metering points'
                : isFlowing
                ? 'Steady-flow mass balance running continuously'
                : 'Pipeline depressurized — low-power Dry Mode monitoring'}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isSurge && (
              <button
                onClick={fastForwardMasking}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-cyan-500 text-slate-950 rounded-lg hover:bg-cyan-400 cursor-pointer"
              >
                <FastForward className="w-3.5 h-3.5" /> Skip to Steady Flow
              </button>
            )}
            <button
              onClick={() => triggerSimScenario(sim.running ? 'dry' : 'filling_surge')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white/10 text-white rounded-lg hover:bg-white/20 cursor-pointer"
            >
              {sim.running ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {sim.running ? 'Stop Supply' : 'Start Supply'}
            </button>
          </div>
        </div>

        {/* SVG Schematic */}
        <div className="w-full overflow-x-auto pb-2">
          <svg viewBox="0 0 920 230" className="w-full min-w-[680px] h-auto" role="img" aria-label="Animated municipal water pipeline schematic">
            {/* Underground soil strata line */}
            <rect x="210" y="138" width="500" height="84" rx="8" fill="#0f2035" opacity="0.65" />
            <text x="460" y="210" textAnchor="middle" fill="#64748b" fontSize="11" fontFamily="JetBrains Mono, monospace">
              UNDERGROUND DMA SEGMENT ({targetZone.pipeLengthM} m · {targetZone.pipeDiameterMm} mm PVC)
            </text>

            {/* Water Source Reservoir */}
            <g>
              <rect x="18" y="64" width="120" height="90" rx="10" fill="#0e243d" stroke="#38bdf8" strokeWidth="1.5" />
              <rect
                x="24"
                y={isFlowing ? 88 : 118}
                width="108"
                height={isFlowing ? 60 : 30}
                rx="6"
                fill="#0284c7"
                opacity="0.7"
              />
              <text x="78" y="52" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="600">Water Source</text>
              <text x="78" y="122" textAnchor="middle" fill="#ffffff" fontSize="11" fontFamily="JetBrains Mono, monospace">OHT / ESR</text>
            </g>

            {/* Main Pipeline Outer Casing */}
            <path d="M138 110 H780" stroke="#1e293b" strokeWidth="30" strokeLinecap="round" />
            {/* Pipeline Inner Fill */}
            <path d="M138 110 H780" stroke={pipeFillColor} strokeWidth="20" strokeLinecap="round" opacity={isFlowing || isNegPressure ? 0.9 : 0.4} />

            {/* Animated Flow Dashes */}
            {isFlowing && (
              <path
                d="M138 110 H780"
                stroke="#cffafe"
                strokeWidth="4"
                strokeDasharray="10 26"
                strokeLinecap="round"
                className={isBurst || isSurge ? 'animate-pipe-flow-fast' : 'animate-pipe-flow'}
              />
            )}
            {isNegPressure && (
              <path
                d="M138 110 H780"
                stroke="#fde68a"
                strokeWidth="3.5"
                strokeDasharray="8 28"
                strokeLinecap="round"
                className="animate-pipe-drain"
              />
            )}

            {/* Surge Wave Indicator */}
            {isSurge && (
              <g className="animate-surge-wave" style={{ transformOrigin: '360px 110px' }}>
                <ellipse cx="360" cy="110" rx="44" ry="24" fill="#38bdf8" opacity="0.28" />
                <text x="360" y="72" textAnchor="middle" fill="#38bdf8" fontSize="11" fontWeight="600">
                  Transient Filling Surge (Masked)
                </text>
              </g>
            )}

            {/* Leak Spray Animation */}
            {isLeak && (
              <g>
                <circle cx="460" cy="122" r={isBurst ? 11 : 6} fill="#ef4444" opacity="0.9" />
                <circle cx="452" cy="142" r="4" fill="#38bdf8" className="animate-leak-spray" />
                <circle cx="468" cy="146" r={isBurst ? 6 : 3.5} fill="#38bdf8" className="animate-leak-spray" style={{ animationDelay: '0.2s' }} />
                <circle cx="460" cy="140" r={isBurst ? 5 : 3} fill="#7dd3fc" className="animate-leak-spray" style={{ animationDelay: '0.45s' }} />
                <text x="460" y="66" textAnchor="middle" fill="#fca5a5" fontSize="12" fontWeight="700">
                  {isBurst ? 'MAJOR BURST DETECTED' : 'SUSPECTED LEAK'}
                </text>
                <text x="460" y="82" textAnchor="middle" fill="#fecaca" fontSize="11" fontFamily="JetBrains Mono, monospace">
                  -{sim.evaluation.imbalance.toFixed(1)} L/min ({sim.evaluation.lossPercent.toFixed(1)}% loss)
                </text>
              </g>
            )}

            {/* Back-siphonage Groundwater Arrows */}
            {isNegPressure && (
              <g>
                <path d="M420 176 V128 M420 128 L413 137 M420 128 L427 137" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M460 176 V128 M460 128 L453 137 M460 128 L467 137" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M500 176 V128 M500 128 L493 137 M500 128 L507 137" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
                <text x="460" y="72" textAnchor="middle" fill="#fcd34d" fontSize="12" fontWeight="700">
                  BACK-SIPHONAGE / GROUNDWATER INTRUSION RISK
                </text>
              </g>
            )}

            {/* Inlet Sensor Node */}
            <g>
              <rect x="200" y="16" width="136" height="58" rx="8" fill="#0f2744" stroke="#14b8a6" strokeWidth="1.5" />
              <line x1="268" y1="74" x2="268" y2="96" stroke="#14b8a6" strokeWidth="2" />
              <text x="268" y="34" textAnchor="middle" fill="#5eead4" fontSize="10" fontWeight="600">INLET SENSOR (ESP32)</text>
              <text x="268" y="51" textAnchor="middle" fill="#ffffff" fontSize="12" fontFamily="JetBrains Mono, monospace">
                {sim.sensorOffline ? 'OFFLINE' : `${sim.qIn.toFixed(1)} L/m`}
              </text>
              <text x="268" y="65" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="JetBrains Mono, monospace">
                {sim.sensorOffline ? '-- bar' : `${sim.pIn.toFixed(2)} bar`}
              </text>
            </g>

            {/* Outlet Sensor Node */}
            <g>
              <rect x="584" y="16" width="136" height="58" rx="8" fill="#0f2744" stroke={isLeak ? '#ef4444' : '#38bdf8'} strokeWidth="1.5" />
              <line x1="652" y1="74" x2="652" y2="96" stroke={isLeak ? '#ef4444' : '#38bdf8'} strokeWidth="2" />
              <text x="652" y="34" textAnchor="middle" fill={isLeak ? '#fca5a5' : '#7dd3fc'} fontSize="10" fontWeight="600">OUTLET SENSOR (ESP32)</text>
              <text x="652" y="51" textAnchor="middle" fill="#ffffff" fontSize="12" fontFamily="JetBrains Mono, monospace">
                {sim.sensorOffline ? 'OFFLINE' : `${sim.qOut.toFixed(1)} L/m`}
              </text>
              <text x="652" y="65" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="JetBrains Mono, monospace">
                {sim.sensorOffline ? '-- bar' : `${sim.pOut.toFixed(2)} bar`}
              </text>
            </g>

            {/* Distribution Zone */}
            <g>
              <rect x="780" y="64" width="122" height="90" rx="10" fill="#0e243d" stroke="#14b8a6" strokeWidth="1.5" />
              <text x="841" y="52" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="600">Distribution</text>
              <text x="841" y="105" textAnchor="middle" fill="#5eead4" fontSize="12" fontWeight="700">{targetZone.sector}</text>
              <text x="841" y="123" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="JetBrains Mono, monospace">
                {targetZone.populationServed.toLocaleString()} users
              </text>
            </g>
          </svg>
        </div>
      </section>

      {/* Scenario Controls */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {controls.map((c) => {
          const Icon = c.icon;
          const active = sim.scenario === c.id;
          return (
            <button
              key={c.id}
              onClick={() => triggerSimScenario(c.id)}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                active ? 'ring-2 ring-teal-500 border-teal-600 bg-white' : `bg-white ${c.tone}`
              }`}
            >
              <div className="flex items-center gap-2 font-semibold text-xs text-slate-900">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{c.label}</span>
              </div>
              <div className="mt-1 text-[11px] text-slate-500">{c.desc}</div>
            </button>
          );
        })}
      </section>

      {/* Live Formula Calculation + Evaluation + Chart */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="font-display text-sm font-bold text-slate-900 mb-3">Live Mass-Balance Formulas</h2>
            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="text-slate-500 mb-1">Water Imbalance = Q_in − Q_out</div>
                <div className="text-slate-900 font-semibold tabular-nums">
                  {sim.qIn.toFixed(1)} − {sim.qOut.toFixed(1)} ={' '}
                  <span className={sim.evaluation.imbalance > 10 ? 'text-red-700' : 'text-teal-700'}>
                    {sim.evaluation.imbalance.toFixed(1)} L/min
                  </span>
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="text-slate-500 mb-1">Water Loss % = ((Q_in − Q_out) / Q_in) × 100</div>
                <div className="text-slate-900 font-semibold tabular-nums">
                  {sim.qIn > 0.5 ? `(${sim.evaluation.imbalance.toFixed(1)} / ${sim.qIn.toFixed(1)}) × 100 = ` : 'Dry Mode: '}
                  <span className={sim.evaluation.lossPercent >= settings.imbalanceThresholdPct && !isSurge ? 'text-red-700' : 'text-emerald-700'}>
                    {sim.evaluation.lossPercent.toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                <span>Configured threshold: {settings.imbalanceThresholdPct}% loss</span>
                <span>ΔP = {sim.evaluation.pressureDiff.toFixed(2)} bar</span>
              </div>
            </div>
          </div>

          <div className={`border rounded-xl p-5 ${evalBoxTone}`}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold uppercase tracking-wide">
                {sim.evaluation.classification.replace('_', ' ')}
              </span>
              <span className="font-mono text-xs font-semibold tabular-nums">
                Score: {sim.evaluation.anomalyScore.toFixed(2)}
              </span>
            </div>
            <p className="text-xs leading-relaxed">{sim.evaluation.explanation}</p>
            <div className="mt-3 text-[11px] opacity-80">
              Simulated Isolation Forest scoring layer (for live hackathon demonstration).
            </div>
            {sim.evaluation.shouldAlert && (
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setSelectedZoneId(targetZone.id);
                    setActivePage('gis_map');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#0b1628] text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                >
                  <MapIcon className="w-3.5 h-3.5" /> View on GIS Map
                </button>
                <button
                  onClick={() => setActivePage('alerts')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white text-slate-900 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  <Bell className="w-3.5 h-3.5" /> Open Alert Center
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <div className="mb-3">
            <h2 className="font-display text-sm font-bold text-slate-900">Real-Time Telemetry Stream</h2>
            <p className="text-xs text-slate-500">Live simulated readings updating every 1.1 seconds while supply is active</p>
          </div>
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sim.history} margin={{ top: 8, right: 14, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                <Line type="monotone" dataKey="qIn" name="Inlet Q_in (L/min)" stroke="#0891b2" strokeWidth={2.2} dot={false} />
                <Line type="monotone" dataKey="qOut" name="Outlet Q_out (L/min)" stroke="#14b8a6" strokeWidth={2.2} dot={false} />
                <Line type="monotone" dataKey="imbalance" name="Imbalance (L/min)" stroke="#dc2626" strokeWidth={1.8} strokeDasharray="4 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
