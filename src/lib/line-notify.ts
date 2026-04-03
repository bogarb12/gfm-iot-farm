/**
 * LINE Notify integration for alert notifications
 */

const LINE_NOTIFY_API = "https://notify-api.line.me/api/notify";

export async function sendLineNotify(
  token: string,
  message: string
): Promise<boolean> {
  try {
    const res = await fetch(LINE_NOTIFY_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Bearer ${token}`,
      },
      body: new URLSearchParams({ message }),
    });
    return res.ok;
  } catch {
    console.error("LINE Notify failed");
    return false;
  }
}

export function formatAlertMessage(
  nodeName: string,
  metricType: string,
  value: number,
  severity: string
): string {
  const severityEmoji = severity === "critical" ? "🔴" : "🟡";
  const metricLabels: Record<string, string> = {
    thi: "THI",
    temperature: "อุณหภูมิ",
    humidity: "ความชื้น",
    power_watts: "กำลังไฟ",
    lux: "แสง",
  };
  const label = metricLabels[metricType] || metricType;
  return `\n${severityEmoji} GFM IoT Farm Alert\n${nodeName}: ${label} = ${value}\nระดับ: ${severity === "critical" ? "วิกฤต" : "ระวัง"}`;
}
