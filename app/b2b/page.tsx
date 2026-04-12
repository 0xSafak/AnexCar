"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  User,
  TrendingUp,
  Wallet,
  Calendar,
  Filter,
  Download,
  Search,
  CheckCircle,
  Clock,
  XCircle,
  MapPin,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const bookings = [
  { id: "AXC-2026-4521", customer: "Mehmet Yılmaz", vehicle: "Mercedes C-Class", pickup: "Antalya Airport (AYT)", dates: "Apr 15 - Apr 22", total: "₺665", commission: "₺66.50", status: "Confirmed", statusColor: "text-[#2B4C3F]" },
  { id: "AXC-2026-4520", customer: "Ayşe Demir", vehicle: "Renault Clio", pickup: "Göreme Center", dates: "Apr 12 - Apr 18", total: "₺252", commission: "₺25.20", status: "Confirmed", statusColor: "text-[#2B4C3F]" },
  { id: "AXC-2026-4519", customer: "Can Öztürk", vehicle: "Peugeot 2008 SUV", pickup: "Istanbul Airport (IST)", dates: "Apr 20 - Apr 25", total: "₺290", commission: "₺29.00", status: "Pending", statusColor: "text-[#D97706]" },
  { id: "AXC-2026-4518", customer: "Zeynep Aydın", vehicle: "VW Passat", pickup: "Antalya Center", dates: "Apr 8 - Apr 15", total: "₺476", commission: "₺47.60", status: "Confirmed", statusColor: "text-[#2B4C3F]" },
  { id: "AXC-2026-4517", customer: "Emre Kaya", vehicle: "Fiat Egea", pickup: "Lara Beach", dates: "Apr 10 - Apr 12", total: "₺70", commission: "₺7.00", status: "Cancelled", statusColor: "text-[#DC2626]" },
];

const currentBalance = 1247.80;
const upcomingCommission = 168.30;
const targetCommission = 2000;
const progressPercent = ((currentBalance + upcomingCommission) / targetCommission) * 100;

