import { NextRequest, NextResponse } from "next/server";
import { verifySmsCode, issueResetToken } from "@/lib/sms/code-store";
import { normalizeIranianPhone } from "@/lib/sms/provider";

export const runtime = "nodejs";


export async function POST(
  request: NextRequest
): Promise<NextResponse> {
  const parsed = (await request.json().catch(() => ({}))) as {
    phone?: string;
    code?: string;
  };
  const rawPhone = String(parsed.phone ?? "").trim();
  const phone = normalizeIranianPhone(rawPhone);
  if (!phone) {
    return NextResponse.json({ error: "شمارهٔ موبایل معتبر نیست." }, { status: 400 });
  }

  const code = String(parsed.code ?? "").trim();
  if (!/^\d{6}$/.test(code)) {
    return NextResponse.json(
      { error: "کد باید ۶ رقم باشد." },
      { status: 400 }
    );
  }

  const result = verifySmsCode(phone, code);
  if (!result.ok) {
    const msg =
      result.reason === "expired"
        ? "کد منقضی شده است؛ دوباره درخواست کده."
        : result.reason === "locked"
          ? "تعداد تلاش‌ها زیاد شده است؛ چند دقیقه دیگر امتحان کن."
          : "کد اشتباه است یا این شماره کدی ندارد.";
    return NextResponse.json({ error: msg }, { status: 401 });
  }

  const resetToken = issueResetToken(phone);
  return NextResponse.json({
    ok: true,
    resetToken,
    phone,
    message: "کد تأیید شد. حالا می‌توانی رمز عبور جدیدی انتخاب کنی.",
  });
}