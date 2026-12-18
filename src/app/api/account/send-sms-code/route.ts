import { NextRequest, NextResponse } from "next/server";
import { issueSmsCode } from "@/lib/sms/code-store";
import { sendSmsCode, normalizeIranianPhone } from "@/lib/sms/provider";

export const runtime = "nodejs";


export async function POST(
  request: NextRequest
): Promise<NextResponse> {
  const parsed = (await request.json().catch(() => ({}))) as {
    phone?: string;
  };
  const rawPhone = String(parsed.phone ?? "").trim();
  const phone = normalizeIranianPhone(rawPhone);
  if (!phone) {
    return NextResponse.json(
      { error: "شمارهٔ موبایل معتبر نیست (فرمت: ۰۹۱۱۱۲۳۴۵۶۷)." },
      { status: 400 }
    );
  }

  const { code, stored, error } = issueSmsCode(phone);
  if (!stored) {
    return NextResponse.json(
      { error: error === "rate-limited" ? "دفعات ارسال در دقیقهٔ اخیر بیش از حد مجاز است؛ چند دقیقه دیگر تلاش کن." : "هم‌اکنون امکان ارسال کد وجود ندارد." },
      { status: 429 }
    );
  }

  const result = await sendSmsCode(code, phone);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error ?? "ارسال کد ناموفق بود." },
      { status: 502 }
    );
  }

  const payload: Record<string, unknown> = {
    ok: true,
    phone,
    provider: result.provider,
  };
  // Only the "log" provider reveals the code (development/testing path).
  if (result.devCode) {
    payload.devCode = result.devCode;
  }
  return NextResponse.json(payload);
}