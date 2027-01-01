import { useState } from 'react';
import { Droplets, Zap, ShieldCheck, Pickaxe, Users, Activity, CheckCircle2 } from 'lucide-react';

const BENEFITS = [
  { icon: Droplets, title: 'Reduce Non-Revenue Water (NRW)', desc: 'Pinpoint hidden underground leaks during short daily supply cycles before treated water disappears.' },
  { icon: CheckCircle2, title: 'Save Treated Drinking Water', desc: 'Preserve finite reservoir storage and cut wasted treatment chemicals per kiloliter delivered.' },
  { icon: Zap, title: 'Lower Electricity Expenditure', desc: 'Reduce municipal pumping hours wasted pressurizing leaking distribution mains.' },
  { icon: ShieldCheck, title: 'Prevent Potential Contamination', desc: 'Flag negative-pressure draining conditions that could draw groundwater or sewage into pipes.' },
  { icon: Users, title: 'Equitable Water Distribution', desc: 'Restore tail-end pressure so distant households receive fair supply during the 1–3 hour window.' },
  { icon: Pickaxe, title: 'Eliminate Unnecessary Road Digging', desc: 'Localize suspected faults to a specific DMA segment instead of excavating long stretches blindly.' },
  { icon: Activity, title: 'Proactive Municipal Maintenance', desc: 'Transition water departments from citizen-complaint firefighting to telemetry-guided dispatch.' },
];

export function ImpactPage() {
  const [supplyKld, setSupplyKld] = useState(1200); // Kiloliters per day
  const [nrwPct, setNrwPct] = useState(32);
  const [reductionPct, setReductionPct] = useState(35);
  const [tariffInr, setTariffInr] = useState(18); // Rs per kL (treatment + pumping)

  const currentLossKld = (supplyKld * nrwPct) / 100;
  const savedKld = (currentLossKld * reductionPct) / 100;
  const savedAnnualKl = savedKld * 365;
  const energySavedKwh = savedAnnualKl * 0.42; // indicative kWh/kL pumping estimate
  const moneySavedInr = savedAnnualKl * tariffInr;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Impact &amp; Water-Saving Calculator</h1>
        <p className="text-sm text-slate-500 mt-1">Estimate projected municipal water, electricity, and budget savings (illustrative model).</p>
      </div>

      {/* Interactive Calculator */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-slate-900">Municipal Network Parameters</h2>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-600 font-medium">Daily Water Supplied (kL/day)</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">{supplyKld.toLocaleString()} kL</span>
            </div>
            <input type="range" min={100} max={10000} step={100} value={supplyKld} onChange={(e) => setSupplyKld(Number(e.target.value))} className="w-full accent-teal-600" />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-600 font-medium">Current NRW Loss (%)</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">{nrwPct}%</span>
            </div>
            <input type="range" min={10} max={55} value={nrwPct} onChange={(e) => setNrwPct(Number(e.target.value))} className="w-full accent-teal-600" />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-600 font-medium">Projected Leak Reduction (%)</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">{reductionPct}%</span>
            </div>
            <input type="range" min={10} max={60} value={reductionPct} onChange={(e) => setReductionPct(Number(e.target.value))} className="w-full accent-teal-600" />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-600 font-medium">Treatment &amp; Pumping Cost (₹/kL)</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">₹{tariffInr}</span>
            </div>
            <input type="range" min={8} max={45} value={tariffInr} onChange={(e) => setTariffInr(Number(e.target.value))} className="w-full accent-teal-600" />
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#0b1628] text-white rounded-xl p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-teal-300 mb-1">Projected Annual Savings Estimate</div>
            <div className="font-mono text-4xl font-bold tabular-nums text-white mt-1">
              {Math.round(savedAnnualKl).toLocaleString('en-IN')} <span className="text-lg font-normal text-slate-300">kL / year</span>
            </div>
            <p className="text-xs text-slate-300 mt-2">
              Equivalent to saving approximately <span className="font-mono text-white">{(savedKld * 1000).toLocaleString('en-IN')} liters</span> of treated drinking water every single day.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-6 mt-6 border-t border-white/15">
            <div>
              <div className="text-[11px] text-slate-400">Daily Recovery</div>
              <div className="font-mono text-xl font-bold text-teal-300 tabular-nums mt-0.5">{savedKld.toFixed(1)} kL</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Electricity Saved</div>
              <div className="font-mono text-xl font-bold text-cyan-300 tabular-nums mt-0.5">{Math.round(energySavedKwh).toLocaleString('en-IN')} kWh</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Estimated Cost Saved</div>
              <div className="font-mono text-xl font-bold text-emerald-300 tabular-nums mt-0.5">₹{(moneySavedInr / 100000).toFixed(2)} L</div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Grid */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {BENEFITS.map((b) => {
          const Icon = b.icon;
          return (
            <div key={b.title} className="bg-white border border-slate-200 rounded-xl p-5">
              <Icon className="w-5 h-5 text-teal-600 mb-3" />
              <h3 className="font-display text-sm font-bold text-slate-900 mb-1">{b.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{b.desc}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
