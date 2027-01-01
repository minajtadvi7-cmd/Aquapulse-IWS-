import { useState, type FormEvent } from 'react';
import { Plus, Phone, Clock, CheckCircle2, X } from 'lucide-react';
import { useAquaPulse } from '../context/AquaPulseContext';
import { SeverityText } from '../components/StatusText';
import type { SeverityLevel } from '../types';

export function TechniciansPage() {
  const { technicians, tasks, zones, createTask, updateTaskStatus, totalWaterSavedLiters } = useAquaPulse();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    zoneId: zones[0]?.id || 'zone-sec-2',
    technicianId: technicians[0]?.id || 'TECH-01',
    priority: 'high' as SeverityLevel,
    notes: '',
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const tech = technicians.find((t) => t.id === form.technicianId);
    await createTask({
      title: form.title.trim(),
      zoneId: form.zoneId,
      technicianId: form.technicianId,
      technicianName: tech?.name || 'Assigned Crew',
      priority: form.priority,
      status: 'open',
      notes: form.notes.trim(),
      waterSavedLiters: 0,
    });
    setForm({ title: '', zoneId: zones[0]?.id || 'zone-sec-2', technicianId: technicians[0]?.id || 'TECH-01', priority: 'high', notes: '' });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Field Technicians &amp; Maintenance</h1>
          <p className="text-sm text-slate-500 mt-1">
            Dispatch crews, track repair response times, and log post-repair water savings ({(totalWaterSavedLiters / 1000).toFixed(1)} kL verified).
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0b1628] rounded-lg hover:bg-slate-800 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create Maintenance Task
        </button>
      </section>

      {/* Technician Cards */}
      <section className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {technicians.map((t) => {
          const availColor =
            t.availability === 'available'
              ? 'text-emerald-700'
              : t.availability === 'dispatched'
              ? 'text-cyan-700'
              : 'text-slate-500';
          return (
            <div key={t.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-mono text-slate-500">{t.id}</span>
                  <span className={`font-semibold capitalize ${availColor}`}>{t.availability.replace('_', ' ')}</span>
                </div>
                <h3 className="font-display text-base font-bold text-slate-900">{t.name}</h3>
                <div className="text-xs text-slate-500 mt-0.5">{t.assignedZone}</div>
                <div className="mt-3 text-xs text-slate-700 leading-relaxed">{t.currentTask}</div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs">
                <div className="flex items-center gap-1.5 text-slate-600 font-mono">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> {t.contact}
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-slate-400" /> {t.avgResponseMin}m avg</span>
                  <span className="font-mono font-semibold text-emerald-700 tabular-nums">{t.completionRate}% done</span>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Maintenance Tasks Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h2 className="font-display text-base font-bold text-slate-900">Maintenance Work Orders</h2>
          <p className="text-xs text-slate-500">Update task progress to automatically close linked alerts and record water saved.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500">
                <th className="py-2.5 px-5">Task / Work Order</th>
                <th className="py-2.5 px-4">Technician</th>
                <th className="py-2.5 px-4">Priority</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Water Saved</th>
                <th className="py-2.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {tasks.map((tk) => (
                <tr key={tk.id} className="hover:bg-slate-50/50">
                  <td className="py-3 px-5">
                    <div className="font-semibold text-slate-900">{tk.title}</div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      {tk.id} {tk.alertId ? `· Alert ${tk.alertId}` : ''} · {zones.find((z) => z.id === tk.zoneId)?.sector || tk.zoneId}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-700">{tk.technicianName}</td>
                  <td className="py-3 px-4"><SeverityText severity={tk.priority} /></td>
                  <td className="py-3 px-4 text-xs font-semibold capitalize text-slate-700">
                    {tk.status.replace('_', ' ')}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-teal-700 font-semibold">
                    {tk.waterSavedLiters > 0 ? `${tk.waterSavedLiters.toLocaleString()} L` : '—'}
                  </td>
                  <td className="py-3 px-5 text-right whitespace-nowrap">
                    {tk.status === 'open' && (
                      <button
                        onClick={() => void updateTaskStatus(tk.id, 'in_progress')}
                        className="text-xs font-medium text-cyan-700 hover:text-cyan-900 mr-3 cursor-pointer"
                      >
                        Start Work
                      </button>
                    )}
                    {tk.status !== 'completed' ? (
                      <button
                        onClick={() => void updateTaskStatus(tk.id, 'completed', 16800)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mark Repaired
                      </button>
                    ) : (
                      <span className="text-xs text-emerald-700 font-medium">Completed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Create Task Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form onSubmit={handleSubmit} className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">Create Maintenance Task</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-500 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Task Title</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Inspect clamp flange at Sector 2"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                required
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Zone</label>
                <select value={form.zoneId} onChange={(e) => setForm({ ...form, zoneId: e.target.value })} className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg bg-white">
                  {zones.map((z) => <option key={z.id} value={z.id}>{z.sector}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Technician</label>
                <select value={form.technicianId} onChange={(e) => setForm({ ...form, technicianId: e.target.value })} className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg bg-white">
                  {technicians.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Priority</label>
                <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as SeverityLevel })} className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg bg-white">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Notes</label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Tools needed, valve location, safety precautions..."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-medium border border-slate-200 rounded-lg cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-[#0b1628] rounded-lg cursor-pointer">Create Task</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
