"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Users,
  Briefcase,
  Settings,
  Fuel,
  CheckCircle,
  Shield,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const car = {
  name: "Mercedes C-Class",
  category: "Luxury",
  images: [
    "https://images.unsplash.com/photo-1771210353591-20006eba7ad7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080&q=80",
    "https://images.unsplash.com/photo-1764090317825-9b76e437c8d8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080&q=80",
    "https://images.unsplash.com/photo-1575833878809-bb4b30b2fa7f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080&q=80",
  ],
  passengers: 5,
  transmission: "Automatic",
  fuel: "Diesel",
  luggage: 3,
  doors: 4,
  price: 950,
  currency: "₺",
};

export default function CarDetails({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const nextImage = () =>
    setCurrentImageIndex((prev) => (prev + 1) % car.images.length);
  const prevImage = () =>
    setCurrentImageIndex(
      (prev) => (prev - 1 + car.images.length) % car.images.length
    );

  return (
    <>
      <Header />
      <div className="pt-16 md:pt-20 min-h-screen bg-[#F9FAFB]">
        {/* Breadcrumb */}
        <div className="bg-white border-b border-[#E5E7EB] py-4 md:py-6">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-12">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-[13px] md:text-[14px] text-[#6B7280] hover:text-[#1A1A1A] transition-colors"
              style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              Back to results
            </button>
          </div>
        </div>

        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-12 py-6 md:py-8 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr,340px] xl:grid-cols-[1fr,380px] gap-6 md:gap-8 lg:gap-12">
            {/* Left Column */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <p
                  className="text-[12px] md:text-[13px] text-[#6B7280] mb-1.5 md:mb-2"
                  style={{ fontWeight: 300, letterSpacing: "-0.01em" }}
                >
                  {car.category}
                </p>
                <h1
                  className="text-[28px] sm:text-[34px] md:text-[42px] mb-3 md:mb-4"
                  style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
                >
                  {car.name}
                </h1>

                {/* Image Gallery */}
                <div className="mb-8 md:mb-12">
                  <div className="relative h-[260px] sm:h-[340px] md:h-[420px] lg:h-[480px] bg-white rounded-xl overflow-hidden border border-[#E5E7EB] shadow-[0_0_40px_rgba(0,0,0,0.02)] mb-3 md:mb-4 group">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={car.images[currentImageIndex]}
                      alt={car.name}
                      className="w-full h-full object-contain p-6 md:p-10 lg:p-12"
                    />
                    <button
                      onClick={prevImage}
                      className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 w-9 h-9 md:w-10 md:h-10 bg-white/90 hover:bg-white rounded-full flex items-center justify-center border border-[#E5E7EB] opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <ChevronLeft className="w-4 md:w-5 h-4 md:h-5" strokeWidth={1.5} />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 w-9 h-9 md:w-10 md:h-10 bg-white/90 hover:bg-white rounded-full flex items-center justify-center border border-[#E5E7EB] opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <ChevronRight className="w-4 md:w-5 h-4 md:h-5" strokeWidth={1.5} />
                    </button>
                    <div className="absolute bottom-3 md:bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                      {car.images.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => setCurrentImageIndex(idx)}
                          className={`h-2 rounded-full transition-all ${
                            idx === currentImageIndex
                              ? "bg-[#1A1A1A] w-8"
                              : "bg-[#E5E7EB] w-2"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 md:gap-4">
                    {car.images.map((image, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentImageIndex(idx)}
                        className={`relative h-[70px] sm:h-[90px] md:h-[120px] bg-white rounded-lg overflow-hidden border transition-all ${
                          idx === currentImageIndex
                            ? "border-[#1A1A1A]"
                            : "border-[#E5E7EB]"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={image}
                          alt={`${car.name} ${idx + 1}`}
                          className="w-full h-full object-contain p-2 md:p-4"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* Specs */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="mb-8 md:mb-12"
              >
                <h2
                  className="text-[20px] md:text-[24px] mb-4 md:mb-6"
                  style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
                >
                  Technical Specifications
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                  {[
                    { icon: Users, label: "Passengers", value: car.passengers },
                    { icon: Briefcase, label: "Luggage", value: car.luggage },
                    { icon: Settings, label: "Transmission", value: car.transmission },
                    { icon: Fuel, label: "Fuel Type", value: car.fuel },
                  ].map((spec, idx) => (
                    <div
                      key={idx}
                      className="p-4 md:p-6 bg-white rounded-xl border border-[#E5E7EB]"
                    >
                      <spec.icon
                        className="w-4 md:w-5 h-4 md:h-5 text-[#1A1A1A] mb-3 md:mb-4"
                        strokeWidth={1.5}
                      />
                      <p
                        className="text-[11px] md:text-[12px] text-[#6B7280] mb-1 md:mb-2"
                        style={{ fontWeight: 400, letterSpacing: "-0.03em" }}
                      >
                        {spec.label}
                      </p>
                      <p
                        className="text-[15px] md:text-[18px]"
                        style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
                      >
                        {spec.value}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.section>

              {/* Included */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="mb-8 md:mb-12"
              >
                <h2
                  className="text-[20px] md:text-[24px] mb-4 md:mb-6"
                  style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
                >
                  What&apos;s Included
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                  {[
                    "Unlimited mileage",
                    "Collision Damage Waiver (CDW)",
                    "Theft Protection (TP)",
                    "Third Party Liability",
                    "Airport surcharge included",
                    "Local taxes & fees",
                    "24/7 roadside assistance",
                    "Free cancellation up to 48h",
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 md:gap-3">
                      <CheckCircle
                        className="w-4 md:w-5 h-4 md:h-5 text-[#2B4C3F] flex-shrink-0 mt-0.5"
                        strokeWidth={1.5}
                      />
                      <span
                        className="text-[14px] md:text-[15px]"
                        style={{ fontWeight: 300 }}
                      >
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.section>

              {/* Insurance Options */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <h2
                  className="text-[20px] md:text-[24px] mb-4 md:mb-6"
                  style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
                >
                  Insurance Options
                </h2>
                <div className="space-y-3 md:space-y-4">
                  {[
                    {
                      name: "Basic Protection",
                      desc: "Included in base price. Excess: ₺9,000",
                      price: "Included",
                      recommended: false,
                    },
                    {
                      name: "Premium Protection",
                      desc: "Reduces excess to ₺3,000. Peace of mind coverage.",
                      price: "₺120/day",
                      recommended: true,
                    },
                    {
                      name: "Full Protection",
                      desc: "Zero excess. Complete coverage for all damages.",
                      price: "₺220/day",
                      recommended: false,
                    },
                  ].map((insurance, idx) => (
                    <label
                      key={idx}
                      className="relative flex items-start gap-3 md:gap-4 p-4 sm:p-5 md:p-6 border border-[#E5E7EB] rounded-xl hover:border-[#2B4C3F] transition-all cursor-pointer shadow-[0_2px_12px_rgba(0,0,0,0.02)]"
                    >
                      <input
                        type="radio"
                        name="insurance"
                        defaultChecked={idx === 0}
                        className="mt-1 w-4 md:w-5 h-4 md:h-5 accent-[#2B4C3F]"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center flex-wrap gap-2 md:gap-3 mb-1.5 md:mb-2">
                          <h3
                            className="text-[15px] md:text-[17px]"
                            style={{ fontWeight: 400, letterSpacing: "-0.02em" }}
                          >
                            {insurance.name}
                          </h3>
                          {insurance.recommended && (
                            <span
                              className="px-2 md:px-2.5 py-0.5 md:py-1 bg-[#2B4C3F] text-white rounded text-[10px] md:text-[11px] tracking-wide"
                              style={{ fontWeight: 400 }}
                            >
                              RECOMMENDED
                            </span>
                          )}
                        </div>
                        <p
                          className="text-[13px] md:text-[14px] text-[#6B7280]"
                          style={{ fontWeight: 300 }}
                        >
                          {insurance.desc}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p
                          className="text-[16px] md:text-[18px]"
                          style={{ fontWeight: 400, letterSpacing: "-0.02em" }}
                        >
                          {insurance.price}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              </motion.section>
            </div>

            {/* Right: Booking Summary */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="lg:sticky lg:top-28"
              >
                <div className="bg-white lg:bg-[#F9FAFB] rounded-xl p-5 md:p-6 lg:p-8 border border-[#E5E7EB] lg:border-black/5 shadow-[0_2px_16px_rgba(0,0,0,0.04)] lg:shadow-[0_2px_16px_rgba(0,0,0,0.03)]">
                  <h3
                    className="text-[18px] md:text-[20px] mb-5 md:mb-6"
                    style={{ fontWeight: 400, letterSpacing: "-0.02em" }}
                  >
                    Booking Summary
                  </h3>

                  <div className="space-y-3 md:space-y-4 mb-5 md:mb-6 pb-5 md:pb-6 border-b border-[#E5E7EB]">
                    {[
                      { label: "Pickup", value: "Antalya Airport (AYT)" },
                      { label: "Date", value: "Apr 15, 10:00" },
                      { label: "Return", value: "Antalya Airport" },
                      { label: "Date", value: "Apr 22, 10:00" },
                      { label: "Duration", value: "7 days" },
                    ].map((row, i) => (
                      <div
                        key={i}
                        className="flex justify-between text-[13px] md:text-[14px] gap-3"
                      >
                        <span className="text-[#6B7280]" style={{ fontWeight: 300 }}>
                          {row.label}
                        </span>
                        <span className="text-right" style={{ fontWeight: 400 }}>
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2.5 md:space-y-3 mb-5 md:mb-6 pb-5 md:pb-6 border-b border-[#E5E7EB]">
                    <div className="flex justify-between text-[13px] md:text-[14px] gap-3">
                      <span className="text-[#6B7280]" style={{ fontWeight: 300 }}>Daily rate</span>
                      <span style={{ fontWeight: 400 }}>{car.currency}{car.price}</span>
                    </div>
                    <div className="flex justify-between text-[13px] md:text-[14px] gap-3">
                      <span className="text-[#6B7280]" style={{ fontWeight: 300 }}>7 days</span>
                      <span style={{ fontWeight: 400 }}>{car.currency}{(car.price * 7).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-[13px] md:text-[14px] gap-3">
                      <span className="text-[#6B7280]" style={{ fontWeight: 300 }}>Insurance</span>
                      <span className="text-[#2B4C3F]" style={{ fontWeight: 400 }}>Included</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-baseline mb-6 md:mb-8">
                    <span className="text-[14px] md:text-[15px]" style={{ fontWeight: 400 }}>Total</span>
                    <span className="text-[26px] md:text-[32px]" style={{ fontWeight: 300, letterSpacing: "-0.02em" }}>
                      {car.currency}{(car.price * 7).toLocaleString()}
                    </span>
                  </div>

                  <button
                    onClick={() => router.push(`/extras/${params.id}`)}
                    className="w-full bg-[#1A1A1A] hover:bg-[#2B4C3F] text-white py-3.5 md:py-4 rounded-lg transition-colors flex items-center justify-center gap-2 text-[14px] md:text-[15px] mb-3 md:mb-4"
                    style={{ fontWeight: 400 }}
                  >
                    Continue to Extras
                    <ArrowRight className="w-4 md:w-5 h-4 md:h-5" strokeWidth={1.5} />
                  </button>

                  <div className="flex items-center justify-center gap-2 text-[12px] md:text-[13px] text-[#6B7280]">
                    <Shield className="w-3.5 md:w-4 h-3.5 md:h-4" strokeWidth={1.5} />
                    <span style={{ fontWeight: 300 }}>Secure booking · Free cancellation</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
