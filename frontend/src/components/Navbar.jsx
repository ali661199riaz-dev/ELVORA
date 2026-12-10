import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Flame, Heart, Home, LayoutDashboard, LogOut, Package, ShoppingCart, Store, User, UserCog } from "lucide-react";
import SearchBox from "./SearchBox";
import Logo from "./Logo";
import { useUi } from "../context/UiContext";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { CATEGORY_THEME } from "../utils";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart, clear } = useCart();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const activeCategory = pathname === "/products" ? new URLSearchParams(search).get("category") || "" : null;
  // Login and Sign up already have a Customer / Seller switch, so the seller button is not needed there
  const onAuthPage = pathname === "/login" || pathname === "/register";
  const ui = useUi();
  const { count: wishCount } = useWishlist();
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onClick = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenu(false);
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const onLogout = () => {
    logout();
    clear();
    navigate("/");
  };

  const link = ({ isActive }) =>
    "rounded-lg px-3 py-2 text-sm font-medium transition " +
    (isActive ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-100");

  return (
    <header className="print:hidden sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link to="/" className="flex items-center" aria-label="ELVORA home">
          <Logo size="md" />
        </Link>

        <SearchBox />

        <nav className="ml-auto flex items-center gap-1">
          <NavLink to="/" end className={link}>
            <span className="inline-flex items-center gap-1">
              <Home className="h-4 w-4" /> <span className="hidden sm:inline">Home</span>
            </span>
          </NavLink>
          <NavLink to="/products" className={link}>
            Shop
          </NavLink>
          <NavLink to="/contact" className={link + " hidden sm:inline-block"}>
            Contact
          </NavLink>
          {!user && !onAuthPage && (
            <Link
              to="/register?type=seller"
              className="group mx-1 hidden items-center gap-1.5 rounded-full border border-accent-400 bg-accent-50 px-3 py-1.5 text-sm font-semibold text-accent-800 transition hover:bg-accent-400 hover:text-brand-800 lg:inline-flex"
            >
              <Store className="h-4 w-4 transition group-hover:-rotate-12" /> Sell on ELVORA
            </Link>
          )}
          {user && user.role === "customer" && (
            <NavLink to="/orders" className={link}>
              <span className="inline-flex items-center gap-1">
                <Package className="h-4 w-4" /> Orders
              </span>
            </NavLink>
          )}
          {user && user.role === "seller" && (
            <NavLink to="/seller" className={link}>
              <span className="inline-flex items-center gap-1">
                <Store className="h-4 w-4" /> My Shop
              </span>
            </NavLink>
          )}
          {user && user.role === "admin" && (
            <NavLink to="/admin" className={link}>
              <span className="inline-flex items-center gap-1">
                <LayoutDashboard className="h-4 w-4" /> Admin
              </span>
            </NavLink>
          )}

          {(!user || user.role === "customer") && (
            <>
              {user && (
                <Link to="/wishlist" className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100" aria-label="Wishlist">
                  <Heart className="h-5 w-5" />
                  {wishCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">
                      {wishCount}
                    </span>
                  )}
                </Link>
              )}
              <button onClick={() => ui.setCartOpen(true)} className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100" aria-label="Cart">
                <ShoppingCart className="h-5 w-5" />
                {cart.count > 0 && (
                  <span key={cart.count} className="anim-bump absolute -right-0.5 -top-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-accent-400 px-1 text-[11px] font-bold text-brand-700">
                    {cart.count}
                  </span>
                )}
              </button>
            </>
          )}

          {user ? (
            <div className="relative ml-2 border-l border-slate-200 pl-3" ref={menuRef}>
              <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 rounded-lg px-1 py-1 hover:bg-slate-100">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden text-left leading-tight sm:block">
                  <span className="block max-w-[8rem] truncate text-sm font-semibold text-slate-800">{user.name}</span>
                  <span className="block text-xs capitalize text-slate-500">{user.role}</span>
                </span>
              </button>
              {menu && (
                <div className="anim-pop absolute right-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 text-sm shadow-xl" onClick={() => setMenu(false)}>
                  <Link to="/account" className="flex items-center gap-2 px-4 py-2.5 text-slate-700 hover:bg-slate-50"><UserCog className="h-4 w-4" /> My account</Link>
                  {user.role === "customer" && <Link to="/orders" className="flex items-center gap-2 px-4 py-2.5 text-slate-700 hover:bg-slate-50"><Package className="h-4 w-4" /> My orders</Link>}
                  {user.role === "customer" && <Link to="/wishlist" className="flex items-center gap-2 px-4 py-2.5 text-slate-700 hover:bg-slate-50"><Heart className="h-4 w-4" /> Wishlist</Link>}
                  <button onClick={onLogout} className="flex w-full items-center gap-2 border-t border-slate-100 px-4 py-2.5 text-left text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" /> Log out</button>
                </div>
              )}
            </div>
          ) : (
            <div className="ml-2 flex items-center gap-2">
              <Link to="/login" className="btn-outline btn-sm">
                <User className="h-4 w-4" /> Login
              </Link>
              <Link to="/register" className="btn-primary btn-sm hidden sm:inline-flex">
                Sign up
              </Link>
            </div>
          )}
        </nav>
      </div>

      {/* Category bar: only inside the shop (scrolls sideways on phones) */}
      {activeCategory !== null && (
      <div className="border-t border-slate-100 bg-white">
        <div className="no-scrollbar mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-1.5 text-sm">
          <Link to="/products" className={"shrink-0 rounded-full px-3 py-1.5 font-semibold transition " + (activeCategory === "" ? "bg-brand-600 text-white" : "text-brand-700 hover:bg-brand-50")}>
            All categories
          </Link>
          {Object.keys(CATEGORY_THEME).map((c) => (
            <Link
              key={c}
              to={"/products?category=" + encodeURIComponent(c)}
              className={"shrink-0 rounded-full px-3 py-1.5 transition " + (activeCategory === c ? "bg-brand-600 font-semibold text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900")}
            >
              <span className="mr-1" aria-hidden="true">{CATEGORY_THEME[c].emoji}</span>
              {c}
            </Link>
          ))}
          <Link to="/products?sort=discount" className="ml-auto shrink-0 rounded-full px-3 py-1.5 font-semibold text-rose-600 hover:bg-rose-50">
            <Flame className="mr-1 inline h-4 w-4" />Deals
          </Link>
        </div>
      </div>
      )}
    </header>
  );
}
