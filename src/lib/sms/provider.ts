/**
 * LinguaPro - pluggable SMS provider for account recovery codes.
 *
 * Design goals:
 * - Provider-agnostic: the route code (send-sms-code) only calls
 *   `sendSmsCode` and never touches a concrete vendor SDK.
 * - "log" (default) provider: prints the code to the server log and returns
 *   success. No SMS is actually sent - zero cost, zero external dependency.
 *   The generated code is returned to the caller ONLY in this mode.
 * - Real providers are added as new `provider` values; each reads its API key
 *   from `process.env` and is only active when explicitly selected AND its env
 *   var is present.
 * - Provider selected via env var LPSMS_PROVIDER (default "log").
 */

export type SmsProviderName = "log" | "infobip" | "arazoo" | "twilio" | "vonage";

export type SmsSendResult = {
  ok: boolean;
  /**
   * Present ONLY for the "log" provider so developers can test the full flow
   * without spending on a real SMS. Real providers never return the code to
   * the client (security: the code must travel only through the SMS channel).
   */
  devCode?: string;
  provider: SmsProviderName;
  error?: string;
};

function readProvider(): SmsProviderName {
  const raw = (process.env.LPSMS_PROVIDER ?? "log").trim().toLowerCase();
  if (
    raw === "infobip" ||
    raw === "arazoo" ||
    raw === "twilio" ||
    raw === "vonage" ||
    raw === "log"
  ) {
    return raw;
  }
  return "log";
}

/** Validate + normalise an Iranian phone number to E.164 (+98...). */
export function normalizeIranianPhone(input: string): string | null {
  let d = input.replace(/\D/g, "");
  if (d.startsWith("0098")) d = "98" + d.slice(4);
  if (d.startsWith("98") && d.length === 11) {
    return `+${d}`;
  }
  if (d.length === 10 && d.startsWith("9")) {
    return `+98${d.slice(1)}`;
  }
  if (d.length === 10 && !d.startsWith("0")) {
    return `+98${d}`;
  }
  return null;
}

async function sendLog(code: string, phone: string): Promise<SmsSendResult> {
  console.info(
    `[LinguaPro SMS/log] code for ${phone} = ${code} (test mode, no real SMS sent)`
  );
  return { ok: true, provider: "log", devCode: code };
}

async function sendInfobip(code: string, phone: string): Promise<SmsSendResult> {
  const url = process.env.LPSMS_INFOBIP_URL;
  const user = process.env.LPSMS_INFOBIP_USER;
  const pass = process.env.LPSMS_INFOBIP_PASS;
  if (!url || !user || !pass) {
    return { ok: false, provider: "infobip", error: "درایور Infobip پیکربندی نشده است." };
  }
  try {
    const response = await fetch(`${url}/sms`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        texts: [{ service: "basic", recipients: [{ to: phone, messages: [{ content: `LinguaPro code: ${code}` }] }] }],
      }),
    });
    if (!response.ok) return { ok: false, provider: "infobip", error: `Infobip HTTP ${response.status}.` };
    return { ok: true, provider: "infobip" };
  } catch (err) {
    return { ok: false, provider: "infobip", error: err instanceof Error ? err.message : "Infobip request failed." };
  }
}

async function sendArazoo(code: string, phone: string): Promise<SmsSendResult> {
  const user = process.env.LPSMS_ARAZOO_USER;
  const pass = process.env.LPSMS_ARAZOO_PASS;
  if (!user || !pass) return { ok: false, provider: "arazoo", error: "درایور Arazoo پیکربندی نشده است." };
  try {
    const response = await fetch("https://api.arazoo.ir/v2/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: user, password: pass, receiver: phone.replace("+98", "0"), text: `LinguaPro code: ${code}` }),
    });
    if (!response.ok) return { ok: false, provider: "arazoo", error: `Arazoo HTTP ${response.status}.` };
    return { ok: true, provider: "arazoo" };
  } catch (err) {
    return { ok: false, provider: "arazoo", error: err instanceof Error ? err.message : "Arazoo request failed." };
  }
}

async function sendTwilio(code: string, phone: string): Promise<SmsSendResult> {
  const account = process.env.LPSMS_TWILIO_ACCOUNT;
  const token = process.env.LPSMS_TWILIO_TOKEN;
  const from = process.env.LPSMS_TWILIO_FROM;
  if (!account || !token || !from) return { ok: false, provider: "twilio", error: "درایور Twilio پیکربندی نشده است." };
  try {
    const auth = Buffer.from(`${account}:${token}`).toString("base64");
    const params = new URLSearchParams({ To: phone, From: from, Body: `LinguaPro code: ${code}` });
    const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${account}/Messages.json`, {
      method: "POST",
      headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: params,
    });
    if (!response.ok) return { ok: false, provider: "twilio", error: `Twilio HTTP ${response.status}.` };
    return { ok: true, provider: "twilio" };
  } catch (err) {
    return { ok: false, provider: "twilio", error: err instanceof Error ? err.message : "Twilio request failed." };
  }
}

async function sendVonage(code: string, phone: string): Promise<SmsSendResult> {
  const key = process.env.LPSMS_VONAGE_KEY;
  const secret = process.env.LPSMS_VONAGE_SECRET;
  if (!key || !secret) return { ok: false, provider: "vonage", error: "درایور Vonage پیکربندی نشده است." };
  try {
    const response = await fetch("https://rest.nexmo.com/sms/json", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ api_key: key, api_secret: secret, from: "LinguaPro", to: phone, text: `LinguaPro code: ${code}` }),
    });
    if (!response.ok) return { ok: false, provider: "vonage", error: `Vonage HTTP ${response.status}.` };
    return { ok: true, provider: "vonage" };
  } catch (err) {
    return { ok: false, provider: "vonage", error: err instanceof Error ? err.message : "Vonage request failed." };
  }
}

export async function sendSmsCode(code: string, phone: string): Promise<SmsSendResult> {
  switch (readProvider()) {
    case "infobip":
      return sendInfobip(code, phone);
    case "arazoo":
      return sendArazoo(code, phone);
    case "twilio":
      return sendTwilio(code, phone);
    case "vonage":
      return sendVonage(code, phone);
    case "log":
    default:
      return sendLog(code, phone);
  }
}