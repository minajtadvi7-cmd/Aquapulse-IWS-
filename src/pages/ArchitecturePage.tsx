import { ArrowDown, ArrowRight, Radio, Cpu, Cloud, LayoutDashboard } from 'lucide-react';

const HARDWARE_IMG = '/src/assets/images/hardware_sensor_node_1798786413687.jpg';

const LAYERS = [
  {
    num: 'LAYER 1',
    title: 'Field Sensing',
    icon: Radio,
    tone: 'border-cyan-200 bg-cyan-50/40',
    items: [
      'YF-S201 inline / clamp-on flow meters at DMA inlets & outlets',
      '0–1.2 MPa industrial pressure transducers',
      'Dual-point District Metering Area (DMA) sensing pair',
      'Non-invasive clamp-on retrofit mounting without cutting mains',
    ],
  },
  {
    num: 'LAYER 2',
    title: 'Edge Intelligence',
    icon: Cpu,
    tone: 'border-teal-200 bg-teal-50/40',
    items: [
      'ESP32 microcontroller with low-power Dry Mode sleep cycles',
      'On-device three-state surge-aware state machine',
      'Transient startup surge & air-purge filtering',
      'Long-range LoRaWAN telemetry uplink to municipal gateway',
    ],
  },
  {
    num: 'LAYER 3',
    title: 'Cloud & AI Engine',
    icon: Cloud,
    tone: 'border-slate-200 bg-white',
    items: [
      'MQTT broker ingesting time-stamped flow and pressure packets',
      'Firebase Realtime / Firestore persistence for telemetry & tickets',
      'Python Isolation Forest anomaly detection architecture',
      'Continuous water mass-balance calculation (Q_in − Q_out)',
    ],
  },
  {
    num: 'LAYER 4',
    title: 'Municipal Action',
    icon: LayoutDashboard,
    tone: 'border-emerald-200 bg-emerald-50/40',
    items: [
      'Web GIS dashboard with color-coded DMA pipeline segments',
      'Pinpoint leak zone visualization & back-siphonage warnings',
      'Field technician dispatch & repair tracking workflows',
      'WhatsApp / SMS alert integration hooks (previewed in MVP)',
    ],
  },
];

export function ArchitecturePage() {
  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">System Architecture</h1>
          <p className="text-sm text-slate-500 mt-1">
            Four-layer IoT-to-action pipeline built by Team STORMBREAKER · SSBT&apos;s College of Engineering and Technology, Jalgaon.
          </p>
        </div>
      </section>

      {/* Visual Hardware Showcase */}
      <section className="grid lg:grid-cols-12 gap-6 items-stretch bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="lg:col-span-5 bg-slate-100">
          <img
            src={HARDWARE_IMG}
            alt="Clamp-on IoT water pipeline monitoring node with ESP32 enclosure and pressure transducer"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover min-h-[240px]"
          />
        </div>
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
          <div className="text-xs font-semibold text-teal-700 mb-1.5">Proposed Edge Node Hardware</div>
          <h2 className="font-display text-xl font-bold text-slate-900">Clamp-On Dual-Point Sensing Unit</h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Each monitoring node houses an ESP32 controller, LoRaWAN radio transceiver, 3.6V Li-SOCl2 battery pack, and dual interfaces for flow and 0–1.2 MPa pressure sensing. The weatherproof IP65-style enclosure mounts directly onto existing municipal PVC or ductile-iron lines without disrupting service.
          </p>
          <div className="mt-5 grid grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs">
            <div><span className="text-slate-400">Controller</span><div className="font-mono font-semibold text-slate-900 mt-0.5">ESP32 / LoRa</div></div>
            <div><span className="text-slate-400">Pressure Range</span><div className="font-mono font-semibold text-slate-900 mt-0.5">0–1.2 MPa</div></div>
            <div><span className="text-slate-400">Flow Sensor</span><div className="font-mono font-semibold text-slate-900 mt-0.5">YF-S201 / Clamp</div></div>
          </div>
        </div>
      </section>

      {/* Four-Layer Connected Diagram */}
      <section className="space-y-3">
        {LAYERS.map((layer, idx) => {
          const Icon = layer.icon;
          return (
            <div key={layer.num}>
              <div className={`border ${layer.tone} rounded-xl p-5 sm:p-6`}>
                <div className="grid md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-4 flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-lg bg-[#0b1628] text-teal-300 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-mono text-[11px] font-semibold text-slate-500">{layer.num}</div>
                      <h3 className="font-display text-lg font-bold text-slate-900">{layer.title}</h3>
                    </div>
                  </div>
                  <div className="md:col-span-8 grid sm:grid-cols-2 gap-2.5 text-xs text-slate-700">
                    {layer.items.map((item) => (
                      <div key={item} className="flex items-start gap-2">
                        <ArrowRight className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              {idx < LAYERS.length - 1 && (
                <div className="flex justify-center py-1 text-slate-400">
                  <ArrowDown className="w-5 h-5" />
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
