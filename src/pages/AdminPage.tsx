import { useState } from 'react';
import { CloudUpload, Plus, ShieldCheck } from 'lucide-react';
import { useAquaPulse } from '../context/AquaPulseContext';
import type { UserRole } from '../types';

export function AdminPage() {
  const {
    user,
    zones,
    sensors,
    alerts,
    technicians,
    logs,
    directoryUsers,
    totalWaterSavedLiters,
    firestoreSynced,
    seeding,
    seedDemoDataToFirestore,
    updateDirectoryUserRole,
    addZone,
    setActivePage,
  } = useAquaPulse();

  const [zoneName, setZoneName] = useState('');
  const [zoneSector, setZoneSector] = useState('Sector 6');

  if (user?.role !== 'super_admin') {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
        <ShieldCheck className="w-10 h-10 text-slate-400 mx-auto mb-3" />
        <h2 className="font-display text-lg font-bold text-slate-900">Administrator Access Required</h2>
        <p className="text-sm text-slate-500 mt-1">Sign in with the Super Admin role to manage users, municipalities, and system settings.</p>
      </div>
    );
  }

  const handleAddZone = () => {
    if (!zoneName.trim()) return;
    const id = `zone-${Date.now().toString().slice(-4)}`;
    void addZone({
      id,
      name: `${zoneSector} — ${zoneName.trim()}`,
      sector: zoneSector,
      pipelineId: `PL-JLG-${Math.floor(600 + Math.random() * 299)}`,
      status: 'normal',
      operatingState: 'dry',
      inletFlow: 0,
      outletFlow: 0,
      inletPressure: 0.04,
      outletPressure: 0.02,
      imbalance: 0,
      lossPercent: 0,
      leakSeverity: 'none',
      coords: [
        [21.006, 75.555],
        [21.005, 75.562],
      ],
      inletCoord: [21.006, 75.555],
      outletCoord: [21.005, 75.562],
      populationServed: 4200,
      pipeDiameterMm: 160,
      pipeLengthM: 920,
    });
    setZoneName('');
  };

  const resolvedLeaks = alerts.filter((a) => a.status === 'resolved').length;

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Administrator Management Console</h1>
          <p className="text-sm text-slate-500 mt-1">
            System-wide governance, user role management, DMA provisioning, and activity audit logs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {user.authMode === 'firebase' ? (
            <button
              onClick={() => void seedDemoDataToFirestore()}
              disabled={seeding}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-teal-600 rounded-lg hover:bg-teal-700 disabled:opacity-60 cursor-pointer"
            >
              <CloudUpload className="w-4 h-4" />
              {seeding ? 'Syncing...' : firestoreSynced ? 'Resync Demo Data to Cloud' : 'Seed Demo Data to Firestore'}
            </button>
          ) : (
            <span className="text-xs text-slate-500">Demo session (local persistence)</span>
          )}
          <button
            onClick={() => setActivePage('surge_engine')}
            className="px-3.5 py-2 text-xs font-medium border border-slate-200 bg-white rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            Engine Settings
          </button>
        </div>
      </section>

      {/* Admin Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Registered Users', value: directoryUsers.length },
          { label: 'Municipalities', value: 2 },
          { label: 'Monitoring Zones', value: zones.length },
          { label: 'Total IoT Sensors', value: sensors.length },
          { label: 'Active Technicians', value: technicians.length },
          { label: 'Total Alerts Logged', value: alerts.length },
          { label: 'Resolved Leaks', value: resolvedLeaks },
          { label: 'Verified Water Saved', value: `${(totalWaterSavedLiters / 1000).toFixed(1)} kL` },
        ].map((m) => (
          <div key={m.label} className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500">{m.label}</div>
            <div className="font-mono text-2xl font-bold text-slate-900 mt-1 tabular-nums">{m.value}</div>
          </div>
        ))}
      </section>

      {/* User & Role Management */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h2 className="font-display text-base font-bold text-slate-900">User &amp; Role Management</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                <th className="py-2.5 px-5">User</th>
                <th className="py-2.5 px-4">Municipality</th>
                <th className="py-2.5 px-4">Assigned Zone</th>
                <th className="py-2.5 px-5">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {directoryUsers.map((u) => (
                <tr key={u.uid}>
                  <td className="py-3 px-5">
                    <div className="font-semibold text-slate-900">{u.name}</div>
                    <div className="text-slate-500 font-mono">{u.email}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{u.municipality}</td>
                  <td className="py-3 px-4 text-slate-700">{u.assignedZone}</td>
                  <td className="py-3 px-5">
                    <select
                      value={u.role}
                      onChange={(e) => updateDirectoryUserRole(u.uid, e.target.value as UserRole)}
                      className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-md bg-white"
                    >
                      <option value="super_admin">Super Admin</option>
                      <option value="monitoring_operator">Monitoring Operator</option>
                      <option value="field_technician">Field Technician</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Quick Zone Provisioning + Activity Logs */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h2 className="font-display text-base font-bold text-slate-900">Provision New DMA Zone</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Sector Label</label>
              <input value={zoneSector} onChange={(e) => setZoneSector(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Area / Colony Name</label>
              <input value={zoneName} onChange={(e) => setZoneName(e.target.value)} placeholder="e.g. MIDC Phase II Feeder" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <button
              onClick={handleAddZone}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0b1628] rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Zone
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-display text-base font-bold text-slate-900 mb-3">System Activity Logs</h2>
          <div className="divide-y divide-slate-100 max-h-[260px] overflow-y-auto">
            {logs.map((log) => (
              <div key={log.id} className="py-2.5 text-xs flex items-start justify-between gap-3">
                <div>
                  <span className="font-semibold text-slate-900">{log.actor}</span>{' '}
                  <span className="text-slate-600">{log.action}</span>
                </div>
                <span className="font-mono text-[11px] text-slate-400 shrink-0 capitalize">{log.category}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
