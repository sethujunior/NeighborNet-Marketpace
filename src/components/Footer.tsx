import { Link } from "@tanstack/react-router";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-20 bg-primary text-primary-foreground">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo light />
          <p className="text-sm text-primary-foreground/70">
            Your community. Your marketplace. Buy, sell and connect with students, vendors and
            residents near you.
          </p>
        </div>
        <div>
          <h4 className="mb-4 font-semibold">Explore</h4>
          <ul className="space-y-2 text-sm text-primary-foreground/70">
            <li>
              <Link to="/marketplace" className="hover:text-secondary">
                Marketplace
              </Link>
            </li>
            <li>
              <Link to="/categories" className="hover:text-secondary">
                Categories
              </Link>
            </li>
            <li>
              <Link to="/community" className="hover:text-secondary">
                Community
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-secondary">
                About us
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 font-semibold">Sell</h4>
          <ul className="space-y-2 text-sm text-primary-foreground/70">
            <li>
              <Link to="/register" className="hover:text-secondary">
                Create an account
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:text-secondary">
                Manage listings
              </Link>
            </li>
            <li>
              <Link to="/vendor" className="hover:text-secondary">
                Vendor dashboard
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 font-semibold">Contact</h4>
          <ul className="space-y-2 text-sm text-primary-foreground/70">
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              hello@neighbournet.co.za
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              +27 21 000 0000
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Cape Town, South Africa
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-primary-foreground/10">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-primary-foreground/60 sm:flex-row">
          <span>© 2026 NeighbourNet Marketplace. Final-year project.</span>
          <span>Prices shown in South African Rand (ZAR).</span>
        </div>
      </div>
    </footer>
  );
}
