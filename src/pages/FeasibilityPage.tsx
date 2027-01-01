import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from 'recharts';
import { CheckCircle2, Info } from 'lucide-react';

const COST_COMPARE = [
  { name: 'AquaPulse Low', cost: 2500, fill: '#14b8a6' },
  { name: 'AquaPulse High', cost: 4000, fill: '#0891b2' },
  { name: 'Acoustic Sensor', cost: 40000, fill: '#dc2626' },
];

export function FeasibilityPage() {
  return (
    <div className="space-y-6">
      <section className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-950">
        <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <span>
          <strong>Projected Estimates Notice:</strong> All costs, ROI timelines, and pricing models shown below are <em>projected engineering estimates</em> from the Team STORMBREAKER INCURSION 2027 project presentation, not audited commercial quotes.
        </span>
      </section>

      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Projected Node Cost</div>
          <div className="font-mono text-2xl font-bold text-teal-700 mt-1 tabular-nums">₹2,500–4,000</div>
          <div className="text-xs text-slate-500 mt-1">ESP32 + flow &amp; pressure + LoRa</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Alternative Acoustic Sensors</div>
          <div className="font-mono text-2xl font-bold text-red-700 mt-1 tabular-nums">₹40,000+</div>
          <div className="text-xs text-slate-500 mt-1">Per node (10× higher capex)</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Target ROI (Projected)</div>
          <div className="font-mono text-2xl font-bold text-emerald-700 mt-1 tabular-nums">&lt; 3 Months</div>
          <div className="text-xs text-slate-500 mt-1">From reduced NRW &amp; pumping costs</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Business Model</div>
          <div className="font-display text-xl font-bold text-slate-900 mt-1">Municipal SaaS</div>
          <div className="text-xs text-slate-500 mt-1">Per-zone subscription for ULBs &amp; societies</div>
        </div>
      </section>

      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-display text-base font-bold text-slate-900 mb-1">Per-Node Cost Comparison (Projected ₹)</h2>
          <p className="text-xs text-slate-500 mb-4">Estimated hardware bill of materials vs legacy acoustic leak loggers.</p>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={COST_COMPARE} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#334155' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} formatter={(val: unknown) => `₹${Number(val).toLocaleString('en-IN')}`} />
                <Bar dataKey="cost" name="Estimated Cost (₹)" radius={[6, 6, 0, 0]}>
                  {COST_COMPARE.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-base font-bold text-slate-900 mb-4">Technical Feasibility Checklist</h2>
          <ul className="space-y-3 text-sm text-slate-700">
            {[
              'Affordable off-the-shelf ESP32 microcontroller with built-in sleep modes',
              'Standard flow meters and 0–1.2 MPa pressure transducers widely available in India',
              'Open-source Python stack with scikit-learn Isolation Forest anomaly detection',
              'Free-tier cloud database (Firebase) and OpenStreetMap / Leaflet GIS rendering',
              'Clamp-on non-invasive installation without cutting live municipal pipelines',
              'Bench-validated on a small-scale PVC pipeline test rig before field piloting',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
