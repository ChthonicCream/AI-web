import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  buildAnnouncementEmailHtml,
  buildPaymentApprovedEmailHtml,
  escapeHtml,
  sendEmailViaResend,
} from "@/lib/email";

const emailPayloadSchema = z.object({
  type: z.enum(["announcement", "payment_approved", "custom"]).default("custom"),
  recipients: z
    .array(z.string().trim().email("Email người nhận không hợp lệ"))
    .min(1, "Cần ít nhất 1 email người nhận")
    .max(50, "Tối đa 50 người nhận mỗi lần gửi"),
  subject: z.string().trim().min(1, "Thiếu tiêu đề email").max(200),
  message: z.string().trim().min(1, "Thiếu nội dung email").max(10000),
  courseTitle: z.string().trim().optional(),
  orderId: z.string().trim().optional(),
  amount: z.number().optional(),
  courseTitles: z.array(z.string().trim()).optional(),
});

export async function POST(req: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload JSON không hợp lệ." },
      { status: 400 },
    );
  }

  const parsed = emailPayloadSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Dữ liệu gửi email không hợp lệ.",
        details: z.flattenError(parsed.error),
      },
      { status: 400 },
    );
  }

  const data = parsed.data;
  let html: string;
  if (data.type === "announcement") {
    html = buildAnnouncementEmailHtml({
      title: data.subject,
      courseTitle: data.courseTitle,
      message: data.message,
    });
  } else if (data.type === "payment_approved") {
    html = buildPaymentApprovedEmailHtml({
      orderId: data.orderId || "ORDER",
      amount: data.amount,
      courseTitles: data.courseTitles,
      message: data.message,
    });
  } else {
    html = `<div style="font-family: Arial, sans-serif; line-height: 1.6;">${escapeHtml(data.message).replace(/\n/g, "<br/>")}</div>`;
  }

  const result = await sendEmailViaResend({
    to: data.recipients,
    subject: data.subject,
    html,
    text: data.message,
  });

  if (!result.configured) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        error: result.error,
      },
      { status: 503 },
    );
  }

  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        configured: true,
        error: result.error || "Không thể gửi email qua Resend.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({
    ok: true,
    configured: true,
    id: result.id,
    sentCount: data.recipients.length,
    timestamp: new Date().toISOString(),
  });
}
