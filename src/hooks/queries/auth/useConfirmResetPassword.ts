import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { ConfirmResetPasswordCredentials } from "@/api/types/auth.type";
import { authAPI } from "@/api/endpoints/auth.api";
import toast from "react-hot-toast";
import { getLocaleSync } from "@/lib/i18n/courseTitles";

export const useConfirmResetPassword = () => {
  const router = useRouter();

  return useMutation({
    mutationFn: (credentials: ConfirmResetPasswordCredentials) => authAPI.confirmResetPassword(credentials),
    onSuccess: () => {
      toast.success(
        getLocaleSync() === "en"
          ? "Password updated successfully. Please sign in."
          : "Đặt lại mật khẩu thành công. Vui lòng đăng nhập.",
      );
      router.push("/login");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          (getLocaleSync() === "en"
            ? "Could not reset password."
            : "Không thể đặt lại mật khẩu"),
      );
    }
  });
};
