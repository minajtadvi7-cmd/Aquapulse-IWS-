import { ShieldAlert, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { useAquaPulse } from '../context/AquaPulseContext';
import { ZoneStatusText } from '../components/StatusText';

export function ContaminationPage() {
  const { zones, settings, triggerSimScenario, setActivePage } = useAquaPulse();

  const evaluatedZones = zones.map((z) => {
    const minP = Math.min(z.inletPressure, z.outletPressure);
    const isHighRisk = minP <= settings.negativePressureBar;
    const isDraining = z.operatingState === 'dry' && minP < 0.03;
    const riskLevel = isHighRisk ? 'High' : isDraining ? 'Moderate' : 'Low';
    return { ...z, minP, isHighRisk, isDraining, riskLevel };
  });

  const highRiskCount = evaluatedZones.filter((z) => z.isHighRisk).length;

  return (
    <div className="space-y-6">
      {/* Mandatory Disclaimer */}
      <section className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-950">
        <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold">Early Risk-Warning Indicator Only:</span>{' '}
          Back-siphonage monitoring detects negative pressure conditions that increase the likelihood of groundwater intrusion during depressurization. It is <strong>not</strong> a laboratory water-quality confirmation or microbiological test.
        </div>
      </section>

      {/* Summary Banner */}
      <section className="bg-[#0b1628] text-white rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${highRiskCount > 0 ? 'bg-red-500/20 text-red-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-300">Network Back-Siphonage Index</div>
            <h1 className="font-display text-2xl font-bold mt-0.5">
              {highRiskCount > 0 ? `${highRiskCount} Zone${highRiskCount > 1 ? 's' : ''} Experiencing Negative Pressure` : 'All Zones Above Vacuum Threshold'}
            </h1>
            <p className="text-xs text-slate-300 mt-1">
              Configured vacuum trigger threshold: <span className="font-mono text-white">{settings.negativePressureBar.toFixed(2)} bar</span>
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            triggerSimScenario('negative_pressure');
            setActivePage('simulator');
          }}
          className="px-4 py-2 text-xs font-semibold bg-amber-400 text-slate-950 rounded-lg hover:bg-amber-300 whitespace-nowrap cursor-pointer"
        >
          Simulate Vacuum Event
        </button>
      </section>

      {/* Zone Risk Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h2 className="font-display text-base font-bold text-slate-900">Zone-Wise Negative Pressure &amp; Draining Risk</h2>
          <p className="text-xs text-slate-500">Continuously evaluated during Dry Mode idle periods between daily supply windows.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500">
                <th className="py-2.5 px-5">Zone</th>
                <th className="py-2.5 px-4 text-right">Min Pressure (bar)</th>
                <th className="py-2.5 px-4">Draining Condition</th>
                <th className="py-2.5 px-4">Intrusion Risk</th>
                <th className="py-2.5 px-5">Pipeline Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {evaluatedZones.map((z) => (
                <tr key={z.id} className={z.isHighRisk ? 'bg-red-50/40' : ''}>
                  <td className="py-3 px-5">
                    <div className="font-semibold text-slate-900">{z.name}</div>
                    <div className="text-[11px] font-mono text-slate-500">{z.pipelineId}</div>
                  </td>
                  <td className={`py-3 px-4 text-right font-mono font-bold tabular-nums ${z.isHighRisk ? 'text-red-700' : 'text-slate-800'}`}>
                    {z.minP.toFixed(2)} bar
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-700">
                    {z.isHighRisk ? 'Sub-atmospheric suction' : z.isDraining ? 'Low residual head (draining)' : 'Pressurized / Stable'}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${z.isHighRisk ? 'text-red-700' : z.isDraining ? 'text-amber-700' : 'text-emerald-700'}`}>
                      {z.isHighRisk ? <AlertTriangle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                      {z.riskLevel} Risk
                    </span>
                  </td>
                  <td className="py-3 px-5"><ZoneStatusText status={z.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Municipal Recommendations */}
      <section className="grid md:grid-cols-3 gap-4">
        {[
          {
            title: 'Air-Release Valve Inspection',
            body: 'Verify kinetic air valves at high elevation points and low-point sumps so draining lines admit clean air instead of pulling soil water through cracked joints.',
          },
          {
            title: 'First-Flush & Chlorination Check',
            body: 'When a zone logs negative pressure during Dry Mode, schedule a residual chlorine spot-test on first morning flow before household consumption.',
          },
          {
            title: 'Joint & Curb-Stop Audit',
            body: 'Prioritize sectors showing both repeat steady-flow imbalance and sub-atmospheric vacuum dips, since those joints act as bi-directional contamination pathways.',
          },
        ].map((card) => (
          <div key={card.title} className="bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="font-display text-sm font-bold text-slate-900 mb-2">{card.title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{card.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
