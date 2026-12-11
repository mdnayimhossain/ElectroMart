import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ShoppingCart, ArrowLeft, ShieldCheck, Truck, Star } from "lucide-react";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import API from "../services/api";
import { addItem } from "../redux/cartSlice";
import { DEMO_PRODUCTS } from "../data/products";
 export default function ProductDetails(){
 const {id}=useParams(); const [p,setP]=useState(null); const [error,setError]=useState(""); const [selectedColor,setSelectedColor]=useState(""); const dispatch=useDispatch();
 useEffect(()=>{
  API.get(`/products/${id}`).then(r=>{setP(r.data);setSelectedColor(r.data.colors?.[0]||"");}).catch(e=>{
   const local=DEMO_PRODUCTS.find(item=>item._id===id||item.slug===id);
   if(local){setP(local);setSelectedColor(local.colors?.[0]||"");}
   else setError(e.response?.data?.message||"Could not load product.");
  });
 },[id]);
 if(error)return <div className="container-x py-24 text-center">{error}<p><Link className="text-cyan-300" to="/products">Back to shop</Link></p></div>;
 if(!p)return <div className="container-x py-24 text-center text-slate-500">Loading product…</div>;
 return <main className="container-x py-10"><Link to="/products" className="mb-7 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-300"><ArrowLeft size={16}/> Back to products</Link><div className="grid gap-10 lg:grid-cols-2"><div className="overflow-hidden rounded-3xl border border-white/10 bg-[#0d1b2d]"><img src={(selectedColor&&p.colorImages?.[selectedColor])||p.image} alt={p.name} onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src="https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80";}} className="aspect-square w-full object-cover transition-all duration-300"/></div><div className="py-3"><p className="text-xs font-bold uppercase tracking-[.2em] text-cyan-300">{p.brand} · {p.category}</p><h1 className="display mt-3 text-4xl font-extrabold">{p.name}</h1><div className="mt-4 flex items-center gap-2 text-amber-300"><Star size={16} fill="currentColor"/><span className="text-sm text-slate-400">{p.rating||"4.8"} rating</span></div><div className="mt-6 flex items-baseline gap-3"><span className="text-3xl font-extrabold">৳{p.price.toLocaleString("en-BD")}</span>{p.compareAtPrice>p.price&&<span className="text-slate-500 line-through">৳{p.compareAtPrice.toLocaleString("en-BD")}</span>}</div><p className="mt-6 max-w-xl leading-8 text-slate-400">{p.description}</p>{p.colors?.length>0&&<div className="mt-5"><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Available Colors</p><div className="mt-2 flex flex-wrap gap-2">{p.colors.map(c=><button key={c} type="button" onClick={()=>setSelectedColor(c)} className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${selectedColor===c?"border-cyan-300 bg-cyan-300/15 text-cyan-200":"border-white/15 text-slate-400 hover:border-white/30"}`}>{c}</button>)}</div></div>}<p className={`mt-5 text-sm ${p.stock>0?"text-emerald-300":"text-rose-300"}`}>{p.stock>0?`In stock · ${p.stock} available`:"Currently out of stock"}</p><button disabled={!p.stock} onClick={()=>{dispatch(addItem(p));toast.success("Added to cart");}} className="btn-primary mt-7 flex w-full items-center justify-center gap-2 rounded-xl py-4 sm:w-auto sm:px-10"><ShoppingCart size={18}/> Add to cart</button><div className="mt-9 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-2"><div className="flex gap-3"><Truck className="text-cyan-300"/><div><p className="text-sm font-bold">Nationwide delivery</p><p className="text-xs text-slate-500">Shipping calculated at checkout</p></div></div><div className="flex gap-3"><ShieldCheck className="text-cyan-300"/><div><p className="text-sm font-bold">Secure ordering</p><p className="text-xs text-slate-500">Cash on Delivery available</p></div></div></div></div></div></main>;
}
