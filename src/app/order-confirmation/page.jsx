// app/order-confirmation/page.jsx
import { Suspense } from "react";
import OrderConfirmationClient from "./OrderConfirmationClient";

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="bg-stone-50 min-h-screen flex items-center justify-center">
          <div className="h-12 w-12 border-t-2 border-b-2 border-amber-500 animate-spin rounded-full" />
        </div>
      }
    >
      <OrderConfirmationClient />
    </Suspense>
  );
}