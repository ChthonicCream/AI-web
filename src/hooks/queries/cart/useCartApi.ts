import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cartAPI } from "@/api/endpoints/cart.api";
import toast from "react-hot-toast";
import { CartItem, useCartStore } from "@/store/slices/cart.slice";
import { getLocaleSync } from "@/lib/i18n/courseTitles";

export const useGetCart = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ["cart"],
    queryFn: () => cartAPI.getCart(),
    staleTime: 5 * 60 * 1000,
    enabled,
  });
};

export const useRefetchCart = () => {
  const queryClient = useQueryClient();
  const { setListCart, setCartId } = useCartStore();

  const refetchCart = async () => {
    try {
      const result: { items: CartItem[]; id: string } =
        await queryClient.fetchQuery({
          queryKey: ["cart"],
          queryFn: () => cartAPI.getCart(),
        });
      setListCart(result?.items || []);
      if (result?.id) setCartId(result.id);
    } catch {
      // ignore background refresh error
    }
  };

  return { refetchCart };
};

export const useCreateCart = () => {
  return useMutation({
    mutationFn: (data?: any) => cartAPI.createCart(data),
    onError: () => {
      toast.error(
        getLocaleSync() === "en"
          ? "Could not initialize cart."
          : "Có lỗi xảy ra khi tạo giỏ hàng!",
      );
    },
  });
};

export const useAddItemToCart = () => {
  return useMutation({
    mutationFn: ({ cartId, data }: { cartId: string; data: any }) =>
      cartAPI.addItemToCart(cartId, data),
    onSuccess: () => {
      toast.success(
        getLocaleSync() === "en"
          ? "Added to cart!"
          : "Đã thêm khóa học vào giỏ hàng!",
      );
    },
    onError: () => {
      toast.error(
        getLocaleSync() === "en"
          ? "Could not add item to cart."
          : "Có lỗi xảy ra khi thêm khóa học vào giỏ hàng!",
      );
    },
  });
};

export const useUpdateCartItem = () => {
  return useMutation({
    mutationFn: ({
      cartId,
      cartItemId,
      data,
    }: {
      cartId: string;
      cartItemId: string;
      data: any;
    }) => cartAPI.updateCartItem(cartId, cartItemId, data),
    onSuccess: () => {
      toast.success(
        getLocaleSync() === "en" ? "Cart updated!" : "Cập nhật giỏ hàng thành công!",
      );
    },
    onError: () => {
      toast.error(
        getLocaleSync() === "en"
          ? "Could not update cart."
          : "Có lỗi xảy ra khi cập nhật giỏ hàng!",
      );
    },
  });
};

export const useRemoveCartItem = () => {
  return useMutation({
    mutationFn: ({
      cartId,
      cartItemId,
    }: {
      cartId: string;
      cartItemId: string;
    }) => cartAPI.removeCartItem(cartId, cartItemId),
    onSuccess: () => {
      toast.success(
        getLocaleSync() === "en"
          ? "Removed from cart!"
          : "Đã xóa khóa học khỏi giỏ hàng!",
      );
    },
    onError: () => {
      toast.error(
        getLocaleSync() === "en"
          ? "Could not remove item from cart."
          : "Có lỗi xảy ra khi xóa khóa học khỏi giỏ hàng!",
      );
    },
  });
};

export const useClearCart = () => {
  return useMutation({
    mutationFn: (cartId: string) => cartAPI.clearCart(cartId),
    onSuccess: () => {
      toast.success(
        getLocaleSync() === "en"
          ? "Cart cleared!"
          : "Đã xóa tất cả khóa học trong giỏ hàng!",
      );
    },
    onError: () => {
      toast.error(
        getLocaleSync() === "en"
          ? "Could not clear cart."
          : "Có lỗi xảy ra khi xóa giỏ hàng!",
      );
    },
  });
};
