import crypto from "node:crypto";

export type PaymentProvider = "sepay" | "casso" | "payos" | "generic";

export interface ParsedPaymentTransaction {
  provider: PaymentProvider;
  transactionId: string;
  amount: number;
  content: string;
  orderReference: string | null;
  referenceCode?: string;
}

const UUID_REGEX =
  /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyWebhookSecret(
  rawBody: string,
  headers: Headers,
  secret: string,
): boolean {
  if (!secret) return false;

  const authHeader = headers.get("authorization") || "";
  if (authHeader) {
    const token = authHeader.replace(/^(Apikey|Bearer)\s+/i, "").trim();
    if (token && timingSafeEqualString(token, secret)) {
      return true;
    }
  }

  const directHeaders = [
    headers.get("secure-token"),
    headers.get("x-webhook-secret"),
    headers.get("x-api-key"),
  ].filter((v): v is string => Boolean(v && v.trim()));

  for (const candidate of directHeaders) {
    if (timingSafeEqualString(candidate.trim(), secret)) {
      return true;
    }
  }

  const signatureHeader =
    headers.get("x-signature") || headers.get("x-hub-signature-256") || "";
  if (signatureHeader) {
    const cleanSig = signatureHeader.replace(/^sha256=/i, "").trim();
    const expectedHex = crypto
      .createHmac("sha256", secret)
      .update(rawBody, "utf8")
      .digest("hex");
    if (timingSafeEqualString(cleanSig.toLowerCase(), expectedHex.toLowerCase())) {
      return true;
    }
  }

  return false;
}

export function extractOrderReference(
  content: string,
  prefix = process.env.PAYMENT_ORDER_PREFIX || "AISH",
): string | null {
  if (!content) return null;

  const uuidMatch = content.match(UUID_REGEX);
  if (uuidMatch) {
    return uuidMatch[0].toLowerCase();
  }

  const escapedPrefix = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const prefixedRegex = new RegExp(
    `\\b${escapedPrefix}[-_]?([A-Za-z0-9]{6,32})\\b`,
    "i",
  );
  const prefixedMatch = content.match(prefixedRegex);
  if (prefixedMatch) {
    return prefixedMatch[1].toUpperCase();
  }

  return null;
}

export function parsePaymentWebhookPayload(
  body: any,
  headers?: Headers,
  prefix = process.env.PAYMENT_ORDER_PREFIX || "AISH",
): ParsedPaymentTransaction | null {
  if (!body || typeof body !== "object") return null;

  // 1. Casso format: { error: 0, data: [{ id, tid, description, amount, ... }] }
  if (Array.isArray(body.data) && body.data.length > 0) {
    const tx = body.data[0];
    const amount = Number(tx?.amount ?? 0);
    const content = String(tx?.description ?? "");
    const transactionId = String(tx?.tid ?? tx?.id ?? "");
    if (!Number.isFinite(amount) || amount <= 0) return null;
    return {
      provider: "casso",
      transactionId,
      amount,
      content,
      orderReference: extractOrderReference(content, prefix),
      referenceCode: tx?.tid ? String(tx.tid) : undefined,
    };
  }

  // 2. PayOS format: { code: "00", data: { orderCode, amount, description, reference }, signature }
  if (
    body.data &&
    typeof body.data === "object" &&
    !Array.isArray(body.data) &&
    ("amount" in body.data || "orderCode" in body.data)
  ) {
    if (body.code && String(body.code) !== "00") return null;
    const tx = body.data;
    const amount = Number(tx?.amount ?? 0);
    const content = String(tx?.description ?? "");
    const transactionId = String(tx?.reference ?? tx?.orderCode ?? "");
    if (!Number.isFinite(amount) || amount <= 0) return null;
    const explicitOrder =
      typeof tx?.orderId === "string" && tx.orderId.trim()
        ? tx.orderId.trim()
        : null;
    return {
      provider: "payos",
      transactionId,
      amount,
      content,
      orderReference: explicitOrder || extractOrderReference(content, prefix),
      referenceCode: tx?.reference ? String(tx.reference) : undefined,
    };
  }

  // 3. SePay format: { id, transferType: "in", transferAmount, content, referenceCode }
  if ("transferAmount" in body || "referenceCode" in body) {
    if (
      body.transferType &&
      String(body.transferType).toLowerCase() !== "in"
    ) {
      return null;
    }
    const amount = Number(body.transferAmount ?? 0);
    const content = String(body.content ?? body.description ?? "");
    const transactionId = String(body.id ?? body.referenceCode ?? "");
    if (!Number.isFinite(amount) || amount <= 0) return null;
    return {
      provider: "sepay",
      transactionId,
      amount,
      content,
      orderReference: extractOrderReference(content, prefix),
      referenceCode: body.referenceCode ? String(body.referenceCode) : undefined,
    };
  }

  // 4. Generic fallback: { orderId, amount, content/description }
  const amount = Number(body.amount ?? 0);
  const content = String(body.content ?? body.description ?? "");
  const explicitId =
    typeof body.orderId === "string" && body.orderId.trim()
      ? body.orderId.trim()
      : null;
  const headerProvider = headers?.get("x-payment-provider")?.toLowerCase();
  const provider: PaymentProvider =
    headerProvider === "sepay" ||
    headerProvider === "casso" ||
    headerProvider === "payos"
      ? headerProvider
      : "generic";

  if (!Number.isFinite(amount) || amount <= 0) return null;

  return {
    provider,
    transactionId: String(body.transactionId ?? body.id ?? ""),
    amount,
    content,
    orderReference: explicitId || extractOrderReference(content, prefix),
  };
}
