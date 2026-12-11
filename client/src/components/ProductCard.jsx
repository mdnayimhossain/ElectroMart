import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Heart, ShoppingCart, Star, ArrowUpRight } from "lucide-react";
import { useDispatch } from "react-redux";
import { addItem } from "../redux/cartSlice";
import toast from "react-hot-toast";
import { useState } from "react";

export default function ProductCard({ product, index=0 }) {
  const dispatch=useDispatch(); const [liked,setLiked]=useState(false);
  const money = n => `৳${Number(n).toLocaleString("en-BD")}`;
  return <motion.article initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:Math.min(index*.05,.25)}} className="product-card group overflow-hidden rounded-2xl border border-white/[.08] bg-[#0c1a2b]">
    <div className="relative aspect-[4/3] overflow-hidden bg-[#12243a]">
      <Link to={`/product/${product._id}`}><img src={product.image} alt={product.name} loading="lazy" className="product-image h-full w-full object-cover"/></Link>
      {product.compareAtPrice>product.price&&<span className="absolute left-3 top-3 rounded-full bg-cyan-300 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-950">Deal</span>}
      <button onClick={()=>setLiked(!liked)} className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full backdrop-blur ${liked?"bg-rose-500 text-white":"bg-slate-950/60 text-white"}`}><Heart size={17} fill={liked?"currentColor":"none"}/></button>
      <Link to={`/product/${product._id}`} className="absolute bottom-3 right-3 grid h-9 w-9 translate-y-2 place-items-center rounded-full bg-white text-slate-950 opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100"><ArrowUpRight size={18}/></Link>
    </div>
    <div className="p-4"><p className="text-[11px] font-bold uppercase tracking-[.15em] text-cyan-300">{product.category}</p><Link to={`/product/${product._id}`} className="mt-2 block min-h-12 font-bold leading-6 hover:text-cyan-200">{product.name}</Link><div className="mt-2 flex items-center gap-1 text-amber-300"><Star size={13} fill="currentColor"/><span className="text-xs text-slate-400">{product.rating||"4.8"} <span className="text-slate-600">· In stock {product.stock}</span></span></div>
      <div className="mt-4 flex items-center justify-between gap-2"><div><span className="text-lg font-extrabold">{money(product.price)}</span>{product.compareAtPrice>product.price&&<span className="ml-2 text-xs text-slate-500 line-through">{money(product.compareAtPrice)}</span>}</div><button disabled={!product.stock} onClick={()=>{dispatch(addItem(product));toast.success("Added to cart");}} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cyan-300 text-slate-950 transition hover:bg-cyan-200 disabled:opacity-40"><ShoppingCart size={18}/></button></div>
    </div>
  </motion.article>;
}
