import Link from "next/link";
import { Phone, Mail, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#1A1A1A] text-white">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12 py-10 md:py-14 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10 lg:gap-12 mb-10 md:mb-14">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div
              className="text-[22px] md:text-[24px] mb-3 md:mb-4"
              style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
            >
              Anex<span className="text-[#8BA99C]">Car</span>
            </div>
            <p
              className="text-[13px] md:text-[14px] text-white/50 leading-[1.7] max-w-[260px]"
              style={{ fontWeight: 300 }}
            >
              Premium car rental across Turkey&apos;s most beautiful
              destinations.
            </p>
          </div>

          {/* Destinations */}
          <div>
            <h4
              className="text-[12px] md:text-[13px] text-white/40 mb-4 md:mb-5"
              style={{ fontWeight: 400, letterSpacing: "0.05em" }}
            >
              DESTINATIONS
            </h4>
            <ul className="space-y-2.5 md:space-y-3">
              {["Antalya", "Istanbul", "Cappadocia", "Bodrum"].map((d) => (
                <li key={d}>
                  <Link
                    href="/search"
                    className="text-[13px] md:text-[14px] text-white/60 hover:text-white transition-colors"
                    style={{ fontWeight: 300 }}
                  >
                    {d}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4
              className="text-[12px] md:text-[13px] text-white/40 mb-4 md:mb-5"
              style={{ fontWeight: 400, letterSpacing: "0.05em" }}
            >
              COMPANY
            </h4>
            <ul className="space-y-2.5 md:space-y-3">
              {[
                { label: "About Us", href: "/" },
                { label: "Agent Portal", href: "/b2b" },
                { label: "Terms & Conditions", href: "/" },
                { label: "Privacy Policy", href: "/" },
              ].map(({ label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="text-[13px] md:text-[14px] text-white/60 hover:text-white transition-colors"
                    style={{ fontWeight: 300 }}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4
              className="text-[12px] md:text-[13px] text-white/40 mb-4 md:mb-5"
              style={{ fontWeight: 400, letterSpacing: "0.05em" }}
            >
              CONTACT
            </h4>
            <ul className="space-y-3 md:space-y-4">
              <li className="flex items-start gap-2.5">
                <Phone
                  className="w-4 h-4 text-white/40 mt-0.5 flex-shrink-0"
                  strokeWidth={1.5}
                />
                <span
                  className="text-[13px] md:text-[14px] text-white/60"
                  style={{ fontWeight: 300 }}
                >
                  +90 242 123 4567
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail
                  className="w-4 h-4 text-white/40 mt-0.5 flex-shrink-0"
                  strokeWidth={1.5}
                />
                <span
                  className="text-[13px] md:text-[14px] text-white/60"
                  style={{ fontWeight: 300 }}
                >
                  info@anexcar.com
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="w-4 h-4 text-white/40 mt-0.5 flex-shrink-0"
                  strokeWidth={1.5}
                />
                <span
                  className="text-[13px] md:text-[14px] text-white/60 leading-[1.6]"
                  style={{ fontWeight: 300 }}
                >
                  Antalya, Turkey
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 md:pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-3">
          <p
            className="text-[12px] md:text-[13px] text-white/30"
            style={{ fontWeight: 300 }}
          >
            © 2026 AnexCar. All rights reserved.
          </p>
          <p
            className="text-[11px] md:text-[12px] text-white/20"
            style={{ fontWeight: 300 }}
          >
            Powered by Everytours Mobility
          </p>
        </div>
      </div>
    </footer>
  );
}
