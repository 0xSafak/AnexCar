"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  CheckCircle,
  Download,
  Mail,
  Calendar,
  MapPin,
  User,
  Phone,
  QrCode,
  ArrowRight,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const bookingRef = "EMB-2026-AXC4521";

export default function Confirmation() {
  return (
    <>
      <Header />
      <div className="pt-20 min-h-screen bg-white">
        {/* Success Header */}
        <div className="bg-gradient-to-b from-[#2B4C3F]/5 to-white border-b border-black/5 py-8 md:py-12 lg:py-16">
          <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-12 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, type: "spring" }}
              className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 md:mb-6 bg-[#2B4C3F] rounded-full flex items-center justify-center"
            >
              <CheckCircle className="w-8 h-8 md:w-10 md:h-10 text-white" strokeWidth={1.5} />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-[32px] sm:text-[38px] md:text-[48px] mb-3 md:mb-4"
              style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
            >
              Booking Confirmed
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-[14px] md:text-[16px] text-[#6B7280] mb-5 md:mb-8 px-4"
              style={{ fontWeight: 300 }}
            >
              Your reservation has been confirmed and a voucher has been sent to your email
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="inline-flex items-center gap-2 md:gap-3 px-4 md:px-6 py-2.5 md:py-3 bg-white rounded-lg border border-black/8"
            >
              <span className="text-[11px] md:text-[13px] text-[#6B7280]" style={{ fontWeight: 300 }}>
                Booking Reference
              </span>
              <span className="text-[15px] md:text-[18px]" style={{ fontWeight: 400, letterSpacing: "-0.02em" }}>
                {bookingRef}
              </span>
            </motion.div>
          </div>
        </div>

        {/* Voucher & Details */}
        <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-12 py-6 md:py-8 lg:py-12">
          {/* Digital Voucher */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="bg-white border border-black/8 rounded-xl md:rounded-2xl overflow-hidden mb-5 md:mb-6 lg:mb-8 shadow-[0_2px_16px_rgba(0,0,0,0.04)]"
          >
            {/* Voucher Header */}
            <div className="bg-gradient-to-r from-[#1A1A1A] to-[#2B4C3F] text-white p-5 md:p-6 lg:p-8">
              <div className="flex items-start justify-between mb-4 md:mb-5 lg:mb-6">
                <div>
                  <div className="text-[22px] md:text-[24px] lg:text-[28px] mb-1 md:mb-2" style={{ fontWeight: 300, letterSpacing: "-0.03em" }}>
                    Anex<span className="opacity-80">Car</span>
                  </div>
                  <p className="text-[11px] md:text-[13px] opacity-70" style={{ fontWeight: 300, letterSpacing: "-0.01em" }}>
                    Digital Rental Voucher
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] md:text-[12px] opacity-70 mb-0.5 md:mb-1" style={{ fontWeight: 300 }}>REF</p>
                  <p className="text-[13px] md:text-[15px] lg:text-[16px]" style={{ fontWeight: 400, letterSpacing: "-0.01em" }}>
                    {bookingRef}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 md:gap-5 lg:gap-6">
                <div>
                  <p className="text-[10px] md:text-[12px] opacity-70 mb-0.5 md:mb-1" style={{ fontWeight: 300, letterSpacing: "-0.01em" }}>VEHICLE</p>
                  <p className="text-[13px] md:text-[14px] lg:text-[15px]" style={{ fontWeight: 400, letterSpacing: "-0.01em" }}>Mercedes C-Class</p>
                </div>
                <div>
                  <p className="text-[10px] md:text-[12px] opacity-70 mb-0.5 md:mb-1" style={{ fontWeight: 300 }}>CATEGORY</p>
                  <p className="text-[13px] md:text-[14px] lg:text-[15px]" style={{ fontWeight: 400 }}>Luxury</p>
                </div>
              </div>
            </div>

            {/* Voucher Body */}
            <div className="p-5 md:p-6 lg:p-8">
              <div className="grid grid-cols-1 md:grid-cols-[1fr,auto] gap-6 md:gap-8">
                <div className="space-y-4 md:space-y-5 lg:space-y-6">
                  {/* Rental Details */}
                  <div>
                    <h3 className="text-[12px] md:text-[14px] text-[#6B7280] mb-3 md:mb-4" style={{ fontWeight: 400, letterSpacing: "-0.01em" }}>
                      RENTAL DETAILS
                    </h3>
                    <div className="space-y-3 md:space-y-4">
                      {[
                        { icon: Calendar, label: "Pickup", value: "Tuesday, April 15, 2026 at 10:00" },
                        { icon: MapPin, label: "Pickup Location", value: "Antalya Airport (AYT)\nEnterprise Desk, Terminal 1" },
                        { icon: Calendar, label: "Return", value: "Tuesday, April 22, 2026 at 10:00" },
                      ].map((item, idx) => (
                        <div key={idx} className="flex items-start gap-2.5 md:gap-3">
                          <item.icon className="w-4 md:w-5 h-4 md:h-5 text-[#2B4C3F] mt-0.5 flex-shrink-0" strokeWidth={1.5} />
                          <div>
                            <p className="text-[14px] md:text-[15px] mb-0.5 md:mb-1" style={{ fontWeight: 400 }}>{item.label}</p>
                            <p className="text-[13px] md:text-[14px] text-[#6B7280] leading-[1.6]" style={{ fontWeight: 300 }}>
                              {item.value}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Driver Info */}
                  <div className="pt-4 md:pt-5 lg:pt-6 border-t border-black/5">
                    <h3 className="text-[12px] md:text-[14px] text-[#6B7280] mb-3 md:mb-4" style={{ fontWeight: 400, letterSpacing: "-0.01em" }}>
                      DRIVER INFORMATION
                    </h3>
                    <div className="space-y-2.5 md:space-y-3">
                      {[
                        { icon: User, text: "John Doe" },
                        { icon: Mail, text: "john.doe@example.com" },
                        { icon: Phone, text: "+90 555 123 4567" },
                      ].map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2.5 md:gap-3">
                          <item.icon className="w-4 md:w-5 h-4 md:h-5 text-[#6B7280]" strokeWidth={1.5} />
                          <p className="text-[13px] md:text-[14px]" style={{ fontWeight: 300 }}>{item.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Payment Summary */}
                  <div className="pt-4 md:pt-5 lg:pt-6 border-t border-black/5">
                    <h3 className="text-[12px] md:text-[14px] text-[#6B7280] mb-3 md:mb-4" style={{ fontWeight: 400, letterSpacing: "-0.01em" }}>
                      PAYMENT SUMMARY
                    </h3>
                    <div className="space-y-2 mb-3 md:mb-4">
                      <div className="flex justify-between text-[13px] md:text-[14px] gap-3">
                        <span className="text-[#6B7280]" style={{ fontWeight: 300 }}>Vehicle rental (7 days)</span>
                        <span style={{ fontWeight: 400 }}>₺6,650</span>
                      </div>
                      <div className="flex justify-between text-[13px] md:text-[14px] gap-3">
                        <span className="text-[#6B7280]" style={{ fontWeight: 300 }}>GPS Navigation</span>
                        <span style={{ fontWeight: 400 }}>₺56</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-baseline pt-3 border-t border-black/10">
                      <span className="text-[14px] md:text-[15px]" style={{ fontWeight: 400 }}>Total Paid</span>
                      <span className="text-[20px] md:text-[22px] lg:text-[24px]" style={{ fontWeight: 300, letterSpacing: "-0.02em" }}>₺6,706</span>
                    </div>
                  </div>
                </div>

                {/* QR Code */}
                <div className="flex flex-col items-center justify-center p-5 md:p-6 bg-[#F9FAFB] rounded-xl border border-black/5">
                  <div className="w-40 h-40 md:w-48 md:h-48 bg-white rounded-lg p-3 md:p-4 mb-3 md:mb-4 flex items-center justify-center border border-black/10">
                    <QrCode className="w-full h-full text-[#1A1A1A]" strokeWidth={1} />
                  </div>
                  <p className="text-[11px] md:text-[12px] text-[#6B7280] text-center" style={{ fontWeight: 300 }}>
                    Scan at pickup counter
                  </p>
                </div>
              </div>
            </div>

            {/* Voucher Footer */}
            <div className="bg-[#F9FAFB] px-4 sm:px-6 md:px-8 py-4 md:py-5 lg:py-6 border-t border-black/5">
              <div className="flex flex-col md:flex-row items-center justify-between gap-3 md:gap-4">
                <p className="text-[12px] md:text-[13px] text-[#6B7280] text-center md:text-left" style={{ fontWeight: 300 }}>
                  Please present this voucher and your driver&apos;s license at pickup
                </p>
                <div className="flex flex-wrap justify-center gap-2 md:gap-3">
                  <button className="flex items-center gap-1.5 md:gap-2 px-4 md:px-5 py-2 md:py-2.5 bg-white border border-black/10 rounded-lg hover:border-[#2B4C3F] transition-all text-[13px] md:text-[14px]" style={{ fontWeight: 400 }}>
                    <Download className="w-3.5 md:w-4 h-3.5 md:h-4" strokeWidth={1.5} />
                    <span className="hidden sm:inline">Download PDF</span>
                    <span className="sm:hidden">PDF</span>
                  </button>
                  <button className="flex items-center gap-1.5 md:gap-2 px-4 md:px-5 py-2 md:py-2.5 bg-white border border-black/10 rounded-lg hover:border-[#2B4C3F] transition-all text-[13px] md:text-[14px]" style={{ fontWeight: 400 }}>
                    <Mail className="w-3.5 md:w-4 h-3.5 md:h-4" strokeWidth={1.5} />
                    <span className="hidden sm:inline">Email Copy</span>
                    <span className="sm:hidden">Email</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Important Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="bg-[#F9FAFB] rounded-lg md:rounded-xl p-5 md:p-6 lg:p-8 border border-black/5 mb-5 md:mb-6 lg:mb-8"
          >
            <h3 className="text-[16px] md:text-[18px] mb-3 md:mb-4" style={{ fontWeight: 400, letterSpacing: "-0.02em" }}>
              Important Information
            </h3>
            <ul className="space-y-2.5 md:space-y-3 text-[13px] md:text-[14px] text-[#6B7280]" style={{ fontWeight: 300 }}>
              {[
                "Please arrive at least 30 minutes before your scheduled pickup time",
                "Valid driver's license and credit card required at pickup",
                "Free cancellation available up to 48 hours before pickup",
                "For assistance, contact our 24/7 support: +90 242 123 4567",
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 md:gap-3">
                  <CheckCircle className="w-4 md:w-5 h-4 md:h-5 text-[#2B4C3F] flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center"
          >
            <Link
              href="/"
              className="flex items-center justify-center gap-2 px-6 md:px-8 py-3.5 md:py-4 bg-[#1A1A1A] hover:bg-[#2B4C3F] text-white rounded-lg transition-colors text-[14px] md:text-[15px]"
              style={{ fontWeight: 400 }}
            >
              Book Another Vehicle
              <ArrowRight className="w-4 md:w-5 h-4 md:h-5" strokeWidth={1.5} />
            </Link>
            <button
              className="px-6 md:px-8 py-3.5 md:py-4 bg-white border border-black/10 rounded-lg hover:border-[#2B4C3F] transition-all text-[14px] md:text-[15px]"
              style={{ fontWeight: 400 }}
            >
              Manage Booking
            </button>
          </motion.div>
        </div>
      </div>
      <Footer />
    </>
  );
}
