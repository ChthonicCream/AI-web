import api from "@/api/api";

async function resolveCartId(cartId: string): Promise<string> {
  if (cartId && cartId.trim()) return cartId.trim();
  const { data: res } = await api.get(`/carts/active`);
  return res?.data?.id || "";
}

export const cartAPI = {
  // 0. Lấy thông tin cart
  getCart: async (): Promise<any> => {
    const { data: res } = await api.get(`/carts/active`);
    return res.data;
  },

  // 1. Tạo cart mới
  createCart: async (data?: any): Promise<any> => {
    const { data: res } = await api.post(`/carts`, data);
    return res.data;
  },

  // 2. Thêm item vào cart
  addItemToCart: async (cartId: string, data: any): Promise<any> => {
    const targetId = await resolveCartId(cartId);
    const { data: res } = await api.post(`/carts/${targetId}/items`, data);
    return res;
  },

  // 3. Cập nhật item trong cart
  updateCartItem: async (cartId: string, cartItemId: string, data: any): Promise<any> => {
    const targetId = await resolveCartId(cartId);
    const { data: res } = await api.patch(`/carts/${targetId}/items/${cartItemId}`, data);
    return res;
  },

  // 4. Xóa item khỏi cart
  removeCartItem: async (cartId: string, cartItemId: string): Promise<any> => {
    const targetId = await resolveCartId(cartId);
    const { data: res } = await api.delete(`/carts/${targetId}/items/${cartItemId}`);
    return res;
  },

  // 5. Xóa tất cả items trong cart
  clearCart: async (cartId: string): Promise<any> => {
    const targetId = await resolveCartId(cartId);
    if (!targetId) return { cleared: true };
    const { data: res } = await api.delete(`/carts/${targetId}/items/clear`);
    return res;
  },
}; 