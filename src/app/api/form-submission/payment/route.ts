import { NextRequest, NextResponse } from "next/server";
import { updatePaymentStatus, type PaymentStatus } from "@/lib/form-submission-store";
import { sendPaymentDecisionEmail } from "@/lib/mailer";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id, decision } = await req.json();

    if (!id || !["approved", "declined"].includes(decision)) {
      return NextResponse.json(
        { success: false, message: "Invalid payload. decision must be 'approved' or 'declined'." },
        { status: 400 }
      );
    }

    const updated = await updatePaymentStatus(id, decision as PaymentStatus);
    if (!updated) {
      return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });
    }

    sendPaymentDecisionEmail(decision as "approved" | "declined", updated.data).catch((err) =>
      console.error("[mailer] failed to send payment decision email:", err)
    );

    return NextResponse.json({ success: true, data: updated });
  } catch {
    return NextResponse.json({ success: false, message: "Invalid request" }, { status: 400 });
  }
}
