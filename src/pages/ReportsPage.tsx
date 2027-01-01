import { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { useAquaPulse } from '../context/AquaPulseContext';
import { ANALYTICS_SERIES } from '../data/seedData';
import { downloadCsv } from '../lib/csv';

type ReportKey = 'leaks' | 'water_loss' | 'sensors' | 'technicians' | 'zones' | 'savings';

export function ReportsPage() {
  const { zones, sensors, alerts, technicians, tasks } = useAquaPulse();
  const [selected, setSelected] = useState<ReportKey>('leaks');

  const tabs: { key: ReportKey; label: string }[] = [
    { key: 'leaks', label: 'Leak Detection' },
    { key: 'water_loss', label: 'Water Loss' },
    { key: 'sensors', label: 'Sensor Performance' },
    { key: 'technicians', label: 'Technician Activities' },
    { key: 'zones', label: 'Zone Health' },
    { key: 'savings', label: 'Monthly Water Savings' },
  ];

  const getReportTable = (): { title: string; headers: string[]; rows: (string | number)[][] } => {
    switch (selected) {
      case 'leaks':
        return {
          title: 'Leak Detection & Alert Report',
          headers: ['Alert ID', 'Type', 'Zone', 'Severity', 'Status', 'Est. Loss (L/hr)', 'Timestamp'],
          rows: alerts.map((a) => [a.id, a.type, a.zoneName, a.severity, a.status, a.estimatedLossLph, a.timestamp]),
        };
      case 'water_loss':
        return {
          title: 'Water Loss & Mass Balance Report',
          headers: ['Zone', 'Pipeline ID', 'Q_in (L/m)', 'Q_out (L/m)', 'Imbalance (L/m)', 'Loss %'],
          rows: zones.map((z) => [z.name, z.pipelineId, z.inletFlow, z.outletFlow, z.imbalance, z.lossPercent]),
        };
      case 'sensors':
        return {
          title: 'IoT Sensor Performance Report',
          headers: ['Sensor ID', 'Name', 'Type', 'LoRaWAN', 'Battery %', 'Flow (L/m)', 'Pressure (bar)', 'Status'],
          rows: sensors.map((s) => [s.id, s.name, s.type, s.lorawanStatus, s.battery, s.flowRate, s.pressure, s.status]),
        };
      case 'technicians':
        return {
          title: 'Field Technician Activity Report',
          headers: ['Tech ID', 'Name', 'Zone', 'Availability', 'Completion %', 'Avg Response (min)', 'Current Task'],
          rows: technicians.map((t) => [t.id, t.name, t.assignedZone, t.availability, t.completionRate, t.avgResponseMin, t.currentTask]),
        };
      case 'zones':
        return {
          title: 'DMA Zone Health Summary',
          headers: ['Zone', 'Sector', 'State', 'Status', 'Leak Severity', 'Pipe Length (m)', 'Population'],
          rows: zones.map((z) => [z.name, z.sector, z.operatingState, z.status, z.leakSeverity, z.pipeLengthM, z.populationServed]),
        };
      case 'savings':
        return {
          title: 'Monthly Water Savings Report (Projected & Repair Verified)',
          headers: ['Period', 'Water Entering (L)', 'Water Leaving (L)', 'Saved Water (L)', 'Avg Pressure (bar)'],
          rows: [
            ...ANALYTICS_SERIES['30d'].map((d) => [d.label, d.qIn, d.qOut, d.savedL, d.pressure]),
            ['Verified Tasks Total', '—', '—', tasks.reduce((s, t) => s + t.waterSavedLiters, 0), '—'],
          ],
        };
    }
  };

  const report = getReportTable();

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Reports &amp; Printable Exports</h1>
          <p className="text-sm text-slate-500 mt-1">Export structured operational datasets to CSV or print clean municipal review sheets.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => downloadCsv(`aquapulse-${selected}-report.csv`, report.headers, report.rows)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0b1628] rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Download CSV
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print Report
          </button>
        </div>
      </section>

      <section className="flex flex-wrap gap-1 p-1 bg-slate-200/70 rounded-lg w-fit no-print">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setSelected(t.key)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              selected === t.key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </section>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">{report.title}</h2>
            <p className="text-xs text-slate-500">AquaPulse IWS · Jalgaon Municipal Network · Generated {new Date().toLocaleDateString('en-IN')}</p>
          </div>
          <span className="font-mono text-xs text-slate-500">{report.rows.length} rows</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                {report.headers.map((h) => (
                  <th key={h} className="py-2.5 px-4 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {report.rows.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50">
                  {row.map((cell, ci) => (
                    <td key={ci} className="py-3 px-4 font-mono text-slate-800 whitespace-nowrap tabular-nums">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
