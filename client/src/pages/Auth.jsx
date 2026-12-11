import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import API from "../services/api";
import { setCredentials } from "../redux/authSlice";
export default function Auth({register=false}){
 const [form,setForm]=useState({name:"",email:"",password:""});const [busy,setBusy]=useState(false);const dispatch=useDispatch();const navigate=useNavigate();
 const submit=async e=>{
  e.preventDefault();setBusy(true);
  try{
   const r=await API.post(`/auth/${register?"register":"login"}`,form);
   dispatch(setCredentials(r.data));
   toast.success(register?"Account created":"Welcome back");
   navigate(r.data.user.role==="admin"?"/admin":"/");
  }catch(err){
   if(!err.response){
    const users=JSON.parse(localStorage.getItem("electromart_users")||"[]");
    if(register){
     if(users.some(u=>u.email===form.email)){toast.error("Email already registered");setBusy(false);return;}
     const newUser={_id:`u-${Date.now()}`,name:form.name,email:form.email,password:form.password,role:"customer"};
     localStorage.setItem("electromart_users",JSON.stringify([...users,newUser]));
     dispatch(setCredentials({user:{_id:newUser._id,name:newUser.name,email:newUser.email,role:newUser.role},token:`demo-${Date.now()}`}));
     toast.success("Account created");
     navigate("/");
    }else{
     const found=users.find(u=>u.email===form.email&&u.password===form.password);
     if(!found){toast.error("Invalid email or password");setBusy(false);return;}
     dispatch(setCredentials({user:{_id:found._id,name:found.name,email:found.email,role:found.role},token:`demo-${Date.now()}`}));
     toast.success("Welcome back");
     navigate("/");
    }
   }else{toast.error(err.response?.data?.message||"Authentication failed");}
  }finally{setBusy(false);}
 };
 return <main className="container-x grid min-h-[70vh] place-items-center py-14"><form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0d1b2d] p-8 shadow-2xl"><p className="text-xs font-bold uppercase tracking-[.2em] text-cyan-300">ElectroMart account</p><h1 className="display mt-2 text-3xl font-extrabold">{register?"Create your account":"Welcome back"}</h1><p className="mt-2 text-sm text-slate-500">{register?"Join us for a smarter shopping experience.":"Sign in to continue shopping."}</p><div className="mt-7 grid gap-4">{register&&<input className="input" placeholder="Full name" required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>}<input className="input" type="email" placeholder="Email address" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><input className="input" type="password" minLength="8" placeholder="Password (8+ characters)" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></div><button disabled={busy} className="btn-primary mt-6 w-full rounded-xl py-3.5">{busy?"Please wait…":register?"Create account":"Sign in"}</button><p className="mt-6 text-center text-sm text-slate-500">{register?"Already have an account?":"New to ElectroMart?"} <Link className="font-bold text-cyan-300" to={register?"/login":"/register"}>{register?"Sign in":"Create account"}</Link></p></form></main>;
}
