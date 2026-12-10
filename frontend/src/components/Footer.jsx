import { Link } from "react-router-dom";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="print:hidden mt-16 bg-brand-600 text-brand-100">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo variant="reversed" size="md" tagline />
          <p className="mt-5 text-sm text-brand-200">
            A modern online store built on MongoDB. Electronics, fashion, home, groceries, sports and much more in one place.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent-400">Shop</h4>
          <ul className="space-y-2 text-sm">
            {["Electronics", "Clothing", "Home", "Books", "Beauty", "Accessories", "Sports", "Groceries", "Furniture"].map((c) => (
              <li key={c}>
                <Link to={"/products?category=" + c} className="hover:text-accent-300">
                  {c}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent-400">Account</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/login" className="hover:text-accent-300">Login</Link></li>
            <li><Link to="/register" className="hover:text-accent-300">Create account</Link></li>
            <li><Link to="/register?type=seller" className="hover:text-accent-300">Become a seller</Link></li>
            <li><Link to="/orders" className="hover:text-accent-300">My orders</Link></li>
            <li><Link to="/wishlist" className="hover:text-accent-300">Wishlist</Link></li>
            <li><Link to="/contact" className="hover:text-accent-300">Contact us</Link></li>
            <li><Link to="/about" className="hover:text-accent-300">About ELVORA</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent-400">About this project</h4>
          <p className="text-sm text-brand-200">
            ADBMS semester project. Payments are demo payments and no real money is used.
          </p>
          <h4 className="mb-2 mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-accent-400">We accept</h4>
          <div className="flex flex-wrap gap-2">
            {["Cash on delivery", "Visa / Mastercard", "JazzCash", "Easypaisa"].map((m) => (
              <span key={m} className="rounded-md border border-white/15 bg-white/5 px-2 py-1 text-xs text-brand-100">{m}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-brand-300">
        © {new Date().getFullYear()} ELVORA. University project.
      </div>
    </footer>
  );
}
