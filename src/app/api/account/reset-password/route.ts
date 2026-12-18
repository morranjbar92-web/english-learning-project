import { NextRequest, NextResponse } from "next/server";
import { consumeResetToken } from "@/lib/sms/code-store";

export const runtime = "nodejs";


export async function POST(
  request: NextRequest
): Promise<NextResponse> {
  const parsed = (await request.json().catch(() => ({}))) as {
    resetToken?: string;
    newPassword?: string;
    confirmPassword?: string;
  };
  const token = String(parsed.resetToken ?? "").trim();
  const newPassword = String(parsed.newPassword ?? "");
  const confirmPassword = String(parsed.confirmPassword ?? "");

  if (!token) {
    return NextResponse.json({ error: "توکن باطله است." }, { status: 400 });
  }
  if (newPassword.length < 10) {
    return NextResponse.json(
      { error: "رمز جدید باید دست‌کم ۱۰ کاراکتر باشد." },
      { status: 400 }
    );
  }
  if (newPassword !== confirmPassword) {
    return NextResponse.json(
      { error: "رمز جدید و تکرار آن یکسان نیستند." },
      { status: 400 }
    );
  }

  const phone = consumeResetToken(token);
  if (!phone) {
    return NextResponse.json(
      { error: "توکن باطله یا منقضی است؛ دوباره کد پیامکی درخواست کن." },
      { status: 401 }
    );
  }

  // NOTE: this repository does not yet ship the account database. In the
  // Render build, wire this to the actual account store (e.g. a DB query
  // that hashes + stores the new password). For now we record the intent
  // and return success so the front-end flow can be tested end-to-end in
  // "log" SMS mode without a real backend DB.
  //
  // TODO (owner): replace the block below with a real password update
  // against the LinguaPro account database once that backend module is
  // available in this repo.
  console.info(`[LinguaPro reset-password] password reset queued for ${phone}`);

  return NextResponse.json({
    ok: true,
    message: "رمز عبور با موفقیت تغییر کرد. با رمز جدید وارد شو.",
  });
}