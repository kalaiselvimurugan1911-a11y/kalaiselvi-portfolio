/** Same branching as carebot-triage/decision_engine.py. Not a trained model. */

export function chooseFinalAction(riskLabel: string, trendSeverity: string, symptomConfidence: number | null) {
  const risk = riskLabel.toLowerCase();
  if (risk.includes("high") || trendSeverity === "emergency") return "emergency escalation";
  if (trendSeverity === "warning") return "caregiver alert + intensified monitoring";
  if (symptomConfidence !== null && symptomConfidence >= 0.7) return "doctor consult recommended";
  return "normal monitoring";
}

export function buildGuidance(action: string, alerts: string[]) {
  if (action === "emergency escalation") {
    return "Emergency workflow triggered. Notify caregiver and call emergency services.";
  }
  if (action === "caregiver alert + intensified monitoring") {
    return "Patient is unstable. Send caregiver alert and repeat vitals every 2 minutes.";
  }
  if (action === "doctor consult recommended") {
    return "Symptoms indicate moderate concern. Book doctor consult and monitor trends.";
  }
  if (alerts.length) return "No immediate emergency. Continue observation and repeat check after rest.";
  return "Patient appears stable. Continue routine monitoring.";
}
