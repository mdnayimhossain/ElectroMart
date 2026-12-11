import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Search, ShoppingBag, UserRound, Menu, X, Zap, LogOut, LayoutDashboard } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/authSlice";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const count = useSelector(s => s.cart.items.reduce((n, i) => n + i.quantity, 0));
  const user = useSelector(s => s.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const submit = e => { e.preventDefault(); navigate(`/products?q=${encodeURIComponent(query)}`); setOpen(false); };
  const nav = "text-sm text-slate-300 hover:text-cyan-300 transition";
  return <header className="sticky top-0 z-50 border-b border-white/10 bg-[#07111f]/90 backdrop-blur-xl">
    <div className="container-x flex h-[76px] items-center gap-7">
      <Link to="/" className="flex shrink-0 items-center gap-2"><span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-cyan-300 to-indigo-500 text-slate-950"><Zap size={23} fill="currentColor"/></span><span className="display text-xl font-extrabold tracking-tight">electro<span className="text-cyan-300">mart</span></span></Link>
      <nav className="hidden items-center gap-7 md:flex"><NavLink className={nav} to="/">Home</NavLink><NavLink className={nav} to="/products">Shop</NavLink><a className={nav} href="/#categories">Categories</a></nav>
      <form onSubmit={submit} className="ml-auto hidden max-w-[360px] flex-1 items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-3 md:flex"><Search size={17} className="text-slate-500"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search electronics..." className="w-full bg-transparent py-2.5 text-sm outline-none placeholder:text-slate-500"/></form>
      <div className="ml-auto flex items-center gap-4 md:ml-0">
        <Link to="/cart" className="relative rounded-xl p-2 text-slate-200 hover:bg-white/5"><ShoppingBag size={21}/>{count>0&&<span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-cyan-300 px-1 text-[10px] font-black text-slate-950">{count}</span>}</Link>
        {user ? <div className="hidden items-center gap-2 sm:flex">{user.role==="admin"&&<Link to="/admin" className="text-xs text-cyan-300"><LayoutDashboard size={18}/></Link>}<span className="max-w-24 truncate text-xs text-slate-300">{user.name}</span><button onClick={()=>{dispatch(logout());navigate("/");}} title="Sign out"><LogOut size={17}/></button></div> : <Link to="/login" className="hidden rounded-xl border border-white/15 px-3 py-2 text-sm hover:border-cyan-300 sm:block">Sign in</Link>}
        <button onClick={()=>setOpen(!open)} className="md:hidden">{open?<X/>:<Menu/>}</button>
      </div>
    </div>
    {open&&<div className="glass container-x mb-3 rounded-2xl p-4 md:hidden"><form onSubmit={submit} className="mb-3 flex gap-2"><input className="input" placeholder="Search products" value={query} onChange={e=>setQuery(e.target.value)}/><button className="btn-primary rounded-xl px-3"><Search/></button></form><div className="grid gap-3 text-sm"><Link onClick={()=>setOpen(false)} to="/">Home</Link><Link onClick={()=>setOpen(false)} to="/products">Shop all</Link><Link onClick={()=>setOpen(false)} to="/orders">My orders</Link><Link onClick={()=>setOpen(false)} to="/login">{user?"Account":"Sign in / Register"}</Link></div></div>}
  </header>;
}
