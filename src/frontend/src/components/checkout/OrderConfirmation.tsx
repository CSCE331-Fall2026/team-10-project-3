import type { PlacedOrder } from "./checkoutTypes";

interface OrderConfirmationProps {
  placedOrder: PlacedOrder;
  onBackToStart: () => void;
}

export function OrderConfirmation({
  placedOrder,
  onBackToStart,
}: OrderConfirmationProps) {
  return (
    <main className="grid min-h-dvh place-items-center bg-stone-100 p-6">
      <section className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-10 text-center shadow-xl">
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-orange-600 text-2xl font-black text-white">
          ✓
        </div>

        <p className="text-lg text-stone-600">
          Your order number is
        </p>

        <strong className="my-5 block text-8xl leading-none text-stone-900">
          {placedOrder.displayNumber}
        </strong>

        <h1 className="text-3xl font-bold text-stone-900">
          Thank you!
        </h1>

        <button
          type="button"
          onClick={onBackToStart}
          className="mt-8 min-h-[52px] w-full rounded-full bg-orange-600 px-6 font-bold text-white hover:bg-orange-700"
        >
          Back to start
        </button>
      </section>
    </main>
  );
}