import { CheckCircle2, AlertTriangle, XCircle, Droplets, WifiOff, Clock } from 'lucide-react';
import type { AlertStatus, OperatingState, SeverityLevel, ZoneStatus } from '../types';

export function StatusIndicator({
  tone,
  label,
}: {
  tone: 'green' | 'amber' | 'red' | 'cyan' | 'slate';
  label: string;
}) {
  const map = {
    green: { color: 'text-emerald-700', Icon: CheckCircle2 },
    amber: { color: 'text-amber-700', Icon: AlertTriangle },
    red: { color: 'text-red-700', Icon: XCircle },
    cyan: { color: 'text-cyan-700', Icon: Droplets },
    slate: { color: 'text-slate-600', Icon: WifiOff },
  };
  const { color, Icon } = map[tone];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${color}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
}

export function ZoneStatusText({ status }: { status: ZoneStatus }) {
  if (status === 'critical') return <StatusIndicator tone="red" label="Critical Leak" />;
  if (status === 'warning') return <StatusIndicator tone="amber" label="Warning" />;
  if (status === 'active_supply') return <StatusIndicator tone="cyan" label="Supply Active" />;
  return <StatusIndicator tone="green" label="Normal" />;
}

export function SeverityText({ severity }: { severity: SeverityLevel | 'none' }) {
  if (severity === 'critical') return <span className="text-xs font-semibold text-red-700">Critical</span>;
  if (severity === 'high') return <span className="text-xs font-semibold text-orange-700">High</span>;
  if (severity === 'medium') return <span className="text-xs font-semibold text-amber-700">Medium</span>;
  if (severity === 'low') return <span className="text-xs font-semibold text-cyan-700">Low</span>;
  return <span className="text-xs font-medium text-emerald-700">None</span>;
}

export function AlertStatusText({ status }: { status: AlertStatus }) {
  const styles: Record<AlertStatus, { cls: string; label: string }> = {
    pending: { cls: 'text-red-700', label: 'Pending' },
    acknowledged: { cls: 'text-amber-700', label: 'Acknowledged' },
    assigned: { cls: 'text-cyan-700', label: 'Assigned' },
    resolved: { cls: 'text-emerald-700', label: 'Resolved' },
  };
  const item = styles[status];
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap ${item.cls}`}>
      {status === 'pending' && <Clock className="w-3.5 h-3.5" />}
      {status === 'acknowledged' && <AlertTriangle className="w-3.5 h-3.5" />}
      {status === 'assigned' && <Droplets className="w-3.5 h-3.5" />}
      {status === 'resolved' && <CheckCircle2 className="w-3.5 h-3.5" />}
      <span>{item.label}</span>
    </span>
  );
}

export function OperatingStateLabel(state: OperatingState) {
  if (state === 'dry') return 'Dry Mode / Idle';
  if (state === 'surge_masking') return 'Surge Masking / Filling';
  return 'Steady Flow Monitoring';
}

export function alertTypeLabel(type: string): string {
  const map: Record<string, string> = {
    leak_detected: 'Leak Detected',
    abnormal_pressure_drop: 'Abnormal Pressure Drop',
    negative_pressure: 'Negative Pressure Warning',
    contamination_risk: 'Contamination / Back-Siphonage Risk',
    sensor_disconnected: 'Sensor Disconnected',
    low_battery: 'Low Battery',
    comm_failure: 'Communication Failure',
  };
  return map[type] || type;
}

export function sensorTypeLabel(type: string): string {
  const map: Record<string, string> = {
    inlet_flow: 'Inlet Flow',
    outlet_flow: 'Outlet Flow',
    inlet_pressure: 'Inlet Pressure',
    outlet_pressure: 'Outlet Pressure',
  };
  return map[type] || type;
}

export function roleLabel(role: string): string {
  if (role === 'super_admin') return 'Super Admin / Municipal Authority';
  if (role === 'field_technician') return 'Field Technician';
  return 'Monitoring Operator';
}
