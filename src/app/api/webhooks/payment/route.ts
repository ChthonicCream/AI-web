import { NextRequest, NextResponse } from "next/server";
import {
  buildPaymentApprovedEmailHtml,
  sendEmailViaResend,
} from "@/lib/email";
import {
  parsePaymentWebhookPayload,
  verifyWebhookSecret,
} from "@/lib/payment-webhook";

function getNestBaseUrl(): string | null {
  const url =
    process.env.NEST_API_BASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim();
  return url ? url.replace(/\/+$/, "") : null;
}

function buildBackendHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const adminToken = process.env.NEST_ADMIN_TOKEN?.trim();
  if (adminToken) {
    headers.Authorization = `Bearer ${adminToken}`;
  }
  return headers;
}

async function resolveOrderByReference(
  baseUrl: string,
  orderReference: string,
  headers: Record<string, string>,
): Promise<any | null> {
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      orderReference,
    );

  if (isUuid) {
    const res = await fetch(`${baseUrl}/orders/${orderReference}`, {
      headers,
      cache: "no-store",
    });
    if (res.ok) {
      return await res.json();
    }
  }

  const cmsRes = await fetch(`${baseUrl}/cms/orders`, {
    headers,
    cache: "no-store",
  });
  if (!cmsRes.ok) return null;

  const orders = (await cmsRes.json()) as any[];
  if (!Array.isArray(orders)) return null;

  const normalizedRef = orderReference.replace(/-/g, "").toUpperCase();
  return (
    orders.find((order) =>
      String(order?.id || "")
        .replace(/-/g, "")
        .toUpperCase()
        .startsWith(normalizedRef),
    ) || null
  );
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    endpoint: "/api/webhooks/payment",
    providers: ["sepay", "casso", "payos"],
    configured: Boolean(process.env.PAYMENT_WEBHOOK_SECRET?.trim()),
    emailConfigured: Boolean(process.env.RESEND_API_KEY?.trim()),
  });
}

export async function POST(req: NextRequest) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      {
        ok: false,
        error: "PAYMENT_WEBHOOK_SECRET chưa được cấu hình trên server.",
      },
      { status: 503 },
    );
  }

  const rawBody = await req.text();
  if (!verifyWebhookSecret(rawBody, req.headers, secret)) {
    return NextResponse.json(
      { ok: false, error: "Webhook signature/secret không hợp lệ." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload webhook JSON không hợp lệ." },
      { status: 400 },
    );
  }

  const parsedTx = parsePaymentWebhookPayload(body, req.headers);
  if (!parsedTx) {
    return NextResponse.json(
      { ok: true, ignored: true, reason: "Không phải giao dịch tiền vào hợp lệ." },
      { status: 200 },
    );
  }

  if (!parsedTx.orderReference) {
    return NextResponse.json(
      {
        ok: true,
        ignored: true,
        reason: "Không tìm thấy mã đơn hàng trong nội dung chuyển khoản.",
      },
      { status: 200 },
    );
  }

  const baseUrl = getNestBaseUrl();
  if (!baseUrl) {
    return NextResponse.json(
      { ok: false, error: "NEST_API_BASE_URL chưa được cấu hình." },
      { status: 500 },
    );
  }

  const headers = buildBackendHeaders();
  const order = await resolveOrderByReference(
    baseUrl,
    parsedTx.orderReference,
    headers,
  );

  if (!order?.id) {
    return NextResponse.json(
      {
        ok: false,
        error: `Không tìm thấy đơn hàng khớp mã ${parsedTx.orderReference}.`,
      },
      { status: 404 },
    );
  }

  if (order?.payment?.status === "completed") {
    return NextResponse.json({
      ok: true,
      alreadyApproved: true,
      orderId: order.id,
      provider: parsedTx.provider,
    });
  }

  const expectedAmount = Number(
    order?.payment?.amount ?? order?.totalAmountAfter ?? 0,
  );
  if (expectedAmount > 0 && parsedTx.amount < expectedAmount) {
    return NextResponse.json(
      {
        ok: false,
        orderId: order.id,
        expectedAmount,
        receivedAmount: parsedTx.amount,
        error: "Số tiền chuyển khoản nhỏ hơn giá trị đơn hàng.",
      },
      { status: 422 },
    );
  }

  const confirmRes = await fetch(
    `${baseUrl}/payments/manual/confirm/${order.id}`,
    {
      method: "POST",
      headers,
    },
  );

  if (!confirmRes.ok) {
    const errText = await confirmRes.text().catch(() => "");
    return NextResponse.json(
      {
        ok: false,
        orderId: order.id,
        error: `Backend xác nhận thanh toán thất bại (${confirmRes.status}): ${errText.slice(0, 200)}`,
      },
      { status: 502 },
    );
  }

  const buyerEmail =
    order?.user?.email ||
    order?.customerEmail ||
    (body as any)?.email ||
    undefined;
  const courseTitles: string[] = Array.isArray(order?.items)
    ? order.items
        .map((it: any) => it?.product?.title)
        .filter((t: unknown): t is string => typeof t === "string" && Boolean(t))
    : [];

  let emailSent = false;
  if (typeof buyerEmail === "string" && buyerEmail.includes("@")) {
    const emailResult = await sendEmailViaResend({
      to: [buyerEmail],
      subject: `[AI Study Hub] Xác nhận thanh toán đơn hàng #${String(order.id).slice(0, 8).toUpperCase()}`,
      replyTo: "contact@ai-hub.ap.vn",
      idempotencyKey: `payment-receipt-${order.id}`,
      html: buildPaymentApprovedEmailHtml({
        orderId: order.id,
        amount: parsedTx.amount,
        courseTitles,
      }),
    });
    emailSent = emailResult.ok;
  }

  return NextResponse.json({
    ok: true,
    approved: true,
    orderId: order.id,
    provider: parsedTx.provider,
    transactionId: parsedTx.transactionId,
    amount: parsedTx.amount,
    emailSent,
  });
}
