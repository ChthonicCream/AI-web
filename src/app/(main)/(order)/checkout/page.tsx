'use client'
import { useEffect, useState } from 'react';
import CheckoutStepOne from '@/components/checkout/CheckoutStepOne';
import CheckoutStepTwo from '@/components/checkout/CheckoutStepTwo';
import CheckoutStepFinal from '@/components/checkout/CheckoutStepFinal';
import { useCartStore } from "@/store/slices/cart.slice";
import { useAuthStore } from "@/store/slices/auth.slice";
import { useRefetchCart } from "@/hooks/queries/cart/useCartApi";

export default function Checkout() {
  const [step, setStep] = useState(0)

  const {listCart} = useCartStore();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { refetchCart } = useRefetchCart();

  useEffect(() => {
    if (isAuthenticated && step === 0) {
      refetchCart();
    }
  }, [isAuthenticated, step]);

  const renderStep = () => {
    switch (step) {
      case 0:
        return <CheckoutStepOne setStep={setStep} cartData={listCart}/>
      case 1:
        return <CheckoutStepTwo setStep={setStep} cartData={listCart}/>
      default:
        return <CheckoutStepFinal cartData={listCart}/>
    }
  }

  return(
    <div className="mt-[100px] w-full">{renderStep()}</div>
  )
}
