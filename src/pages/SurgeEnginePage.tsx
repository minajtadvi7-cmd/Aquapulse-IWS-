import { useState } from 'react';
import { Save, ArrowRight, PlayCircle } from 'lucide-react';
import { useAquaPulse } from '../context/AquaPulseContext';

export function SurgeEnginePage() {
  const { settings, updateSettings, setActivePage } = useAquaPulse();
  const [form, setForm] = useState({
    surgeMaskMinutes: settings.surgeMaskMinutes,
    imbalanceThresholdPct: settings.imbalanceThresholdPct,
    pressureDropBar: settings.pressureDropBar,
    negativePressureBar: settings.negativePressureBar,
    minSteadyDurationSec: settings.minSteadyDurationSec,
  });

  const handleSave = () => {
    void updateSettings(form);
  };

  const states = [
    {
      num: '01',
      title: 'Dry Mode / Idle',
      status: 'Depressurized Pipeline',
      accent: 'border-slate-200',
      tagColor: 'text-slate-700',
      points: [
        'Monitors sub-atmospheric / negative pressure events.',
        'Detects potential back-siphonage and groundwater intrusion risks.',
        'Keeps ESP32 IoT sensor nodes in low-power sleep intervals to conserve battery.',
      ],
    },
    {
      num: '02',
      title: 'Surge Masking / Pipe Filling',
      status: `First ${form.surgeMaskMinutes} Minutes Masked`,
      accent: 'border-cyan-200',
      tagColor: 'text-cyan-800',
      points: [
        'Detects supply valve opening and initial rapid pressure rise.',
        'Identifies normal transient spikes caused by air purging and water hammer.',
        'Suppresses false leak alerts during the configurable pipe-filling window.',
      ],
    },
    {
      num: '03',
      title: 'Steady Flow Monitoring',
      status: 'Active Mass-Balance Check',
      accent: 'border-teal-200',
      tagColor: 'text-teal-800',
      points: [
        'Continuously compares dual-point inlet (Q_in) and outlet (Q_out) flow.',
        `Flags leaks when water loss persists ≥ ${form.imbalanceThresholdPct}% for ≥ ${form.minSteadyDurationSec}s.`,
        `Cross-verifies abnormal pressure drops (ΔP ≥ ${form.pressureDropBar} bar) before alerting.`,
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Three-State Surge-Aware Detection Engine</h1>
          <p className="text-sm text-slate-500 mt-1">
            Engineered specifically for Intermittent Water Supply (IWS) networks delivering 1–3 hours of water daily.
          </p>
        </div>
        <button
          onClick={() => setActivePage('simulator')}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0b1628] rounded-lg hover:bg-slate-800 cursor-pointer"
        >
          <PlayCircle className="w-4 h-4" /> Test Live in Simulator
        </button>
      </section>

      {/* Three State Flow */}
      <section className="grid lg:grid-cols-3 gap-5 relative">
        {states.map((s) => (
          <div key={s.num} className={`bg-white border ${s.accent} rounded-xl p-6 flex flex-col`}>
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-xs font-semibold text-slate-400">STATE {s.num}</span>
              <span className={`text-xs font-semibold ${s.tagColor}`}>{s.status}</span>
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900 mb-3">{s.title}</h2>
            <ul className="space-y-2.5 text-sm text-slate-600 flex-1">
              {s.points.map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <ArrowRight className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-1" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {/* Formula Reference + Threshold Config */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-[#0b1628] text-white rounded-xl p-6 space-y-5">
          <h2 className="font-display text-lg font-bold">Core Mass-Balance Equations</h2>
          <div className="p-4 rounded-lg bg-white/5 border border-white/10 font-mono text-sm">
            <div className="text-teal-300 text-xs mb-1">Formula 1 — Flow Imbalance</div>
            <div>Water Imbalance = Q_in − Q_out</div>
          </div>
          <div className="p-4 rounded-lg bg-white/5 border border-white/10 font-mono text-sm">
            <div className="text-cyan-300 text-xs mb-1">Formula 2 — Percentage Loss</div>
            <div>Loss % = ((Q_in − Q_out) / Q_in) × 100</div>
          </div>
          <div className="text-xs text-slate-300 leading-relaxed">
            Example: If Sector 2 receives <span className="font-mono text-white">148.5 L/min</span> at the inlet ESR valve and delivers <span className="font-mono text-white">109.2 L/min</span> at the outlet tail node after the {form.surgeMaskMinutes}-minute surge window, the engine computes a <span className="font-mono text-red-300">39.3 L/min (26.5%)</span> imbalance and flags a critical underground leak.
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-lg font-bold text-slate-900 mb-1">Configurable Detection Thresholds</h2>
          <p className="text-xs text-slate-500 mb-5">Changes immediately update both the Pipeline Simulator and anomaly evaluation logic.</p>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Surge Masking Window (minutes)
              </label>
              <input
                type="number"
                min={1}
                max={60}
                value={form.surgeMaskMinutes}
                onChange={(e) => setForm({ ...form, surgeMaskMinutes: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Water Loss Threshold (%)
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={form.imbalanceThresholdPct}
                onChange={(e) => setForm({ ...form, imbalanceThresholdPct: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Abnormal Pressure Drop ΔP (bar)
              </label>
              <input
                type="number"
                step="0.05"
                min={0.05}
                max={5}
                value={form.pressureDropBar}
                onChange={(e) => setForm({ ...form, pressureDropBar: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Negative Pressure Risk (bar)
              </label>
              <input
                type="number"
                step="0.01"
                min={-1}
                max={0}
                value={form.negativePressureBar}
                onChange={(e) => setForm({ ...form, negativePressureBar: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Min Abnormal Duration (seconds)
              </label>
              <input
                type="number"
                min={5}
                max={600}
                value={form.minSteadyDurationSec}
                onChange={(e) => setForm({ ...form, minSteadyDurationSec: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-teal-600 rounded-lg hover:bg-teal-700 transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" /> Save Thresholds
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
