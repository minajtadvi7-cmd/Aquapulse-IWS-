import { ArrowRight, PlayCircle, Map as MapIcon, Wrench, CheckCircle2, AlertTriangle, Droplets } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useAquaPulse } from '../context/AquaPulseContext';
import { ANALYTICS_SERIES } from '../data/seedData';
import { ZoneStatusText, AlertStatusText, OperatingStateLabel, alertTypeLabel, roleLabel } from '../components/StatusText';

export function DashboardPage() {
  const {
    user,
    zones,
    sensors,
    alerts,
    tasks,
    totalWaterSavedLiters,
    setActivePage,
    setSelectedZoneId,
    updateTaskStatus,
    acknowledgeAlert,
  } = useAquaPulse();

  const totalZones = zones.length;
  const normalZones = zones.filter((z) => z.status === 'normal' || z.status === 'active_supply').length;
  const criticalAlerts = alerts.filter((a) => a.severity === 'critical' && a.status !== 'resolved').length;
  const detectedLeaks = zones.filter((z) => z.status === 'critical' || z.status === 'warning').length;
  const contaminationWarnings = alerts.filter(
    (a) => (a.type === 'negative_pressure' || a.type === 'contamination_risk') && a.status !== 'resolved'
  ).length;
  const activeSensors = sensors.filter((s) => s.active).length;

  const qInTotal = zones.reduce((sum, z) => sum + z.inletFlow, 0);
  const qOutTotal = zones.reduce((sum, z) => sum + z.outletFlow, 0);
  const estLossLpm = Math.max(0, qInTotal - qOutTotal);
  const estLossPct = qInTotal > 0 ? ((estLossLpm / qInTotal) * 100).toFixed(1) : '0.0';

  const healthScore = Math.max(
    42,
    Math.min(
      100,
      Math.round(
        (normalZones / Math.max(1, totalZones)) * 60 +
          (activeSensors / Math.max(1, sensors.length)) * 30 +
          (criticalAlerts === 0 ? 10 : Math.max(0, 10 - criticalAlerts * 5))
      )
    )
  );

  const isTech = user?.role === 'field_technician';
  const openTasks = tasks.filter((t) => t.status !== 'completed');

  const kpis = [
    { label: 'Monitoring Zones', value: totalZones, sub: `${normalZones} normal · ${detectedLeaks} flagged` },
    { label: 'IoT Sensor Nodes', value: sensors.length, sub: `${activeSensors} active online` },
    { label: 'Detected Leaks', value: detectedLeaks, sub: `${criticalAlerts} critical alert${criticalAlerts === 1 ? '' : 's'}`, tone: detectedLeaks > 0 ? 'text-red-700' : 'text-emerald-700' },
    { label: 'Contamination Risks', value: contaminationWarnings, sub: 'Negative-pressure warnings', tone: contaminationWarnings > 0 ? 'text-amber-700' : 'text-emerald-700' },
    { label: 'Water Entering (Q_in)', value: `${qInTotal.toFixed(1)}`, unit: 'L/min', sub: 'Aggregate DMA inlet flow' },
    { label: 'Water Leaving (Q_out)', value: `${qOutTotal.toFixed(1)}`, unit: 'L/min', sub: 'Aggregate DMA outlet flow' },
    { label: 'Estimated Loss', value: `${estLossPct}%`, sub: `${estLossLpm.toFixed(1)} L/min imbalance`, tone: Number(estLossPct) > 8 ? 'text-red-700' : 'text-emerald-700' },
    { label: 'Water Saved', value: `${(totalWaterSavedLiters / 1000).toFixed(1)} kL`, sub: 'Post-repair verified total', tone: 'text-teal-700' },
  ];

  const gaugeRadius = 42;
  const gaugeCirc = 2 * Math.PI * gaugeRadius;
  const gaugeOffset = gaugeCirc * (1 - healthScore / 100);
  const gaugeColor = healthScore >= 80 ? '#16a34a' : healthScore >= 60 ? '#d97706' : '#dc2626';

  return (
    <div className="space-y-6">
      {/* Innovation Summary Banner */}
      <section className="bg-[#0b1628] text-white rounded-xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-3xl">
          <div className="text-xs font-medium text-teal-300 mb-2">
            {user ? roleLabel(user.role) : 'Control Center'} · Jalgaon Intermittent Water Supply Network
          </div>
          <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight leading-snug text-white [text-wrap:balance]">
            Surge-Aware Leak &amp; Contamination Intelligence
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
            Traditional leak detection fails during intermittent water supply because normal pipe-filling surges cause false alarms. AquaPulse IWS uses three-state surge-aware logic, dual-point flow monitoring, and AI-based anomaly verification to distinguish normal filling events from actual underground leaks.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActivePage('simulator')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-teal-500 text-slate-950 rounded-lg hover:bg-teal-400 transition-colors cursor-pointer"
            >
              <PlayCircle className="w-4 h-4" />
              Run Pipeline Simulator
            </button>
            <button
              onClick={() => setActivePage('gis_map')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-white/10 text-white rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
            >
              <MapIcon className="w-4 h-4" />
              Inspect GIS Map
            </button>
          </div>
        </div>

        {/* Network Health Radial Gauge */}
        <div className="flex items-center gap-4 lg:pl-6 lg:border-l lg:border-white/10 shrink-0">
          <svg width="104" height="104" viewBox="0 0 104 104" className="shrink-0">
            <circle cx="52" cy="52" r={gaugeRadius} stroke="rgba(255,255,255,0.12)" strokeWidth="8" fill="none" />
            <circle
              cx="52"
              cy="52"
              r={gaugeRadius}
              stroke={gaugeColor}
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={gaugeCirc}
              strokeDashoffset={gaugeOffset}
              transform="rotate(-90 52 52)"
              style={{ transition: 'stroke-dashoffset 0.5s ease' }}
            />
            <text x="52" y="50" textAnchor="middle" fill="#fff" className="font-mono text-xl font-bold">
              {healthScore}%
            </text>
            <text x="52" y="65" textAnchor="middle" fill="#94a3b8" className="text-[9px]">
              HEALTH
            </text>
          </svg>
          <div className="text-xs space-y-1.5 text-slate-300">
            <div className="font-semibold text-white">Network Status</div>
            <div className="flex items-center gap-1.5 text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" /> {normalZones} Normal
            </div>
            <div className="flex items-center gap-1.5 text-amber-300">
              <AlertTriangle className="w-3.5 h-3.5" /> {zones.filter((z) => z.status === 'warning').length} Warning
            </div>
            <div className="flex items-center gap-1.5 text-red-300">
              <Droplets className="w-3.5 h-3.5" /> {zones.filter((z) => z.status === 'critical').length} Critical
            </div>
          </div>
        </div>
      </section>

      {/* Technician Priority Queue (shown first when logged in as Field Technician) */}
      {isTech && (
        <section className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">Your Field Dispatch Queue</h2>
              <p className="text-xs text-slate-500">Assigned maintenance tickets and leak verifications</p>
            </div>
            <button
              onClick={() => setActivePage('technicians')}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 inline-flex items-center gap-1 cursor-pointer"
            >
              View All Tasks <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {openTasks.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">No open field tasks right now.</p>
            ) : (
              openTasks.slice(0, 3).map((t) => (
                <div key={t.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
                      <span>{t.id}</span>
                      <span>·</span>
                      <span className="capitalize">{t.priority} priority</span>
                      <span>·</span>
                      <span>{t.technicianName}</span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900 mt-0.5">{t.title}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => void updateTaskStatus(t.id, 'completed', 16500)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors cursor-pointer"
                    >
                      <Wrench className="w-3.5 h-3.5" /> Mark Repaired
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* Primary KPI Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <div key={k.label} className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
            <div className="text-xs font-medium text-slate-500">{k.label}</div>
            <div className={`mt-2 font-mono text-2xl font-bold tabular-nums ${k.tone || 'text-slate-900'}`}>
              {k.value}
              {k.unit && <span className="ml-1 text-xs font-normal text-slate-500">{k.unit}</span>}
            </div>
            <div className="mt-1 text-xs text-slate-500">{k.sub}</div>
          </div>
        ))}
      </section>

      {/* Chart + Open Alerts Split */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">Today&apos;s Network Flow Balance</h2>
              <p className="text-xs text-slate-500">Dual-point inlet vs outlet flow (L/min) including 06:00 masked startup surge</p>
            </div>
            <button
              onClick={() => setActivePage('analytics')}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 inline-flex items-center gap-1 cursor-pointer"
            >
              Full Analytics <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ANALYTICS_SERIES.today} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="fillIn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0891b2" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#0891b2" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="fillOut" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                <Area type="monotone" dataKey="qIn" name="Inlet Q_in (L/min)" stroke="#0891b2" strokeWidth={2} fill="url(#fillIn)" />
                <Area type="monotone" dataKey="qOut" name="Outlet Q_out (L/min)" stroke="#14b8a6" strokeWidth={2} fill="url(#fillOut)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">Active Alerts Queue</h2>
              <p className="text-xs text-slate-500">Latest leak, pressure &amp; back-siphonage warnings</p>
            </div>
            <button
              onClick={() => setActivePage('alerts')}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 inline-flex items-center gap-1 cursor-pointer"
            >
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 flex-1">
            {alerts.slice(0, 4).map((a) => (
              <div key={a.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900 truncate">{alertTypeLabel(a.type)}</span>
                  <AlertStatusText status={a.status} />
                </div>
                <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500 font-mono">
                  <span>{a.id}</span>
                  <span>·</span>
                  <span className="truncate font-sans">{a.zoneName}</span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500">{a.timestamp}</span>
                  {a.status === 'pending' && (
                    <button
                      onClick={() => void acknowledgeAlert(a.id)}
                      className="text-[11px] font-semibold text-teal-700 hover:text-teal-900 cursor-pointer"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DMA Zone Health Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">District Metering Areas (DMAs)</h2>
            <p className="text-xs text-slate-500">Real-time mass-balance snapshot: Water Imbalance = Q_in − Q_out</p>
          </div>
          <button
            onClick={() => setActivePage('surge_engine')}
            className="text-xs font-medium text-teal-700 hover:text-teal-800 inline-flex items-center gap-1 cursor-pointer"
          >
            Configure Thresholds <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                <th className="py-2.5 px-5">Zone / Pipeline</th>
                <th className="py-2.5 px-4">Operating State</th>
                <th className="py-2.5 px-4 text-right">Q_in (L/m)</th>
                <th className="py-2.5 px-4 text-right">Q_out (L/m)</th>
                <th className="py-2.5 px-4 text-right">Loss %</th>
                <th className="py-2.5 px-4 text-right">P_in / P_out (bar)</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {zones.map((z) => (
                <tr key={z.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3 px-5">
                    <div className="font-semibold text-slate-900">{z.name}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{z.pipelineId} · {z.pipeDiameterMm} mm</div>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-700 whitespace-nowrap">
                    {OperatingStateLabel(z.operatingState)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">{z.inletFlow.toFixed(1)}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">{z.outletFlow.toFixed(1)}</td>
                  <td className={`py-3 px-4 text-right font-mono font-semibold tabular-nums ${z.lossPercent > 8 ? 'text-red-700' : 'text-emerald-700'}`}>
                    {z.lossPercent.toFixed(1)}%
                  </td>
                  <td className={`py-3 px-4 text-right font-mono tabular-nums text-xs ${z.outletPressure < 0 ? 'text-red-700 font-semibold' : 'text-slate-600'}`}>
                    {z.inletPressure.toFixed(2)} / {z.outletPressure.toFixed(2)}
                  </td>
                  <td className="py-3 px-4">
                    <ZoneStatusText status={z.status} />
                  </td>
                  <td className="py-3 px-5 text-right">
                    <button
                      onClick={() => {
                        setSelectedZoneId(z.id);
                        setActivePage('gis_map');
                      }}
                      className="text-xs font-medium text-teal-700 hover:text-teal-900 whitespace-nowrap cursor-pointer"
                    >
                      Locate on Map
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
