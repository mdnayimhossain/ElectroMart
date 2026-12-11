import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import API from "../services/api";
import ProductCard from "../components/ProductCard";
export default function Products(){
 const [params,setParams]=useSearchParams(); const [products,setProducts]=useState([]); const [loading,setLoading]=useState(true);
 const q=params.get("q")||""; const category=params.get("category")||"All"; const sort=params.get("sort")||"newest";
 useEffect(()=>{setLoading(true);API.get("/products",{params:{q,category,sort}}).then(r=>setProducts(r.data)).catch(()=>setProducts([])).finally(()=>setLoading(false));},[q,category,sort]);
 const update=(key,value)=>{const p=new URLSearchParams(params);if(value==="All"||!value)p.delete(key);else p.set(key,value);setParams(p);};
 return <main className="container-x min-h-[55vh] py-12"><p className="text-xs font-bold uppercase tracking-[.2em] text-cyan-300">The collection</p><div className="mt-2 flex flex-wrap items-end justify-between gap-4"><div><h1 className="display text-4xl font-extrabold">Explore products</h1><p className="mt-2 text-sm text-slate-500">{q?`Search results for “${q}”`:"Find the right tech for your everyday."}</p></div><span className="text-sm text-slate-500">{products.length} products</span></div>
 <div className="mt-8 flex flex-wrap gap-3 rounded-2xl border border-white/10 bg-white/[.025] p-3"><span className="flex items-center gap-2 px-2 text-sm text-slate-400"><SlidersHorizontal size={17}/> Filter</span><select className="input w-auto min-w-40" value={category} onChange={e=>update("category",e.target.value)}><option>All</option>{["Smartphones","Laptops","Audio","Monitors","Accessories","Wearables"].map(x=><option key={x}>{x}</option>)}</select><select className="input w-auto min-w-40" value={sort} onChange={e=>update("sort",e.target.value)}><option value="newest">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select></div>
 {loading?<p className="py-24 text-center text-slate-500">Loading products…</p>:products.length?<div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{products.map((p,i)=><ProductCard key={p._id} product={p} index={i}/>)}</div>:<div className="py-24 text-center"><p className="text-xl font-bold">No products found</p><p className="mt-2 text-sm text-slate-500">Try another search or category.</p></div>}
 </main>;
}
