import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle, Clock3 } from "lucide-react";
export default function PaymentResult(){
 const [params]=useSearchParams();const status=params.get("status");const order=params.get("order");
 const success=status==="success";const cancelled=status==="cancelled";
 const Icon=success?CheckCircle2:cancelled?Clock3:XCircle;
 return <main className="container-x flex min-h-[60vh] items-center justify-center py-16"><section className="w-full max-w-xl rounded-3xl border border-white/10 bg-[#0d1b2d] p-8 text-center"><Icon size={56} className={`mx-auto ${success?"text-emerald-400":cancelled?"text-amber-300":"text-rose-400"}`}/><h1 className="display mt-5 text-3xl font-extrabold">{success?"Payment successful":cancelled?"Payment cancelled":"Payment not completed"}</h1><p className="mt-3 text-sm leading-6 text-slate-400">{success?"Your payment was verified by the payment gateway. Your order is confirmed.":cancelled?"You cancelled the payment. Your order has not been marked as paid.":"We could not confirm this payment. If money was deducted, contact the store with your transaction details before trying again."}</p>{order&&<p className="mt-4 break-all text-xs text-slate-500">Order ID: {order}</p>}<div className="mt-7 flex flex-wrap justify-center gap-3"><Link to="/orders" className="btn-primary rounded-xl px-6 py-3">View my orders</Link><Link to="/products" className="rounded-xl border border-white/10 px-6 py-3">Continue shopping</Link></div></section></main>;
}