export default function B2BDashboard() {
  const router = useRouter();
  const [dateFilter, setDateFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [pickupLocation, setPickupLocation] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [showNetRate, setShowNetRate] = useState(false);

  return (
    <>
      <Header />
      <div className="pt-16 md:pt-20 min-h-screen bg-[#F9FAFB]">
        {/* Dashboard Header */}
        <div className="bg-white border-b border-[#E5E7EB]">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12 py-5 md:py-6 lg:py-8">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 md:gap-6">
              <div>
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="text-[26px] sm:text-[30px] md:text-[36px] mb-1.5 md:mb-2"
                  style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
                >
                  Agent Dashboard
                </motion.h1>
                <p className="text-[13px] md:text-[15px] text-[#6B7280] leading-[1.6]" style={{ fontWeight: 300, letterSpacing: "-0.01em" }}>
                  Manage your bookings and track commissions
                </p>
              </div>

              <div className="flex items-center gap-3 md:gap-6 flex-wrap">
                {/* Net Rate Toggle */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                  className="flex items-center gap-2.5 md:gap-3 bg-white px-3 md:px-5 py-2 md:py-3 rounded-full border border-[#E5E7EB]"
                >
                  <span className="text-[12px] md:text-[13px] text-[#6B7280]" style={{ fontWeight: 300, letterSpacing: "-0.03em" }}>
                    {showNetRate ? "Net Rate" : "Retail Price"}
                  </span>
                  <button
                    onClick={() => setShowNetRate(!showNetRate)}
                    className={`relative w-12 h-6 rounded-full transition-colors ${showNetRate ? "bg-[#2B4C3F]" : "bg-[#E5E7EB]"}`}
                    aria-label="Toggle rate view"
                  >
                    <div
                      className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform shadow-sm ${showNetRate ? "translate-x-[26px]" : "translate-x-0.5"}`}
                    />
                  </button>
                </motion.div>

                {/* Agent Profile */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.15 }}
                  className="hidden sm:flex items-center gap-3 md:gap-4 bg-white px-4 md:px-6 py-2.5 md:py-4 rounded-full border border-[#E5E7EB]"
                >
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-[#2B4C3F] rounded-full flex items-center justify-center">
                    <User className="w-4 md:w-5 h-4 md:h-5 text-white" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="text-[13px] md:text-[14px] mb-0.5" style={{ fontWeight: 400, letterSpacing: "-0.03em" }}>Ahmet Çelik</p>
                    <p className="text-[11px] md:text-[12px] text-[#6B7280]" style={{ fontWeight: 300, letterSpacing: "-0.03em" }}>
                      Premium Agent · ID: AG-2143
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12 py-8 md:py-12">
          {/* Commission Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 md:mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="lg:col-span-2 bg-white rounded-xl p-6 md:p-8 border border-[#E5E7EB] shadow-[0_2px_16px_rgba(0,0,0,0.03)]"
            >
              <div className="flex items-start justify-between mb-6 md:mb-8">
                <div>
                  <h2 className="text-[20px] md:text-[24px] mb-2" style={{ fontWeight: 400, letterSpacing: "-0.02em" }}>
                    Commission Overview
                  </h2>
                  <p className="text-[14px] text-[#6B7280] leading-[1.6]" style={{ fontWeight: 300, letterSpacing: "-0.01em" }}>
                    April 2026 Performance
                  </p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-[#F9FAFB] rounded-lg">
                  <TrendingUp className="w-4 h-4 text-[#2B4C3F]" strokeWidth={1.5} />
                  <span className="text-[13px]" style={{ fontWeight: 400, letterSpacing: "-0.01em" }}>+12.4%</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 md:gap-8 mb-6 md:mb-8">
                <div>
                  <p className="text-[13px] text-[#6B7280] mb-2" style={{ fontWeight: 300, letterSpacing: "-0.01em" }}>
                    Current Credit Balance
                  </p>
                  <p className="text-[36px] md:text-[42px]" style={{ fontWeight: 300, letterSpacing: "-0.03em" }}>
                    ₺{currentBalance.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-[13px] text-[#6B7280] mb-2" style={{ fontWeight: 300, letterSpacing: "-0.01em" }}>
                    Upcoming Commission
                  </p>
                  <p className="text-[36px] md:text-[42px] text-[#2B4C3F]" style={{ fontWeight: 300, letterSpacing: "-0.03em" }}>
                    ₺{upcomingCommission.toFixed(2)}
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between items-baseline mb-3">
                  <p className="text-[13px] text-[#6B7280]" style={{ fontWeight: 300, letterSpacing: "-0.01em" }}>
                    Progress to Monthly Target
                  </p>
                  <p className="text-[14px]" style={{ fontWeight: 400, letterSpacing: "-0.01em" }}>
                    {progressPercent.toFixed(0)}% of ₺{targetCommission}
                  </p>
                </div>
                <div className="h-3 bg-[#F9FAFB] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
                    className="h-full bg-gradient-to-r from-[#2B4C3F] to-[#4B6B5E] rounded-full"
                  />
                </div>
              </div>

              <p className="text-[13px] text-[#6B7280]" style={{ fontWeight: 300, letterSpacing: "-0.01em" }}>
                ₺{(targetCommission - currentBalance - upcomingCommission).toFixed(2)} remaining to reach monthly target
              </p>
            </motion.div>

            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="bg-white rounded-xl p-6 md:p-8 border border-[#E5E7EB] shadow-[0_2px_16px_rgba(0,0,0,0.03)]"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-[#F9FAFB] rounded-lg flex items-center justify-center">
                  <Wallet className="w-5 h-5 text-[#2B4C3F]" strokeWidth={1.5} />
                </div>
                <h3 className="text-[18px]" style={{ fontWeight: 400, letterSpacing: "-0.02em" }}>
                  Quick Stats
                </h3>
              </div>

              <div className="space-y-6">
                {[
                  { label: "Total Bookings (Apr)", value: "47", color: "" },
                  { label: "Avg. Commission", value: "₺31.20", color: "" },
                  { label: "Conversion Rate", value: "68%", color: "text-[#2B4C3F]" },
                ].map((stat, idx) => (
                  <div key={idx} className={idx > 0 ? "pt-4 md:pt-5 border-t border-[#E5E7EB]" : ""}>
                    <p className="text-[13px] text-[#6B7280] mb-1.5" style={{ fontWeight: 300, letterSpacing: "-0.01em" }}>
                      {stat.label}
                    </p>
                    <p className={`text-[28px] ${stat.color}`} style={{ fontWeight: 300, letterSpacing: "-0.02em" }}>
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Quick Booking Widget */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="bg-white rounded-xl p-6 md:p-8 border border-[#E5E7EB] shadow-[0_2px_16px_rgba(0,0,0,0.03)] mb-8 md:mb-12"
          >
            <h2 className="text-[20px] md:text-[24px] mb-6" style={{ fontWeight: 400, letterSpacing: "-0.02em" }}>
              Quick Booking
            </h2>

            <form onSubmit={(e) => { e.preventDefault(); router.push("/search"); }}>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[13px] mb-2.5" style={{ fontWeight: 400, letterSpacing: "-0.01em" }}>PICKUP LOCATION</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B7280]" strokeWidth={1.5} />
                    <select
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#2B4C3F] transition-colors text-[14px] appearance-none"
                      style={{ fontWeight: 300, letterSpacing: "-0.01em" }}
                    >
                      <option value="">Select location</option>
                      <option value="antalya-airport">Antalya Airport (AYT)</option>
                      <option value="antalya-center">Antalya Center</option>
                      <option value="goreme">Göreme Center</option>
                      <option value="istanbul-airport">Istanbul Airport (IST)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] mb-2.5" style={{ fontWeight: 400, letterSpacing: "-0.01em" }}>PICKUP DATE</label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B7280]" strokeWidth={1.5} />
                    <input type="date" value={pickupDate} onChange={(e) => setPickupDate(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#2B4C3F] transition-colors text-[14px]" style={{ fontWeight: 300 }} />
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] mb-2.5" style={{ fontWeight: 400, letterSpacing: "-0.01em" }}>RETURN DATE</label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B7280]" strokeWidth={1.5} />
                    <input type="date" value={returnDate} onChange={(e) => setReturnDate(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#2B4C3F] transition-colors text-[14px]" style={{ fontWeight: 300 }} />
                  </div>
                </div>

                <div className="flex items-end">
                  <button type="submit" className="w-full bg-[#1A1A1A] hover:bg-[#2B4C3F] text-white py-3 rounded-lg transition-colors flex items-center justify-center gap-2 text-[14px]" style={{ fontWeight: 400, letterSpacing: "-0.01em" }}>
                    <Search className="w-4 h-4" strokeWidth={1.5} />
                    Search Vehicles
                  </button>
                </div>
              </div>
            </form>
          </motion.div>

          {/* Recent Bookings Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="bg-white rounded-xl border border-[#E5E7EB] shadow-[0_2px_16px_rgba(0,0,0,0.03)] overflow-hidden"
          >
            <div className="p-6 md:p-8 border-b border-[#E5E7EB]">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-[20px] md:text-[24px]" style={{ fontWeight: 400, letterSpacing: "-0.02em" }}>
                  Recent Bookings
                </h2>
                <button className="flex items-center gap-2 px-4 py-2 bg-[#F9FAFB] hover:bg-[#E5E7EB] rounded-lg transition-colors text-[14px]" style={{ fontWeight: 400, letterSpacing: "-0.01em" }}>
                  <Download className="w-4 h-4" strokeWidth={1.5} />
                  Export
                </button>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-[#6B7280]" strokeWidth={1.5} />
                  <span className="text-[14px] text-[#6B7280]" style={{ fontWeight: 300, letterSpacing: "-0.01em" }}>Filter:</span>
                </div>
                <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="px-4 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-[14px] focus:outline-none focus:border-[#2B4C3F]" style={{ fontWeight: 300, letterSpacing: "-0.01em" }}>
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                </select>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-[14px] focus:outline-none focus:border-[#2B4C3F]" style={{ fontWeight: 300, letterSpacing: "-0.01em" }}>
                  <option value="all">All Status</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="pending">Pending</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
                  <tr>
                    {["BOOKING ID", "CUSTOMER", "VEHICLE", "PICKUP", "DATES", "TOTAL", "COMMISSION", "STATUS"].map((col) => (
                      <th key={col} className="text-left px-4 md:px-8 py-4 text-[13px] text-[#6B7280]" style={{ fontWeight: 400, letterSpacing: "-0.01em" }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="border-b border-[#E5E7EB] hover:bg-[#F9FAFB] transition-colors">
                      <td className="px-4 md:px-8 py-4 text-[14px]" style={{ fontWeight: 400, letterSpacing: "-0.01em" }}>{booking.id}</td>
                      <td className="px-4 py-4 text-[14px]" style={{ fontWeight: 300, letterSpacing: "-0.01em" }}>{booking.customer}</td>
                      <td className="px-4 py-4 text-[14px]" style={{ fontWeight: 300, letterSpacing: "-0.01em" }}>{booking.vehicle}</td>
                      <td className="px-4 py-4 text-[14px] text-[#6B7280]" style={{ fontWeight: 300, letterSpacing: "-0.01em" }}>{booking.pickup}</td>
                      <td className="px-4 py-4 text-[14px] text-[#6B7280]" style={{ fontWeight: 300, letterSpacing: "-0.01em" }}>{booking.dates}</td>
                      <td className="px-4 py-4 text-[14px]" style={{ fontWeight: 400, letterSpacing: "-0.01em" }}>{booking.total}</td>
                      <td className="px-4 py-4 text-[14px] text-[#2B4C3F]" style={{ fontWeight: 400, letterSpacing: "-0.01em" }}>{booking.commission}</td>
                      <td className="px-4 md:px-8 py-4">
                        <div className={`flex items-center gap-2 ${booking.statusColor}`}>
                          {booking.status === "Confirmed" && <CheckCircle className="w-4 h-4" strokeWidth={1.5} />}
                          {booking.status === "Pending" && <Clock className="w-4 h-4" strokeWidth={1.5} />}
                          {booking.status === "Cancelled" && <XCircle className="w-4 h-4" strokeWidth={1.5} />}
                          <span className="text-[14px]" style={{ fontWeight: 400, letterSpacing: "-0.01em" }}>{booking.status}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </div>
      <Footer />
    </>
  );
}
