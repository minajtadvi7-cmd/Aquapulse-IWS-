import { useState, type FormEvent } from 'react';
import { Plus, Search, Power, Trash2, Edit2, Eye, X, Battery, Wifi } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useAquaPulse } from '../context/AquaPulseContext';
import { sensorTypeLabel, StatusIndicator } from '../components/StatusText';
import type { Sensor, SensorType } from '../types';

export function SensorsPage() {
  const { sensors, zones, addSensor, updateSensor, deleteSensor, toggleSensorActive } = useAquaPulse();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [detailSensor, setDetailSensor] = useState<Sensor | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Sensor | null>(null);

  const [form, setForm] = useState({
    id: '',
    name: '',
    zoneId: zones[0]?.id || 'zone-sec-1',
    location: '',
    type: 'inlet_flow' as SensorType,
    controller: 'ESP32-WROOM-32D',
    flowRate: 0,
    pressure: 2.4,
    battery: 100,
  });

  const filtered = sensors.filter((s) => {
    const q = search.toLowerCase();
    const matchesSearch =
      s.id.toLowerCase().includes(q) ||
      s.name.toLowerCase().includes(q) ||
      s.location.toLowerCase().includes(q);
    const matchesType = filterType === 'all' || s.type === filterType;
    const matchesStatus = filterStatus === 'all' || s.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const openAdd = () => {
    setEditing(null);
    setForm({
      id: `SN-${Math.floor(600 + Math.random() * 350)}-IF`,
      name: '',
      zoneId: zones[0]?.id || 'zone-sec-1',
      location: '',
      type: 'inlet_flow',
      controller: 'ESP32-WROOM-32D',
      flowRate: 0,
      pressure: 2.5,
      battery: 100,
    });
    setFormOpen(true);
  };

  const openEdit = (s: Sensor) => {
    setEditing(s);
    setForm({
      id: s.id,
      name: s.name,
      zoneId: s.zoneId,
      location: s.location,
      type: s.type,
      controller: s.controller,
      flowRate: s.flowRate,
      pressure: s.pressure,
      battery: s.battery,
    });
    setFormOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.location.trim()) return;
    if (editing) {
      await updateSensor(editing.id, {
        name: form.name.trim(),
        zoneId: form.zoneId,
        location: form.location.trim(),
        type: form.type,
        controller: form.controller.trim(),
        flowRate: Number(form.flowRate),
        pressure: Number(form.pressure),
        battery: Math.min(100, Math.max(0, Number(form.battery))),
      });
    } else {
      const cleanId = form.id.replace(/[^a-zA-Z0-9_-]/g, '') || `SN-${Date.now().toString().slice(-4)}`;
      await addSensor({
        id: cleanId,
        name: form.name.trim(),
        zoneId: form.zoneId,
        location: form.location.trim(),
        type: form.type,
        controller: form.controller.trim(),
        lorawanStatus: 'connected',
        flowRate: Number(form.flowRate),
        pressure: Number(form.pressure),
        battery: Math.min(100, Math.max(0, Number(form.battery))),
        active: true,
        status: 'normal',
        lastSeen: 'just now',
      });
    }
    setFormOpen(false);
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">IoT Sensor Nodes</h1>
          <p className="text-sm text-slate-500 mt-1">
            ESP32-based YF-S201 flow meters and 0–1.2 MPa pressure transducers reporting over LoRaWAN (simulated telemetry).
          </p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0b1628] rounded-lg hover:bg-slate-800 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Sensor Node
        </button>
      </section>

      {/* Filters */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Sensor ID, name, or location..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/30"
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white"
        >
          <option value="all">All Sensor Types</option>
          <option value="inlet_flow">Inlet Flow</option>
          <option value="outlet_flow">Outlet Flow</option>
          <option value="inlet_pressure">Inlet Pressure</option>
          <option value="outlet_pressure">Outlet Pressure</option>
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white"
        >
          <option value="all">All Health States</option>
          <option value="normal">Normal</option>
          <option value="warning">Warning</option>
          <option value="critical">Critical</option>
          <option value="offline">Offline</option>
        </select>
      </section>

      {/* Sensor Cards Grid */}
      <section className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((s) => {
          const tone =
            s.status === 'critical' ? 'red' : s.status === 'warning' ? 'amber' : s.status === 'offline' ? 'slate' : 'green';
          const zoneName = zones.find((z) => z.id === s.zoneId)?.sector || s.zoneId;
          return (
            <div key={s.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-xs text-slate-500">{s.id} · {zoneName}</div>
                    <h3 className="font-display text-[15px] font-bold text-slate-900 mt-0.5">{s.name}</h3>
                  </div>
                  <StatusIndicator tone={tone} label={s.status.charAt(0).toUpperCase() + s.status.slice(1)} />
                </div>

                <div className="mt-2 text-xs text-slate-500">{s.location}</div>

                <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <div className="text-slate-400">Flow</div>
                    <div className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">{s.flowRate.toFixed(1)} L/m</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Pressure</div>
                    <div className={`font-mono font-semibold tabular-nums mt-0.5 ${s.pressure < 0 ? 'text-red-700' : 'text-slate-900'}`}>
                      {s.pressure.toFixed(2)} bar
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Battery</div>
                    <div className={`font-mono font-semibold tabular-nums mt-0.5 inline-flex items-center gap-1 ${s.battery < 25 ? 'text-amber-700' : 'text-slate-900'}`}>
                      <Battery className="w-3.5 h-3.5" /> {s.battery}%
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{sensorTypeLabel(s.type)} · {s.controller}</span>
                  <span className="inline-flex items-center gap-1">
                    <Wifi className={`w-3 h-3 ${s.lorawanStatus === 'connected' ? 'text-teal-600' : s.lorawanStatus === 'weak' ? 'text-amber-600' : 'text-slate-400'}`} />
                    {s.lastSeen}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setDetailSensor(s)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> History
                  </button>
                  <button
                    onClick={() => openEdit(s)}
                    className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md cursor-pointer"
                    aria-label="Edit sensor"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => void toggleSensorActive(s.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                      s.active ? 'text-amber-700 hover:bg-amber-50' : 'text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" /> {s.active ? 'Pause' : 'Activate'}
                  </button>
                  <button
                    onClick={() => void deleteSensor(s.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
                    aria-label="Delete sensor"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Historical Detail Modal */}
      {detailSensor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="font-mono text-xs text-slate-500">{detailSensor.id} · {detailSensor.controller}</div>
                <h2 className="font-display text-lg font-bold text-slate-900">{detailSensor.name}</h2>
                <p className="text-xs text-slate-500">{detailSensor.location}</p>
              </div>
              <button onClick={() => setDetailSensor(null)} className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="h-[240px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={detailSensor.history || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Line type="monotone" dataKey="flowRate" name="Flow (L/min)" stroke="#0891b2" strokeWidth={2} />
                  <Line type="monotone" dataKey="pressure" name="Pressure (bar)" stroke="#14b8a6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs">
              <div><span className="text-slate-400">LoRaWAN Link</span><div className="font-semibold capitalize mt-0.5">{detailSensor.lorawanStatus}</div></div>
              <div><span className="text-slate-400">Battery Health</span><div className="font-mono font-semibold mt-0.5">{detailSensor.battery}%</div></div>
              <div><span className="text-slate-400">Last Uplink</span><div className="font-semibold mt-0.5">{detailSensor.lastSeen}</div></div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form onSubmit={handleSave} className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {editing ? `Edit Sensor ${editing.id}` : 'Add IoT Sensor Node'}
              </h2>
              <button type="button" onClick={() => setFormOpen(false)} className="text-slate-500 hover:text-slate-900 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Sensor ID</label>
                <input
                  type="text"
                  value={form.id}
                  disabled={Boolean(editing)}
                  onChange={(e) => setForm({ ...form, id: e.target.value })}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg disabled:bg-slate-50"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Type</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as SensorType })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option value="inlet_flow">Inlet Flow</option>
                  <option value="outlet_flow">Outlet Flow</option>
                  <option value="inlet_pressure">Inlet Pressure</option>
                  <option value="outlet_pressure">Outlet Pressure</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Sensor Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Sector 1 Clamp-on Flow Meter"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Assigned Zone</label>
                <select
                  value={form.zoneId}
                  onChange={(e) => setForm({ ...form, zoneId: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>{z.sector}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Controller</label>
                <input
                  type="text"
                  value={form.controller}
                  onChange={(e) => setForm({ ...form, controller: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Physical Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Chamber B, Main Feeder Line"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Flow (L/m)</label>
                <input
                  type="number"
                  step="0.1"
                  value={form.flowRate}
                  onChange={(e) => setForm({ ...form, flowRate: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Pressure (bar)</label>
                <input
                  type="number"
                  step="0.01"
                  value={form.pressure}
                  onChange={(e) => setForm({ ...form, pressure: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Battery %</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={form.battery}
                  onChange={(e) => setForm({ ...form, battery: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0b1628] rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                {editing ? 'Save Changes' : 'Add Sensor'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
