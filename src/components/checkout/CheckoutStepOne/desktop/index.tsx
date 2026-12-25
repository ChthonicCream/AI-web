import React, { Dispatch, SetStateAction, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Routes } from "@/lib/routes/routes";
import { CartItem, useCartStore } from "@/store/slices/cart.slice";
import { formatCurrency } from "@/lib/utils";
import { Add, Trash } from "iconsax-react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  useRefetchCart,
  useRemoveCartItem,
  useUpdateCartItem,
} from "@/hooks/queries/cart/useCartApi";
import { useCreateOrder } from "@/hooks/queries/order/useOrder";
import { orderAPI } from "@/api/endpoints/order.api";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

interface ICheckoutStepOneDesktopProps {
  setStep: Dispatch<SetStateAction<number>>;
  cartData?: CartItem[];
}
export default function CheckoutStepOneDesktop({
  setStep,
  cartData,
}: ICheckoutStepOneDesktopProps) {
  const { setQrCodeUrl, setOrderId, setVoucher, cartId } =
    useCartStore();
  const { refetchCart } = useRefetchCart();
  const updateCart = useUpdateCartItem()
  const router = useRouter();
  const [selectedVoucher, setSelectedVoucher] = useState<{
    code: string;
    discountAmount: number;
    label: string;
  } | null>(null);
  const [voucherInput, setVoucherInput] = useState("");
  const [voucherError, setVoucherError] = useState("");
  const [voucherBusy, setVoucherBusy] = useState(false);
  const queryClient = useQueryClient()

  const deleteItem = useRemoveCartItem();
  const orderCart = useCreateOrder();

  const handleNavigateToHome = () => {
    router.push(Routes.home);
  };

  const handleDeleteItem = (id: string) => {
    deleteItem.mutate(
      {
        cartId,
        cartItemId: id,
      },
      {
        onSuccess: () => {
          refetchCart();
        },
      },
    );
  };

  const getUnitPrice = (item: CartItem) =>
    Number(
      item?.product?.course?.discountedPrice ??
        item?.product?.course?.regularPrice ??
        0,
    );

  const handleOrder = () => {
    const productIds = (cartData || [])
      .map((item) => item.productId || item.product?.id)
      .filter(Boolean);
    orderCart.mutate(
      {
        cartId,
        paymentMethod: "vietqr",
        productIds,
        ...(selectedVoucher?.code ? { voucherCode: selectedVoucher.code } : {}),
      },
      {
        onSuccess: (data) => {
          const created = data?.data ?? data;
          const createdId = created?.id || "";
          if (!createdId) {
            console.error("Order created without id:", data);
            return;
          }
          setOrderId(createdId);
          setQrCodeUrl(created?.payment?.gatewayPayment?.qrCodeUrl || "");
          setStep(2);
          setVoucher("");
          queryClient.invalidateQueries({ queryKey: ["orders"] });
        },
        onError: (error) => {
          console.error("Error creating order:", error);
        },
      },
    );
  };

  const totalPrice = useMemo(() => {
    return (
      cartData?.reduce((total, item) => {
        return total + getUnitPrice(item) * (item?.quantity || 1);
      }, 0) ?? 0
    );
  }, [cartData]);

  const voucher = useMemo(() => {
    if (!selectedVoucher || !totalPrice) return 0;
    return Math.min(selectedVoucher.discountAmount, totalPrice);
  }, [totalPrice, selectedVoucher]);

  const handleApplyVoucher = async () => {
    const code = voucherInput.trim().toUpperCase();
    if (!code) {
      setVoucherError("Vui lòng nhập mã khuyến mại.");
      return;
    }
    setVoucherBusy(true);
    setVoucherError("");
    try {
      const productIds = (cartData || [])
        .map((item) => item.productId || item.product?.id)
        .filter(Boolean);
      const res = await orderAPI.validateVoucher({
        code,
        subtotal: totalPrice,
        productIds,
      });
      if (res.valid) {
        setSelectedVoucher({
          code: res.code,
          discountAmount: res.discountAmount,
          label: res.label,
        });
        setVoucher(res.code);
        toast.success(res.message);
      } else {
        setSelectedVoucher(null);
        setVoucher("");
        setVoucherError(res.message);
      }
    } catch {
      setVoucherError("Không thể kiểm tra mã khuyến mại lúc này.");
    } finally {
      setVoucherBusy(false);
    }
  };

  const handleRemoveVoucher = () => {
    setSelectedVoucher(null);
    setVoucherInput("");
    setVoucherError("");
    setVoucher("");
  };

  const totalSale = useMemo(() => {
    if (voucher && totalPrice) {
      return totalPrice - voucher;
    }
    return totalPrice;
  }, [voucher, totalPrice]);

  const updateCartQuantity = (item: any, type: "ADD" | "SUB") => {
    if (type === 'SUB' && item.quantity === 1) {
      handleDeleteItem(item.id)
      return;
    }

    updateCart.mutate(
        {
          cartId,
          cartItemId: item.id,
          data: {
            quantity: type ==="ADD" ? item.quantity + 1 : item.quantity - 1,
          },
        },
        {
          onSuccess: () => {
            refetchCart();
          },
        },
      );
  }

  return (
    <div className="md:max-w-3xl max-w-sm lg:max-w-5xl xl:max-w-7xl mx-auto flex lg:gap-10 w-full lg:flex-row flex-col gap-6 px-6">
      <div className="w-full lg:w-[75%]">
        <div className="w-full">
          <div className="rounded-lg w-full overflow-scroll">
            <table className="w-full border-collapse rounded">
              <thead className="">
                <tr className="bg-gray-100 text-left text-sm rounded-xl boxShadow">
                  <th className="py-3 px-4 text-secondary">Sản phẩm</th>
                  <th className="py-3 px-4 text-secondary">Giá</th>
                  <th className="py-3 px-4 text-secondary">Thời hạn(năm)</th>
                  <th className="py-3 px-4 text-secondary">Tổng</th>
                  <th className="py-3 px-4 text-secondary text-right"></th>
                </tr>
              </thead>
              <tbody className="mt-8 boxShadow">
                {cartData?.map((transaction, index) => (
                  <tr
                    key={index}
                    className={`${index === 0 ? "border-t-[8px] border-white bg-[#F4F4F5]" : "border-t bg-[#F4F4F5] border-[#E4E4E7]"}`}
                  >
                    <td className="py-3 px-4 text-sm min-w-[300px]">
                      <div className="flex gap-4 items-center font-semibold">
                        <img
                          className="aspect-video w-20 rounded-sm bg-slate-950 object-contain shrink-0"
                          src={transaction.product.thumbnail}
                          alt={transaction?.product.title || ""}
                        />
                        <div className="text-sm text-primary-contrastText font-light">
                          {transaction?.product.title}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-sm">
                      <div>
                        <div>
                          {formatCurrency(getUnitPrice(transaction))}đ
                        </div>
                        <div className="font-normal text-[#71717B] line-through">
                          {formatCurrency(
                            transaction?.product.course.regularPrice,
                          )}
                          đ
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="items-center flex gap-2">
                        <div className="cursor-pointer" onClick={() => updateCartQuantity(transaction, "SUB")}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="#000000"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            id="minus"
                            className="icon glyph"
                          >
                            <path d="M19,13H5a1,1,0,0,1,0-2H19a1,1,0,0,1,0,2Z" />
                          </svg>
                        </div>
                        <div className="font-semibold text-center text-sm">
                          {transaction?.quantity}
                        </div>
                        <div className="cursor-pointer" onClick={() => updateCartQuantity(transaction, "ADD")}>
                          <Add size="18" color="black" />
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-primary-main text-sm">
                      {formatCurrency(
                        getUnitPrice(transaction) * (transaction?.quantity || 1),
                      )}
                      đ
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        className="cursor-pointer text-gray-500 hover:text-gray-700"
                        onClick={() => handleDeleteItem(transaction?.id)}
                      >
                        <Trash size="20" color="#637381" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            className="text-black my-4 flex cursor-pointer"
            onClick={handleNavigateToHome}
          >
            <ArrowLeft size="20" color="#212B36" />
            <span className="ml-2">Tiếp tục mua hàng</span>
          </button>
        </div>
      </div>
      <div>
        <div className="pt-4 bg-[#F4F4F5] p-[24px] rounded-xl text-sm">
          <h3 className="font-bold text-lg">Chi tiết thanh toán</h3>
          <div className="flex justify-between mt-2 gap-2">
            <span className="text-[#71717B]">Tổng</span>
            <span>{formatCurrency(totalPrice)}đ</span>
          </div>
          <div className="flex justify-between mt-2 gap-2">
            <span className="text-[#71717B]">Giảm giá</span>
            <span>{formatCurrency(voucher)}đ</span>
          </div>
          <div className="flex justify-between mt-2 gap-2">
            <span className="text-[#71717B]">Tổng tiền</span>
            <span>{formatCurrency(totalSale)}đ</span>
          </div>
          <div className="flex flex-col mt-[16px]">
            <Button
              className="text-[#FFFFFF] px-4 py-2 rounded-lg"
              onClick={handleOrder}
              disabled={!cartData?.length || orderCart.isPending}
            >
              {orderCart.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Thanh toán
            </Button>
          </div>
        </div>

        <div className="bg-[#F4F4F5] mt-6 p-[24px] flex justify-between rounded-xl mb-16 lg:mb-0">
          <div className="w-full">
            <div className="text-lg font-semibold">Khuyến mại</div>
            <div className="flex gap-3 mt-2">
              <Input
                className="h-10 flex-1 bg-white uppercase"
                placeholder="VD: WELCOME10"
                value={voucherInput}
                onChange={(e) => setVoucherInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleApplyVoucher();
                  }
                }}
                disabled={voucherBusy}
              />
              <Button
                type="button"
                variant="default"
                className="h-10 px-4 rounded-xl text-[#FFFFFF] cursor-pointer"
                onClick={handleApplyVoucher}
                disabled={voucherBusy || !cartData?.length}
              >
                {voucherBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Áp dụng"
                )}
              </Button>
            </div>
            {selectedVoucher && (
              <div className="mt-2 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800">
                <span>
                  Đã áp dụng <strong>{selectedVoucher.code}</strong> (-
                  {formatCurrency(voucher)}đ)
                </span>
                <button
                  type="button"
                  onClick={handleRemoveVoucher}
                  className="ml-2 font-semibold text-emerald-900 hover:underline cursor-pointer"
                >
                  Xóa
                </button>
              </div>
            )}
            {voucherError && (
              <p className="mt-2 text-xs text-red-600">{voucherError}</p>
            )}
            <p className="mt-2 text-[11px] text-slate-500">
              Mã đang mở: <span className="font-mono font-semibold">WELCOME10</span>,{" "}
              <span className="font-mono font-semibold">AIHUB20</span>,{" "}
              <span className="font-mono font-semibold">STUDENT50K</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
