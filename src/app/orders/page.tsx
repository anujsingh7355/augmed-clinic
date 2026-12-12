import { OrdersClient } from "@/components/OrdersClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Track Order & Order History",
};

export default function OrdersPage() {
  return (
    <div className="bg-brand-beige/40 py-12 sm:py-16">
      <div className="container-page">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
            Pharmacy Orders
          </span>
          <h1 className="mt-1.5 text-3xl font-extrabold text-brand-charcoal">
            Track Order &amp; Order History
          </h1>
        </div>
        <OrdersClient />
      </div>
    </div>
  );
}
