import { useState } from 'react';
import { Search, CheckCircle2, Wrench, MessageSquare, Smartphone, Eye, X, Info } from 'lucide-react';
import { useAquaPulse } from '../context/AquaPulseContext';
import { AlertStatusText, SeverityText, alertTypeLabel } from '../components/StatusText';
import type { AlertItem } from '../types';

export function AlertsPage() {
  const { alerts, technicians, acknowledgeAlert, assignTechnicianToAlert, resolveAlert } = useAquaPulse();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [inspectAlert, setInspectAlert] = useState<AlertItem | null>(null);
  const [assignModalAlert, setAssignModalAlert] = useState<AlertItem | null>(null);
  const [selectedTechId, setSelectedTechId] = useState(technicians[0]?.id || 'TECH-01');
  const [previewChannel, setPreviewChannel] = useState<'whatsapp' | 'sms'>('whatsapp');

  const filtered = alerts.filter((a) => {
    const q = search.toLowerCase();
    const matchSearch =
      a.id.toLowerCase().includes(q) ||
      a.zoneName.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    const matchType = typeFilter === 'all' || a.type === typeFilter;
    return matchSearch && matchStatus && matchType;
  });

  const previewTarget = inspectAlert || filtered[0] || alerts[0];

  const handleAssignSubmit = async () => {
    if (!assignModalAlert) return;
    await assignTechnicianToAlert(assignModalAlert.id, selectedTechId);
    setAssignModalAlert(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Alert &amp; Notification Center</h1>
          <p className="text-sm text-slate-500 mt-1">
            Triage leak detections, pressure drops, negative-pressure warnings, and hardware faults.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono text-slate-600 tabular-nums">
          <span>Pending: <strong className="text-red-700">{alerts.filter((a) => a.status === 'pending').length}</strong></span>
          <span>Assigned: <strong className="text-cyan-700">{alerts.filter((a) => a.status === 'assigned').length}</strong></span>
          <span>Resolved: <strong className="text-emerald-700">{alerts.filter((a) => a.status === 'resolved').length}</strong></span>
        </div>
      </section>

      {/* Filters */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Alert ID, zone, or description..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="acknowledged">Acknowledged</option>
          <option value="assigned">Assigned</option>
          <option value="resolved">Resolved</option>
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white"
        >
          <option value="all">All Alert Types</option>
          <option value="leak_detected">Leak Detected</option>
          <option value="abnormal_pressure_drop">Abnormal Pressure Drop</option>
          <option value="negative_pressure">Negative Pressure</option>
          <option value="contamination_risk">Contamination Risk</option>
          <option value="sensor_disconnected">Sensor Disconnected</option>
          <option value="low_battery">Low Battery</option>
          <option value="comm_failure">Communication Failure</option>
        </select>
      </section>

      {/* Main Split: Alert List + Dispatch Preview */}
      <section className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-3">
          {filtered.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              No alerts match the current filters.
            </div>
          ) : (
            filtered.map((a) => (
              <div key={a.id} className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500">
                      <span className="font-semibold text-slate-800">{a.id}</span>
                      <span>·</span>
                      <span>{a.timestamp}</span>
                      <span>·</span>
                      <SeverityText severity={a.severity} />
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900 mt-1">
                      {alertTypeLabel(a.type)} — {a.zoneName}
                    </h3>
                  </div>
                  <AlertStatusText status={a.status} />
                </div>

                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{a.summary}</p>
                <div className="mt-2 text-xs font-mono text-slate-500">{a.sensorInfo}</div>
                <div className="mt-2 text-xs text-slate-700">
                  <span className="font-semibold">Recommended action:</span> {a.recommendedAction}
                </div>
                {a.assignedTechName && (
                  <div className="mt-2 text-xs font-semibold text-cyan-700">
                    Assigned Technician: {a.assignedTechName}
                  </div>
                )}

                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setInspectAlert(a)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> View Details
                  </button>
                  {a.status === 'pending' && (
                    <button
                      onClick={() => void acknowledgeAlert(a.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 cursor-pointer"
                    >
                      Acknowledge
                    </button>
                  )}
                  {a.status !== 'resolved' && (
                    <>
                      <button
                        onClick={() => {
                          setSelectedTechId(technicians[0]?.id || 'TECH-01');
                          setAssignModalAlert(a);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0b1628] rounded-lg hover:bg-slate-800 cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5" /> {a.assignedTechId ? 'Reassign' : 'Assign Technician'}
                      </button>
                      <button
                        onClick={() => void resolveAlert(a.id, a.estimatedLossLph > 0 ? Math.round(a.estimatedLossLph * 6) : 5000)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mark Resolved
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Simulated WhatsApp & SMS Notification Preview */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 sticky top-20">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-sm font-bold text-slate-900">Dispatch Message Preview</h2>
            <div className="flex p-0.5 bg-slate-100 rounded-md">
              <button
                onClick={() => setPreviewChannel('whatsapp')}
                className={`px-2 py-1 text-[11px] font-semibold rounded cursor-pointer inline-flex items-center gap-1 ${
                  previewChannel === 'whatsapp' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                <MessageSquare className="w-3 h-3" /> WhatsApp
              </button>
              <button
                onClick={() => setPreviewChannel('sms')}
                className={`px-2 py-1 text-[11px] font-semibold rounded cursor-pointer inline-flex items-center gap-1 ${
                  previewChannel === 'sms' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                <Smartphone className="w-3 h-3" /> SMS
              </button>
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-start gap-2 mb-4">
            <Info className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
            <span>Simulated preview only — no external WhatsApp/SMS API messages are actually sent.</span>
          </div>

          {previewTarget && (
            previewChannel === 'whatsapp' ? (
              <div className="bg-[#e5ddd5] rounded-xl p-3.5 border border-slate-200">
                <div className="bg-white rounded-lg p-3 shadow-sm text-xs text-slate-800 space-y-1.5">
                  <div className="font-bold text-emerald-800">AquaPulse IWS Municipal Alert</div>
                  <div><strong>ID:</strong> {previewTarget.id} ({previewTarget.severity.toUpperCase()})</div>
                  <div><strong>Type:</strong> {alertTypeLabel(previewTarget.type)}</div>
                  <div><strong>Zone:</strong> {previewTarget.zoneName}</div>
                  <div><strong>Telemetry:</strong> {previewTarget.sensorInfo}</div>
                  <div><strong>Action:</strong> {previewTarget.recommendedAction}</div>
                  <div className="text-[10px] text-slate-400 text-right pt-1">{previewTarget.timestamp} · Preview</div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-900 text-slate-100 rounded-xl p-4 font-mono text-[11px] leading-relaxed">
                <div className="text-teal-300 mb-1.5">SMS PREVIEW · VM-AQPULS</div>
                <div>
                  ALERT {previewTarget.id} [{previewTarget.severity.toUpperCase()}]: {alertTypeLabel(previewTarget.type)} at {previewTarget.zoneName}. {previewTarget.estimatedLossLph > 0 ? `Est. loss ${previewTarget.estimatedLossLph} L/hr.` : 'Vacuum/hardware check req.'} Verify via GIS dashboard.
                </div>
              </div>
            )
          )}
        </aside>
      </section>

      {/* Assign Technician Modal */}
      {assignModalAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">Assign Technician</h2>
              <button onClick={() => setAssignModalAlert(null)} className="text-slate-500 hover:text-slate-900 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Dispatching crew for <strong>{assignModalAlert.id}</strong> ({assignModalAlert.zoneName}). A maintenance work order will be created automatically.
            </p>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Select Field Technician</label>
              <select
                value={selectedTechId}
                onChange={(e) => setSelectedTechId(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white"
              >
                {technicians.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.id}) — {t.assignedZone} · {t.availability.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setAssignModalAlert(null)} className="px-4 py-2 text-xs font-medium border border-slate-200 rounded-lg cursor-pointer">
                Cancel
              </button>
              <button
                onClick={() => void handleAssignSubmit()}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0b1628] rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                Confirm Dispatch
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inspect Detail Modal */}
      {inspectAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-mono text-xs text-slate-500">{inspectAlert.id} · {inspectAlert.timestamp}</div>
                <h2 className="font-display text-lg font-bold text-slate-900 mt-0.5">{alertTypeLabel(inspectAlert.type)}</h2>
              </div>
              <button onClick={() => setInspectAlert(null)} className="text-slate-500 hover:text-slate-900 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-sm text-slate-700 leading-relaxed">{inspectAlert.summary}</div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700">{inspectAlert.sensorInfo}</div>
            <div className="grid grid-cols-2 gap-3 text-xs pt-2">
              <div><span className="text-slate-400">Zone</span><div className="font-semibold text-slate-900">{inspectAlert.zoneName}</div></div>
              <div><span className="text-slate-400">Est. Water Loss</span><div className="font-mono font-semibold text-red-700">{inspectAlert.estimatedLossLph} L/hr</div></div>
              <div><span className="text-slate-400">Severity</span><div><SeverityText severity={inspectAlert.severity} /></div></div>
              <div><span className="text-slate-400">Status</span><div><AlertStatusText status={inspectAlert.status} /></div></div>
            </div>
            <div className="text-xs text-slate-700 pt-2 border-t border-slate-100">
              <strong>Recommended action:</strong> {inspectAlert.recommendedAction}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
