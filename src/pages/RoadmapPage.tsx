import { CheckCircle2, Clock, Rocket, Building2 } from 'lucide-react';

const PHASES = [
  {
    phase: 'PHASE 1',
    timeline: 'Current · Hackathon MVP',
    title: 'PVC Test Rig & Surge-Aware Prototype',
    icon: CheckCircle2,
    status: 'Completed Prototype',
    tone: 'border-teal-300 bg-teal-50/30',
    deliverables: [
      'Small-scale PVC pipeline bench rig with simulated leaks & valves',
      'Three-state surge masking firmware logic (Dry / Surge / Steady)',
      'Isolation Forest anomaly detection prototype & web GIS dashboard',
      'Interactive hackathon demo workbench',
    ],
  },
  {
    phase: 'PHASE 2',
    timeline: 'Months 1–3',
    title: 'Campus / Ward Pilot Deployment',
    icon: Clock,
    status: 'Planned',
    tone: 'border-slate-200 bg-white',
    deliverables: [
      'Deploy 10 clamp-on LoRaWAN nodes across an intermittent supply zone',
      'Calibrate startup surge window with real SSBT campus / ward schedules',
      'Field-validate MQTT ingestion, battery life, and false-alarm rate',
      'Collect labeled baseline data to train production Isolation Forest model',
    ],
  },
  {
    phase: 'PHASE 3',
    timeline: 'Months 4–6',
    title: 'Smart Valve Auto-Cutoff Integration',
    icon: Rocket,
    status: 'Planned',
    tone: 'border-slate-200 bg-white',
    deliverables: [
      'Integrate motorized solenoid/butterfly actuators on critical DMAs',
      'Enable semi-automated isolation of confirmed major pipeline bursts',
      'Add solar trickle-charging option for high-frequency metering pits',
      'Connect live WhatsApp Business & SMS gateway webhooks',
    ],
  },
  {
    phase: 'PHASE 4',
    timeline: 'Months 6–12',
    title: 'City-Wide Scale (AMRUT 2.0 & Smart Cities)',
    icon: Building2,
    status: 'Target Scale',
    tone: 'border-slate-200 bg-white',
    deliverables: [
      'Multi-municipality SaaS onboarding across urban local bodies',
      'Integration with Jal Jeevan Mission & AMRUT 2.0 water audit reporting',
      'Predictive pipe-replacement scoring from recurring leak history',
      'Dedicated mobile field app for municipal plumbing crews',
    ],
  },
];

export function RoadmapPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Implementation Roadmap</h1>
        <p className="text-sm text-slate-500 mt-1">Four-phase rollout from hackathon PVC rig to city-wide municipal deployment.</p>
      </div>

      <section className="grid md:grid-cols-2 gap-5">
        {PHASES.map((p) => {
          const Icon = p.icon;
          return (
            <div key={p.phase} className={`border ${p.tone} rounded-xl p-6 flex flex-col justify-between`}>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs font-semibold text-teal-700">{p.phase} · {p.timeline}</span>
                  <span className="text-[11px] font-medium text-slate-500">{p.status}</span>
                </div>
                <div className="flex items-center gap-2.5 mb-3">
                  <Icon className="w-5 h-5 text-[#0b1628] shrink-0" />
                  <h2 className="font-display text-lg font-bold text-slate-900">{p.title}</h2>
                </div>
                <ul className="space-y-2 text-sm text-slate-600">
                  {p.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-2">
                      <span className="text-teal-600 font-bold">•</span>
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
