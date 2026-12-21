import React, { useEffect, useMemo, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Routes } from "@/lib/routes/routes";
import { QRCodeSVG } from "qrcode.react";
import { CartItem, useCartStore } from "@/store/slices/cart.slice";
import { cartAPI } from "@/api/endpoints/cart.api";
import { formatCurrency } from "@/lib/utils";
import { useGetOrderById } from "@/hooks/queries/order/useOrder";
import { useAuthStore } from "@/store/slices/auth.slice";
import { CheckCircle2, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { useT } from "@/lib/i18n/dictionary";

interface ICheckoutStep {
  cartData?: CartItem[];
}

export default function CheckoutStepFinalDesktop({ cartData }: ICheckoutStep) {
  const { qrCodeUrl, orderId, cartId, clearCart } = useCartStore();
  const router = useRouter();
  const { t } = useT();
  const hasNotifiedApprovalRef = useRef(false);

  const { data: orderDetail } = useGetOrderById(orderId, !!orderId, {
    refetchInterval: (query) => {
      const status = (query.state.data as any)?.payment?.status;
      return status === "completed" || status === "failed" ? false : 4000;
    },
  });

  const { user } = useAuthStore();
  const paymentStatus = orderDetail?.payment?.status;

  // The order now exists: empty the cart once the order details are loaded.
  const hasClearedCartRef = useRef(false);
  useEffect(() => {
    if (orderDetail?.id && !hasClearedCartRef.current) {
      hasClearedCartRef.current = true;
      clearCart();
      if (cartId) cartAPI.clearCart(cartId).catch(() => {});
    }
  }, [orderDetail?.id, cartId, clearCart]);

  useEffect(() => {
    if (paymentStatus === "completed" && !hasNotifiedApprovalRef.current) {
      hasNotifiedApprovalRef.current = true;
      toast.success(t.checkout.paymentApprovedToast);
    }
  }, [paymentStatus, t.checkout.paymentApprovedToast]);

  const handleNavigateToHome = () => {
    router.push(Routes.home);
  };

  const handleStartLearning = () => {
    router.push("/dashboard/courses");
  };

  const activeOrderId = orderDetail?.id || orderId || "";
  const shortOrderCode = activeOrderId
    ? activeOrderId.slice(0, 8).toUpperCase()
    : "PENDING";
  const transferMemo = activeOrderId
    ? `AISH${activeOrderId.replace(/-/g, "").slice(0, 8).toUpperCase()}`
    : "AISH";

  const vietQrBank = process.env.NEXT_PUBLIC_VIETQR_BANK?.trim() || "";
  const vietQrAccount = process.env.NEXT_PUBLIC_VIETQR_ACCOUNT?.trim() || "";
  const vietQrAccountName =
    process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NAME?.trim() || "AI STUDY HUB";
  const hasVietQrConfig = Boolean(vietQrBank && vietQrAccount);

  const totalPrice = useMemo(() => {
    const orderTotal = Number((orderDetail as any)?.totalAmountAfter ?? 0);
    if (orderTotal > 0) return orderTotal;
    const itemsSum =
      orderDetail?.items?.reduce((total, item) => {
        return total + (item?.discountedPrice * item?.quantity || 0);
      }, 0) ?? 0;
    if (itemsSum > 0) return itemsSum;
    return (
      cartData?.reduce(
        (sum, item) =>
          sum +
          ((item.product?.course?.discountedPrice ??
            item.product?.course?.regularPrice ??
            0) *
            (item.quantity || 1)),
        0,
      ) ?? 0
    );
  }, [orderDetail, cartData]);

  const fallbackVietQrImgUrl = useMemo(() => {
    if (!hasVietQrConfig || totalPrice <= 0) return "";
    const params = new URLSearchParams({
      amount: String(Math.max(0, Math.round(totalPrice))),
      addInfo: transferMemo,
      accountName: vietQrAccountName,
    });
    return `https://img.vietqr.io/image/${encodeURIComponent(vietQrBank)}-${encodeURIComponent(vietQrAccount)}-compact2.png?${params.toString()}`;
  }, [hasVietQrConfig, totalPrice, transferMemo, vietQrBank, vietQrAccount, vietQrAccountName]);

  const phoneDisplay =
    (user as { phoneNumber?: string } | null)?.phoneNumber || t.checkout.notUpdated;

  const renderStatusPayment = useMemo(() => {
    switch (paymentStatus) {
      case "pending":
        return (
          <div className="inline-flex items-center gap-2 font-semibold text-[#EFB100] bg-[#EFB10029] px-3 py-1.5 rounded-lg">
            <Loader2 size={14} className="animate-spin text-[#EFB100]" />
            {t.checkout.autoChecking}
          </div>
        );
      case "completed":
        return (
          <div className="inline-flex items-center gap-1.5 font-semibold text-[#22C55E] bg-[#22C55E14] px-3 py-1.5 rounded-lg">
            <CheckCircle2 size={15} className="text-[#22C55E]" />
            {t.checkout.autoApproved}
          </div>
        );
      case "failed":
        return (
          <div className="font-semibold text-[#EF4444] bg-[#EF444414] px-3 py-1.5 rounded-lg">
            {t.checkout.failed}
          </div>
        );
      default:
        return (
          <div className="inline-flex items-center gap-2 font-semibold text-[#EFB100] bg-[#EFB10029] px-3 py-1.5 rounded-lg">
            <Loader2 size={14} className="animate-spin text-[#EFB100]" />
            {t.checkout.waitingTransfer}
          </div>
        );
    }
  }, [paymentStatus, t.checkout]);

  return (
    <div className="flex gap-[40px] w-full px-[5%] mb-[100px] lg:flex-row flex-col">
      <div className="w-full lg:w-[75%] h-max">
        {paymentStatus === "completed" && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2.5 text-green-800">
              <CheckCircle2 size={20} className="text-green-600 shrink-0" />
              <div>
                <div className="font-semibold">
                  {t.checkout.courseUnlockedTitle}
                </div>
                <div className="text-xs text-green-700">
                  {t.checkout.orderConfirmedPrefix} #{shortOrderCode}.
                </div>
              </div>
            </div>
            <Button
              type="button"
              onClick={handleStartLearning}
              className="bg-green-600 hover:bg-green-700 text-white shrink-0"
            >
              <span className="text-white">{t.checkout.startLearning}</span>
            </Button>
          </div>
        )}

        <div className="w-full h-max mb-5">
          <div className="text-2xl font-semibold mb-[12px]">
            {t.checkout.customerInfo}
          </div>
          <div className="text-sm">
            <div className="flex gap-[20px] items-center mb-2">
              <div className="w-[140px] text-[#71717B]">{t.checkout.name}</div>
              <div className="font-semibold">{user?.fullName || t.dashboardExtra.studentRole}</div>
            </div>
            <div className="flex items-center gap-[20px] mb-2">
              <div className="w-[140px] text-[#71717B]">{t.checkout.phone}</div>
              <div className="font-semibold">{phoneDisplay}</div>
            </div>
            <div className="flex items-center gap-[20px] mb-2">
              <div className="w-[140px] text-[#71717B]">{t.checkout.email}</div>
              <div className="font-semibold">{user?.email || t.checkout.notUpdated}</div>
            </div>
            <div className="flex items-center gap-[20px] mb-2">
              <div className="w-[140px] text-[#71717B]">
                {t.checkout.paymentMethod}
              </div>
              <div className="font-semibold text-[#00B8DB] bg-[#00B8DB14] p-2 rounded-lg">
                {t.checkout.vietqrAuto}
              </div>
            </div>
            <div className="flex items-center gap-[20px] mb-2">
              <div className="w-[140px] text-[#71717B]">
                {t.checkout.paymentStatus}
              </div>
              {renderStatusPayment}
            </div>
          </div>
        </div>

        <div className="w-full h-max bg-gray-100 rounded-lg p-[24px] mb-5">
          <div className="text-2xl font-semibold mb-[12px]">
            {t.checkout.orderCode}: #{shortOrderCode}
          </div>
          <div className="border-b pb-2 border-b-[#E4E4E7]">
            {orderDetail?.items?.map((transaction, index) => (
              <div
                key={index}
                className="flex justify-between items-center mb-2"
              >
                <div className="flex gap-2 items-center font-semibold">
                  <img
                    className="aspect-video w-20 rounded-sm bg-slate-950 object-contain shrink-0"
                    src={transaction?.product.thumbnail}
                    alt={transaction?.product.title || ""}
                  />
                  <div className="text-sm">{transaction?.product.title}</div>
                </div>
                <div className="py-3 px-4 font-semibold text-[#27272A] text-sm">
                  <div>
                    <div>{formatCurrency(transaction?.discountedPrice)}đ</div>
                    <div className="font-normal text-[#71717B] line-through">
                      {formatCurrency(transaction?.regularPrice)}đ
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center mt-3 gap-2">
            <div className="text-sm font-medium">{t.checkout.totalAmount}</div>
            <div className="text-xl text-[#FF6900] font-semibold">
              {formatCurrency(totalPrice)}đ
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            onClick={handleNavigateToHome}
            className="text-[#FFFFFF] px-4 py-2 rounded-lg"
          >
            <span className="text-white">{t.checkout.continueShopping}</span>
          </Button>
          {paymentStatus === "completed" && (
            <Button
              type="button"
              variant="outline"
              onClick={handleStartLearning}
              className="px-4 py-2 rounded-lg"
            >
              {t.checkout.goToMyCourses}
            </Button>
          )}
        </div>
      </div>

      <div>
        {qrCodeUrl || hasVietQrConfig ? (
          <div className="bg-[#00B8DB14] p-4 flex justify-between rounded-xl">
            <div className="lg:text-left text-center">
              <span>
                {t.checkout.scanInstructionPrefix}{" "}
                <span className="font-bold">{t.checkout.scanInstructionBold}</span>{" "}
                {t.checkout.scanInstructionSuffix}
              </span>
              <div className="flex gap-[32px] mt-4 justify-center items-center flex-col md:flex-row">
                {qrCodeUrl ? (
                  <QRCodeSVG
                    value={qrCodeUrl}
                    size={150}
                    bgColor="#ffffff"
                    fgColor="#000000"
                    level="L"
                    minVersion={4}
                  />
                ) : fallbackVietQrImgUrl ? (
                  <img
                    src={fallbackVietQrImgUrl}
                    alt={`VietQR ${transferMemo}`}
                    className="h-44 w-40 rounded-lg border bg-white object-contain p-1"
                  />
                ) : (
                  <div className="flex h-44 w-40 items-center justify-center rounded-lg border bg-white">
                    <Loader2 className="animate-spin text-slate-400" />
                  </div>
                )}
                <div className="flex flex-col gap-3">
                  {hasVietQrConfig && (
                    <>
                      <span>
                        {t.checkout.bankLabel} ({vietQrBank}):{" "}
                        <span className="font-semibold">{vietQrAccount}</span>
                      </span>
                      <span>
                        {t.checkout.accountHolder}:{" "}
                        <span className="font-semibold">{vietQrAccountName}</span>
                      </span>
                    </>
                  )}
                  <span>
                    {t.checkout.amountLabel}:{" "}
                    <span className="font-semibold">
                      {formatCurrency(totalPrice)}đ
                    </span>
                  </span>
                  <span>
                    {t.checkout.transferMemo}:{" "}
                    <span className="font-semibold text-primary-main">
                      {transferMemo}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-amber-50 border border-amber-200 p-5 rounded-xl max-w-sm">
            <div className="font-semibold text-amber-900 mb-2">
              {t.checkout.bankNotConfiguredTitle}
            </div>
            <p className="text-sm text-amber-800 mb-3">
              {t.checkout.bankNotConfiguredDesc}
            </p>
            <div className="text-sm text-slate-700 mb-3">
              {t.checkout.transferMemo}:{" "}
              <span className="font-semibold text-primary-main">{transferMemo}</span>
            </div>
            <a
              href={`mailto:contact@ai-hub.ap.vn?subject=${encodeURIComponent(`Order #${shortOrderCode} (${transferMemo})`)}`}
              className="inline-flex items-center justify-center rounded-lg bg-primary-main px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              {t.checkout.contactSupport}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
