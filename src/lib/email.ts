export interface SendEmailParams {
  to: string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  idempotencyKey?: string;
}

export interface SendEmailResult {
  ok: boolean;
  configured: boolean;
  id?: string;
  error?: string;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildAnnouncementEmailHtml({
  title,
  courseTitle,
  message,
}: {
  title: string;
  courseTitle?: string;
  message: string;
}): string {
  const safeTitle = escapeHtml(title);
  const safeCourse = courseTitle ? escapeHtml(courseTitle) : "Tất cả khóa học";
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br/>");

  return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; background: #ffffff;">
      <div style="background: linear-gradient(90deg, #19BFCE 0%, #6D5DF6 100%); padding: 20px 24px; color: #ffffff;">
        <h1 style="margin: 0; font-size: 20px;">AI Study Hub — Thông báo mới</h1>
        <p style="margin: 6px 0 0; font-size: 13px; opacity: 0.9;">Khóa học: ${safeCourse}</p>
      </div>
      <div style="padding: 24px; color: #212B36; line-height: 1.6;">
        <h2 style="margin: 0 0 12px; font-size: 18px;">${safeTitle}</h2>
        <div style="font-size: 15px; color: #454F5B;">${safeMessage}</div>
      </div>
      <div style="padding: 14px 24px; background: #F4F6F8; font-size: 12px; color: #637381;">
        Email tự động từ nền tảng học tập AI Study Hub.
      </div>
    </div>
  `.trim();
}

export function buildPaymentApprovedEmailHtml({
  orderId,
  amount,
  courseTitles,
  message,
}: {
  orderId: string;
  amount?: number;
  courseTitles?: string[];
  message?: string;
}): string {
  const shortOrder = escapeHtml(orderId.slice(0, 8).toUpperCase());
  const amountText =
    typeof amount === "number" && Number.isFinite(amount)
      ? `${amount.toLocaleString("vi-VN")}đ`
      : "Đã xác nhận";
  const coursesHtml =
    courseTitles && courseTitles.length > 0
      ? `<ul style="padding-left: 20px; margin: 8px 0;">${courseTitles
          .map((t) => `<li>${escapeHtml(t)}</li>`)
          .join("")}</ul>`
      : "<p style=\"margin: 8px 0;\">Các khóa học trong đơn hàng của bạn đã được mở khóa.</p>";
  const customNote = message
    ? `<p style="margin-top: 12px; color: #454F5B;">${escapeHtml(message).replace(/\n/g, "<br/>")}</p>`
    : "";

  return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; background: #ffffff;">
      <div style="background: linear-gradient(90deg, #19BFCE 0%, #6D5DF6 100%); padding: 20px 24px; color: #ffffff;">
        <h1 style="margin: 0; font-size: 20px;">Thanh toán thành công!</h1>
        <p style="margin: 6px 0 0; font-size: 13px; opacity: 0.9;">Đơn hàng #${shortOrder}</p>
      </div>
      <div style="padding: 24px; color: #212B36; line-height: 1.6;">
        <p style="margin: 0 0 12px;">Đơn hàng của bạn đã được phê duyệt tự động với số tiền <strong>${escapeHtml(amountText)}</strong>.</p>
        <div style="background: #F4F6F8; padding: 14px 16px; border-radius: 8px;">
          <strong>Khóa học đã kích hoạt:</strong>
          ${coursesHtml}
        </div>
        ${customNote}
      </div>
      <div style="padding: 14px 24px; background: #F4F6F8; font-size: 12px; color: #637381;">
        Chúc bạn học tập hiệu quả cùng AI Study Hub.
      </div>
    </div>
  `.trim();
}

export async function sendEmailViaResend(
  params: SendEmailParams,
): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return {
      ok: false,
      configured: false,
      error: "RESEND_API_KEY chưa được cấu hình trên server.",
    };
  }

  const from =
    process.env.EMAIL_FROM?.trim() || "AI Study Hub <onboarding@resend.dev>";
  const replyTo = params.replyTo || "contact@ai-hub.ap.vn";

  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };
  if (params.idempotencyKey) {
    headers["Idempotency-Key"] = params.idempotencyKey;
  }

  const delays = [500, 1500];
  let lastError = "Không thể gửi email qua Resend.";

  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers,
        body: JSON.stringify({
          from,
          to: params.to,
          subject: params.subject,
          html: params.html,
          text: params.text,
          reply_to: replyTo,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        id?: string;
        message?: string;
        error?: { message?: string };
      };

      if (response.ok) {
        return { ok: true, configured: true, id: payload.id };
      }

      lastError =
        payload?.message ||
        payload?.error?.message ||
        `Resend API error (${response.status})`;

      const retryable = response.status === 429 || response.status >= 500;
      if (!retryable || attempt === delays.length) {
        return { ok: false, configured: true, error: lastError };
      }

      const retryAfterSec = Number(response.headers.get("retry-after") || "0");
      const waitMs =
        retryAfterSec > 0
          ? Math.min(retryAfterSec * 1000, 5000)
          : delays[attempt];
      await new Promise((r) => setTimeout(r, waitMs));
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Network error";
      if (attempt === delays.length) {
        return { ok: false, configured: true, error: lastError };
      }
      await new Promise((r) => setTimeout(r, delays[attempt]));
    }
  }

  return { ok: false, configured: true, error: lastError };
}
