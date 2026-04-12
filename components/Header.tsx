"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, Globe, User, Menu, X } from "lucide-react";

export default function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-[#E5E7EB]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link
            href="/"
            className="flex items-center gap-3"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div
              className="text-[22px] md:text-[26px]"
              style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
            >
              Anex<span className="text-[#2B4C3F]">Car</span>
            </div>
          </Link>

          <nav
            className="hidden md:flex items-center gap-10"
            style={{ fontWeight: 300 }}
          >
            <Link
              href="/search"
              className="text-[14px] hover:text-[#2B4C3F] transition-colors"
              style={{ letterSpacing: "-0.03em" }}
            >
              Rentals
            </Link>
            <a
              href="#destinations"
              className="text-[14px] hover:text-[#2B4C3F] transition-colors"
              style={{ letterSpacing: "-0.03em" }}
            >
              Destinations
            </a>
            <Link
              href="/b2b"
              className="text-[14px] hover:text-[#2B4C3F] transition-colors"
              style={{ letterSpacing: "-0.03em" }}
            >
              Agent Portal
            </Link>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <a
              href="tel:+902421234567"
              className="hidden lg:flex items-center gap-2 text-[13px] hover:text-[#2B4C3F] transition-colors"
              style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
            >
              <Phone className="w-4 h-4" strokeWidth={1.5} />
              +90 242 123 4567
            </a>
            <button
              className="flex items-center gap-2 text-[13px] hover:text-[#2B4C3F] transition-colors"
              style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
            >
              <Globe className="w-4 h-4" strokeWidth={1.5} />
              EN
            </button>
            <button
              className="flex items-center gap-2 px-5 py-2 bg-[#1A1A1A] text-white rounded-full hover:bg-[#2B4C3F] transition-colors text-[13px]"
              style={{ fontWeight: 400, letterSpacing: "-0.03em" }}
            >
              <User className="w-4 h-4" strokeWidth={1.5} />
              Sign In
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 -mr-2 text-[#1A1A1A]"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" strokeWidth={1.5} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-[#E5E7EB]">
          <div className="px-4 py-4 space-y-1">
            <Link
              href="/search"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-3 text-[15px] text-[#1A1A1A] hover:bg-[#F9FAFB] rounded-lg transition-colors"
              style={{ fontWeight: 300, letterSpacing: "-0.02em" }}
            >
              Rentals
            </Link>
            <Link
              href="/b2b"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-3 text-[15px] text-[#1A1A1A] hover:bg-[#F9FAFB] rounded-lg transition-colors"
              style={{ fontWeight: 300, letterSpacing: "-0.02em" }}
            >
              Agent Portal
            </Link>
            <div className="pt-3 mt-2 border-t border-[#E5E7EB] space-y-1">
              <a
                href="tel:+902421234567"
                className="flex items-center gap-2.5 px-3 py-3 text-[14px] text-[#6B7280] hover:bg-[#F9FAFB] rounded-lg"
                style={{ fontWeight: 300 }}
              >
                <Phone className="w-4 h-4" strokeWidth={1.5} />
                +90 242 123 4567
              </a>
              <button
                className="flex items-center gap-2.5 px-3 py-3 text-[14px] text-[#6B7280] hover:bg-[#F9FAFB] rounded-lg w-full"
                style={{ fontWeight: 300 }}
              >
                <Globe className="w-4 h-4" strokeWidth={1.5} />
                English
              </button>
            </div>
            <div className="pt-3">
              <button
                className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-[#1A1A1A] text-white rounded-full hover:bg-[#2B4C3F] transition-colors text-[14px]"
                style={{ fontWeight: 400 }}
              >
                <User className="w-4 h-4" strokeWidth={1.5} />
                Sign In
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
