import { Routes,Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AnimatePresence } from "framer-motion";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Auth from "./pages/Auth";
import Orders from "./pages/Orders";
import Admin from "./pages/Admin";
import PaymentResult from "./pages/PaymentResult";

export default function App(){return <><Toaster position="top-right" toastOptions={{style:{background:"#13263b",color:"#eff6ff",border:"1px solid #29425c"}}}/><Navbar/><AnimatePresence mode="wait"><Routes><Route path="/" element={<Home/>}/><Route path="/products" element={<Products/>}/><Route path="/product/:id" element={<ProductDetails/>}/><Route path="/cart" element={<Cart/>}/><Route path="/login" element={<Auth/>}/><Route path="/register" element={<Auth register/>}/><Route path="/checkout" element={<ProtectedRoute><Checkout/></ProtectedRoute>}/><Route path="/payment/result" element={<PaymentResult/>}/><Route path="/orders" element={<ProtectedRoute><Orders/></ProtectedRoute>}/><Route path="/admin" element={<ProtectedRoute admin><Admin/></ProtectedRoute>}/><Route path="*" element={<div className="container-x py-32 text-center"><h1 className="display text-4xl font-extrabold">Page not found</h1><a className="mt-4 inline-block text-cyan-300" href="/">Return home</a></div>}/></Routes></AnimatePresence><Footer/></>}
