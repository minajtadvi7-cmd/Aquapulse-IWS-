import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Wrench, AlertTriangle, Layers } from 'lucide-react';
import { useAquaPulse } from '../context/AquaPulseContext';
import { JALGAON_CENTER } from '../data/seedData';
import { ZoneStatusText, SeverityText, OperatingStateLabel } from '../components/StatusText';

export function GisMapPage() {
  const { zones, technicians, alerts, selectedZoneId, setSelectedZoneId, assignTechnicianToAlert, setActivePage } = useAquaPulse();
  const mapEl = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [statusFilter, setStatusFilter] = useState<'all' | 'critical' | 'warning' | 'active_supply' | 'normal'>('all');
  const [showTechs, setShowTechs] = useState(true);
  const [showSensors, setShowSensors] = useState(true);
  const [chosenTechId, setChosenTechId] = useState(technicians[0]?.id || 'TECH-01');

  const selectedZone = zones.find((z) => z.id === selectedZoneId) || zones[0];
  const zoneAlert = alerts.find((a) => a.zoneId === selectedZone?.id && a.status !== 'resolved');

  useEffect(() => {
    if (!mapEl.current || mapRef.current) return;
    const map = L.map(mapEl.current, {
      center: JALGAON_CENTER,
      zoom: 14,
      zoomControl: true,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);
    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = layerGroupRef.current;
    const map = mapRef.current;
    if (!group || !map) return;
    group.clearLayers();

    const lineColor = (status: string) => {
      if (status === 'critical') return '#dc2626';
      if (status === 'warning') return '#d97706';
      if (status === 'active_supply') return '#0284c7';
      return '#16a34a';
    };

    zones
      .filter((z) => statusFilter === 'all' || z.status === statusFilter)
      .forEach((z) => {
        const isSelected = z.id === selectedZoneId;
        const poly = L.polyline(z.coords, {
          color: lineColor(z.status),
          weight: isSelected ? 8 : 5.5,
          opacity: isSelected ? 1 : 0.85,
        }).addTo(group);

        poly.bindTooltip(`${z.sector} (${z.pipelineId}) · Loss ${z.lossPercent.toFixed(1)}%`, { sticky: true });
        poly.on('click', () => setSelectedZoneId(z.id));

        if (showSensors) {
          L.circleMarker(z.inletCoord, {
            radius: 6,
            color: '#0f172a',
            weight: 1.5,
            fillColor: '#14b8a6',
            fillOpacity: 1,
          })
            .bindPopup(`<strong>${z.sector} Inlet Sensor</strong><br/>Q_in: ${z.inletFlow.toFixed(1)} L/min<br/>P_in: ${z.inletPressure.toFixed(2)} bar`)
            .addTo(group);

          L.circleMarker(z.outletCoord, {
            radius: 6,
            color: '#0f172a',
            weight: 1.5,
            fillColor: '#38bdf8',
            fillOpacity: 1,
          })
            .bindPopup(`<strong>${z.sector} Outlet Sensor</strong><br/>Q_out: ${z.outletFlow.toFixed(1)} L/min<br/>P_out: ${z.outletPressure.toFixed(2)} bar`)
            .addTo(group);
        }

        if (z.leakCoord && (z.status === 'critical' || z.status === 'warning')) {
          L.circleMarker(z.leakCoord, {
            radius: z.status === 'critical' ? 11 : 8,
            color: '#ffffff',
            weight: 2,
            fillColor: z.status === 'critical' ? '#dc2626' : '#d97706',
            fillOpacity: 0.95,
          })
            .bindPopup(`<strong>Detected ${z.status === 'critical' ? 'Leak' : 'Anomaly'}</strong><br/>${z.name}<br/>Loss: ${z.lossPercent.toFixed(1)}% (${z.imbalance.toFixed(1)} L/min)`)
            .on('click', () => setSelectedZoneId(z.id))
            .addTo(group);
        }
      });

    if (showTechs) {
      technicians.forEach((t) => {
        const icon = L.divIcon({
          className: '',
          html: `<div style="width:26px;height:26px;border-radius:9999px;background:#0b1628;border:2px solid #2dd4bf;color:#fff;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;box-shadow:0 2px 6px rgba(0,0,0,0.35)">${t.name
            .split(' ')
            .map((p) => p[0])
            .join('')}</div>`,
          iconSize: [26, 26],
          iconAnchor: [13, 13],
        });
        L.marker(t.coord, { icon })
          .bindPopup(`<strong>${t.name} (${t.id})</strong><br/>${t.availability.replace('_', ' ')} · ${t.assignedZone}<br/>${t.currentTask}`)
          .addTo(group);
      });
    }
  }, [zones, technicians, statusFilter, showTechs, showSensors, selectedZoneId, setSelectedZoneId]);

  const handleFocusZone = (id: string) => {
    setSelectedZoneId(id);
    const z = zones.find((item) => item.id === id);
    if (z && mapRef.current) {
      const target = z.leakCoord || z.coords[Math.floor(z.coords.length / 2)];
      mapRef.current.flyTo(target, 15, { duration: 0.7 });
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Filter Controls */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {[
            { id: 'all', label: 'All DMAs' },
            { id: 'critical', label: 'Red · Leak' },
            { id: 'warning', label: 'Yellow · Suspicious' },
            { id: 'active_supply', label: 'Blue · Supply Active' },
            { id: 'normal', label: 'Green · Healthy' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id as typeof statusFilter)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === f.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-700">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={showSensors} onChange={(e) => setShowSensors(e.target.checked)} className="accent-teal-600" />
            <span>Sensors</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={showTechs} onChange={(e) => setShowTechs(e.target.checked)} className="accent-teal-600" />
            <span>Technicians</span>
          </label>
        </div>
      </section>

      {/* Map + Inspector Split */}
      <section className="grid lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <div ref={mapEl} className="w-full h-[500px] lg:h-[560px]" />
          <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center gap-4 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1.5"><Layers className="w-3.5 h-3.5 text-slate-500" /> Jalgaon Municipal Water Grid (OpenStreetMap)</span>
            <span className="text-emerald-700 font-medium">Green: Healthy</span>
            <span className="text-cyan-700 font-medium">Blue: Supply Active</span>
            <span className="text-amber-700 font-medium">Yellow: Suspicious</span>
            <span className="text-red-700 font-medium">Red: Detected Leak</span>
          </div>
        </div>

        {/* Zone Inspector Drawer */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-mono text-xs text-slate-500">{selectedZone.pipelineId}</span>
                <ZoneStatusText status={selectedZone.status} />
              </div>
              <h2 className="font-display text-lg font-bold text-slate-900">{selectedZone.name}</h2>
              <div className="text-xs text-slate-500 mt-0.5">
                {OperatingStateLabel(selectedZone.operatingState)} · {selectedZone.pipeLengthM} m · {selectedZone.pipeDiameterMm} mm PVC
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 text-xs">
                <div>
                  <div className="text-slate-400">Inlet Flow (Q_in)</div>
                  <div className="font-mono text-base font-bold text-slate-900 tabular-nums">{selectedZone.inletFlow.toFixed(1)} L/m</div>
                </div>
                <div>
                  <div className="text-slate-400">Outlet Flow (Q_out)</div>
                  <div className="font-mono text-base font-bold text-slate-900 tabular-nums">{selectedZone.outletFlow.toFixed(1)} L/m</div>
                </div>
                <div>
                  <div className="text-slate-400">Flow Imbalance</div>
                  <div className={`font-mono text-base font-bold tabular-nums ${selectedZone.lossPercent > 8 ? 'text-red-700' : 'text-emerald-700'}`}>
                    {selectedZone.imbalance.toFixed(1)} L/m ({selectedZone.lossPercent.toFixed(1)}%)
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Pressure (In / Out)</div>
                  <div className={`font-mono text-base font-bold tabular-nums ${selectedZone.outletPressure < 0 ? 'text-red-700' : 'text-slate-900'}`}>
                    {selectedZone.inletPressure.toFixed(2)} / {selectedZone.outletPressure.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Leak Severity</div>
                  <div className="mt-1"><SeverityText severity={selectedZone.leakSeverity} /></div>
                </div>
                <div>
                  <div className="text-slate-400">Detection Time</div>
                  <div className="font-mono font-semibold text-slate-800 mt-1">{selectedZone.lastDetectionTime || 'Nominal'}</div>
                </div>
              </div>

              {zoneAlert && (
                <div className="mt-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900">
                  <div className="flex items-center gap-1.5 font-semibold mb-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                    Active Alert: {zoneAlert.id}
                  </div>
                  <p className="text-red-800 leading-relaxed">{zoneAlert.summary}</p>

                  {zoneAlert.status !== 'assigned' ? (
                    <div className="mt-3 flex gap-2">
                      <select
                        value={chosenTechId}
                        onChange={(e) => setChosenTechId(e.target.value)}
                        className="flex-1 text-xs border border-red-200 bg-white rounded-md px-2 py-1.5"
                      >
                        {technicians.map((t) => (
                          <option key={t.id} value={t.id}>{t.name} ({t.availability})</option>
                        ))}
                      </select>
                      <button
                        onClick={() => void assignTechnicianToAlert(zoneAlert.id, chosenTechId)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#0b1628] text-white rounded-md font-semibold cursor-pointer"
                      >
                        <Wrench className="w-3 h-3" /> Dispatch
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2 text-[11px] font-semibold text-cyan-800">
                      Assigned to {zoneAlert.assignedTechName}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100">
              <div className="text-[11px] font-semibold text-slate-500 mb-2">Jump to Zone</div>
              <div className="space-y-1.5">
                {zones.map((z) => (
                  <button
                    key={z.id}
                    onClick={() => handleFocusZone(z.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                      z.id === selectedZone.id ? 'bg-[#0b1628] text-white' : 'hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    <span className="truncate font-medium">{z.sector}</span>
                    <span className="font-mono tabular-nums">{z.lossPercent.toFixed(1)}%</span>
                  </button>
                ))}
              </div>
              <button
                onClick={() => setActivePage('alerts')}
                className="mt-3 w-full py-2 text-xs font-medium text-teal-700 hover:bg-teal-50 rounded-lg transition-colors cursor-pointer"
              >
                Open Full Alert Center
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
