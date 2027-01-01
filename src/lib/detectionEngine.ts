import type { OperatingState, SeverityLevel, SystemSettings } from '../types';

export interface DetectionEvaluation {
  imbalance: number; // Q_in - Q_out (L/min)
  lossPercent: number; // ((Q_in - Q_out) / Q_in) * 100
  pressureDiff: number; // P_in - P_out (bar)
  anomalyScore: number; // 0.0 to 1.0 (simulated Isolation Forest score)
  classification: 'normal' | 'suspicious' | 'confirmed_leak' | 'masked_surge' | 'contamination_risk';
  severity: 'none' | SeverityLevel;
  shouldAlert: boolean;
  alertType?:
    | 'leak_detected'
    | 'abnormal_pressure_drop'
    | 'negative_pressure'
    | 'contamination_risk'
    | 'sensor_disconnected';
  explanation: string;
}

/**
 * Pure TypeScript simulated three-state surge-aware + Isolation Forest style
 * scoring layer. Clearly labeled in the UI as a simulated AI detection engine.
 */
export function evaluateSurgeAwareState(params: {
  qIn: number;
  qOut: number;
  pIn: number;
  pOut: number;
  state: OperatingState;
  durationSec: number;
  sensorOffline?: boolean;
  settings: SystemSettings;
}): DetectionEvaluation {
  const { qIn, qOut, pIn, pOut, state, durationSec, sensorOffline, settings } = params;
  const imbalance = Number((qIn - qOut).toFixed(2));
  const lossPercent = qIn > 0.5 ? Number((((qIn - qOut) / qIn) * 100).toFixed(1)) : 0;
  const pressureDiff = Number((pIn - pOut).toFixed(2));

  if (sensorOffline) {
    return {
      imbalance: 0,
      lossPercent: 0,
      pressureDiff: 0,
      anomalyScore: 0.82,
      classification: 'suspicious',
      severity: 'medium',
      shouldAlert: true,
      alertType: 'sensor_disconnected',
      explanation: 'Sensor heartbeat lost over LoRaWAN uplink. Mass-balance calculation paused until telemetry resumes.',
    };
  }

  // STATE 1: DRY MODE / IDLE — monitor vacuum / negative pressure for back-siphonage
  if (state === 'dry') {
    const minP = Math.min(pIn, pOut);
    if (minP <= settings.negativePressureBar) {
      const score = Number(Math.min(0.95, 0.65 + Math.abs(minP) * 1.4).toFixed(2));
      return {
        imbalance: 0,
        lossPercent: 0,
        pressureDiff,
        anomalyScore: score,
        classification: 'contamination_risk',
        severity: minP <= -0.12 ? 'critical' : 'high',
        shouldAlert: true,
        alertType: 'negative_pressure',
        explanation: `Pipeline pressure dropped to ${minP.toFixed(2)} bar (below ${settings.negativePressureBar} bar threshold) while depressurized in Dry Mode. Elevated risk of groundwater intrusion / back-siphonage.`,
      };
    }
    return {
      imbalance: 0,
      lossPercent: 0,
      pressureDiff,
      anomalyScore: 0.06,
      classification: 'normal',
      severity: 'none',
      shouldAlert: false,
      explanation: 'Dry Mode idle monitoring active. No negative pressure or back-siphonage risk detected; nodes in low-power sleep cycle.',
    };
  }

  // STATE 2: SURGE MASKING / PIPE FILLING — ignore startup transients!
  if (state === 'surge_masking') {
    const simulatedScore = Number(Math.min(0.32, 0.14 + Math.abs(lossPercent) * 0.002).toFixed(2));
    return {
      imbalance,
      lossPercent,
      pressureDiff,
      anomalyScore: simulatedScore,
      classification: 'masked_surge',
      severity: 'none',
      shouldAlert: false,
      explanation: `Startup filling surge detected (ΔP = ${pressureDiff.toFixed(2)} bar, transient imbalance = ${lossPercent.toFixed(1)}%). Suppressed inside the ${settings.surgeMaskMinutes}-minute masking window to prevent false leak alarms.`,
    };
  }

  // STATE 3: STEADY FLOW MONITORING — dual-point mass balance & pressure verification
  const overImbalance = lossPercent >= settings.imbalanceThresholdPct;
  const overPressureDrop = pressureDiff >= settings.pressureDropBar;

  if (lossPercent >= 22 || (overImbalance && pressureDiff >= settings.pressureDropBar * 1.3)) {
    const score = Number(Math.min(0.98, 0.78 + lossPercent * 0.005).toFixed(2));
    return {
      imbalance,
      lossPercent,
      pressureDiff,
      anomalyScore: score,
      classification: 'confirmed_leak',
      severity: 'critical',
      shouldAlert: true,
      alertType: 'leak_detected',
      explanation: `Persistent mass-balance loss of ${lossPercent.toFixed(1)}% (${imbalance.toFixed(1)} L/min) with ΔP = ${pressureDiff.toFixed(2)} bar during Steady Flow (${durationSec}s elapsed). Exceeds configured ${settings.imbalanceThresholdPct}% threshold.`,
    };
  }

  if (overImbalance) {
    const score = Number(Math.min(0.79, 0.56 + lossPercent * 0.01).toFixed(2));
    return {
      imbalance,
      lossPercent,
      pressureDiff,
      anomalyScore: score,
      classification: 'suspicious',
      severity: lossPercent >= 14 ? 'high' : 'medium',
      shouldAlert: true,
      alertType: overPressureDrop ? 'leak_detected' : 'abnormal_pressure_drop',
      explanation: `Sustained inlet-outlet imbalance of ${imbalance.toFixed(1)} L/min (${lossPercent.toFixed(1)}% > ${settings.imbalanceThresholdPct}% threshold) detected in Steady Flow monitoring. Requires field verification.`,
    };
  }

  if (overPressureDrop) {
    return {
      imbalance,
      lossPercent,
      pressureDiff,
      anomalyScore: 0.48,
      classification: 'suspicious',
      severity: 'low',
      shouldAlert: true,
      alertType: 'abnormal_pressure_drop',
      explanation: `Abnormal pressure drop of ${pressureDiff.toFixed(2)} bar recorded without large flow imbalance. Inspect valve throttling or localized demand surge.`,
    };
  }

  return {
    imbalance,
    lossPercent,
    pressureDiff,
    anomalyScore: Number(Math.max(0.08, 0.09 + lossPercent * 0.012).toFixed(2)),
    classification: 'normal',
    severity: 'none',
    shouldAlert: false,
    explanation: `Steady flow nominal: Q_in (${qIn.toFixed(1)} L/min) and Q_out (${qOut.toFixed(1)} L/min) match within ${lossPercent.toFixed(1)}% (< ${settings.imbalanceThresholdPct}% limit).`,
  };
}
