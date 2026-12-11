import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Heart, ShoppingCart, Star, ArrowUpRight } from "lucide-react";
import { useDispatch } from "react-redux";
import { addItem } from "../redux/cartSlice";
import toast from "react-hot-toast";
import { useState } from "react";

export default function ProductCard({ product, index=0 }) {
  const dispatch=useDispatch();
  const [liked,setLiked]=useState(()=>{
    try{const w=JSON.parse(localStorage.getItem("electromart_wishlist")||"[]");return w.includes(product._id);}catch{return false;}
  });
  const toggleWishlist=()=>{
    try{
      const w=JSON.parse(localStorage.getItem("electromart_wishlist")||"[]");
      const next=liked?w.filter(id=>id!==product._id):[...w,product._id];
      localStorage.setItem("electromart_wishlist",JSON.stringify(next));
      setLiked(!liked);
      if(!liked){
        toast.success(product.stock>0?"Added to wishlist":`Added to wishlist! We'll notify you when ${product.name} is back in stock.`);
        if(product.stock===0 && "Notification" in window && Notification.permission==="default"){Notification.requestPermission();}
      }else{toast("Removed from wishlist");}
    }catch{setLiked(!liked);}
  };
  const money = n => `৳${Number(n).toLocaleString("en-BD")}`;
  return <motion.article initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} whileHover={{y:-4}} viewport={{once:true}} transition={{delay:Math.min(index*.03,.2),duration:0.25}} className="product-card group overflow-hidden rounded-2xl border border-white/[.08] bg-[#0c1a2b] transition-shadow hover:shadow-xl hover:shadow-cyan-950/30">
    <div className="relative aspect-[4/3] overflow-hidden bg-[#12243a]">
      <Link to={`/product/${product._id}`}><img src={product.image} alt={product.name} loading="lazy" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src="https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80";}} className="product-image h-full w-full object-cover"/></Link>
      {product.stock===0?<span className="absolute left-3 top-3 rounded-full bg-rose-500 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-white">Out of stock</span>:product.compareAtPrice>product.price&&<span className="absolute left-3 top-3 rounded-full bg-cyan-300 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-950">Deal</span>}
      <button onClick={toggleWishlist} title={product.stock===0?"Wishlist & Notify when available":"Add to wishlist"} className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full backdrop-blur transition ${liked?"bg-rose-500 text-white":"bg-slate-950/60 text-white hover:bg-rose-500/80"}`}><Heart size={17} fill={liked?"currentColor":"none"}/></button>
      <Link to={`/product/${product._id}`} className="absolute bottom-3 right-3 grid h-9 w-9 translate-y-2 place-items-center rounded-full bg-white text-slate-950 opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100"><ArrowUpRight size={18}/></Link>
    </div>
    <div className="p-4"><p className="text-[11px] font-bold uppercase tracking-[.15em] text-cyan-300">{product.category}</p><Link to={`/product/${product._id}`} className="mt-2 block min-h-12 font-bold leading-6 hover:text-cyan-200">{product.name}</Link><div className="mt-2 flex items-center gap-1 text-amber-300"><Star size={13} fill="currentColor"/><span className="text-xs text-slate-400">{product.rating||"4.8"} <span className={product.stock>0?"text-emerald-400":"text-rose-400"}>· {product.stock>0?`${product.stock} in stock`:"Out of stock"}</span></span></div>
      {product.colors?.length>0&&<p className="mt-1.5 truncate text-[11px] text-slate-400">Colors: {product.colors.join(", ")}</p>}
      <div className="mt-4 flex items-center justify-between gap-2"><div><span className="text-lg font-extrabold">{money(product.price)}</span>{product.compareAtPrice>product.price&&<span className="ml-2 text-xs text-slate-500 line-through">{money(product.compareAtPrice)}</span>}</div><button disabled={!product.stock} onClick={()=>{dispatch(addItem(product));toast.success("Added to cart");}} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cyan-300 text-slate-950 transition hover:bg-cyan-200 disabled:opacity-40"><ShoppingCart size={18}/></button></div>
    </div>
  </motion.article>;
}
