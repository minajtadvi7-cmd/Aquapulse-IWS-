import { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Download } from 'lucide-react';
import { useAquaPulse } from '../context/AquaPulseContext';
import { ANALYTICS_SERIES, LOSS_BREAKDOWN_PIE } from '../data/seedData';
import { downloadCsv } from '../lib/csv';

export function AnalyticsPage() {
  const { zones } = useAquaPulse();
  const [range, setRange] = useState<'today' | '7d' | '30d' | 'custom'>('7d');
  const [customStart, setCustomStart] = useState('2026-12-20');
  const [customEnd, setCustomEnd] = useState('2026-12-31');

  const activeData = range === 'today' ? ANALYTICS_SERIES.today : range === '30d' ? ANALYTICS_SERIES['30d'] : ANALYTICS_SERIES['7d'];
  const zoneComparison = zones.map((z) => ({
    sector: z.sector,
    imbalance: z.imbalance,
    lossPercent: z.lossPercent,
  }));

  const handleDownload = () => {
    downloadCsv(
      `aquapulse-analytics-${range}.csv`,
      ['Period', 'Inlet Flow (Q_in)', 'Outlet Flow (Q_out)', 'Avg Pressure (bar)', 'Estimated Loss', 'Water Saved (L)'],
      activeData.map((d) => [d.label, d.qIn, d.qOut, d.pressure, d.lossLph, d.savedL])
    );
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Water Flow &amp; Loss Analytics</h1>
          <p className="text-sm text-slate-500 mt-1">Compare inlet/outlet mass balance, pressure behavior, leakage trends, and recovered volume.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center p-1 bg-slate-200/70 rounded-lg">
            {[
              { id: 'today', label: 'Today' },
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
              { id: 'custom', label: 'Custom' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setRange(t.id as typeof range)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  range === t.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0b1628] rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Download CSV
          </button>
        </div>
      </section>

      {range === 'custom' && (
        <section className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-4 text-xs">
          <label className="flex items-center gap-2">
            <span className="text-slate-500 font-medium">From</span>
            <input type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} className="border border-slate-200 rounded-md px-2.5 py-1.5" />
          </label>
          <label className="flex items-center gap-2">
            <span className="text-slate-500 font-medium">To</span>
            <input type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} className="border border-slate-200 rounded-md px-2.5 py-1.5" />
          </label>
          <span className="text-slate-500">Showing sample interpolated series for {customStart} to {customEnd}.</span>
        </section>
      )}

      {/* Row 1: Flow + Pressure */}
      <section className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-display text-sm font-bold text-slate-900 mb-3">Inlet vs Outlet Flow Comparison</h2>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="qIn" name="Inlet Q_in" fill="#0891b2" radius={[4, 4, 0, 0]} />
                <Bar dataKey="qOut" name="Outlet Q_out" fill="#14b8a6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-display text-sm font-bold text-slate-900 mb-3">Pressure Variation &amp; Saved Water Trend</h2>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={activeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line yAxisId="left" type="monotone" dataKey="pressure" name="Pressure (bar)" stroke="#0284c7" strokeWidth={2} />
                <Line yAxisId="right" type="monotone" dataKey="savedL" name="Water Saved (L)" stroke="#16a34a" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Row 2: Zone Imbalance + Loss Breakdown Pie */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-display text-sm font-bold text-slate-900 mb-3">Zone-Wise Water Loss Percentage (%)</h2>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={zoneComparison} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis type="category" dataKey="sector" tick={{ fontSize: 11, fill: '#334155' }} width={70} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Bar dataKey="lossPercent" name="Loss %" fill="#0d9488" radius={[0, 4, 4, 0]}>
                  {zoneComparison.map((entry, idx) => (
                    <Cell key={idx} fill={entry.lossPercent > 15 ? '#dc2626' : entry.lossPercent > 8 ? '#d97706' : '#14b8a6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-display text-sm font-bold text-slate-900 mb-3">Estimated Loss Attribution</h2>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={LOSS_BREAKDOWN_PIE} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={52} outerRadius={86} paddingAngle={2}>
                  {LOSS_BREAKDOWN_PIE.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
