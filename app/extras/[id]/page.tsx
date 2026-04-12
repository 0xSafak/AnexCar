"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Baby, Navigation, UserPlus, Wifi, Shield, ArrowRight, ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

interface Extra {
  id: string;
  name: string;
  description: string;
  price: number;
  icon: React.ElementType;
  maxQuantity: number;
}

const extras: Extra[] = [
  { id: "gps", name: "GPS Navigation", description: "Garmin GPS with Turkey maps pre-installed", price: 8, icon: Navigation, maxQuantity: 1 },
  { id: "child-seat", name: "Child Seat", description: "Safety-certified child seat (0-4 years)", price: 6, icon: Baby, maxQuantity: 3 },
  { id: "booster", name: "Booster Seat", description: "For children 4-12 years", price: 5, icon: Baby, maxQuantity: 3 },
  { id: "additional-driver", name: "Additional Driver", description: "Add another authorized driver to your rental", price: 12, icon: UserPlus, maxQuantity: 2 },
  { id: "wifi", name: "Portable WiFi", description: "4G mobile hotspot, unlimited data", price: 10, icon: Wifi, maxQuantity: 1 },
  { id: "winter-tires", name: "Winter Tires", description: "Essential for mountain driving", price: 15, icon: Shield, maxQuantity: 1 },
];

export default function ExtrasPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [selectedExtras, setSelectedExtras] = useState<Record<string, number>>({});

  const updateExtra = (extraId: string, quantity: number) => {
    const extra = extras.find((e) => e.id === extraId);
    const maxQty = extra?.maxQuantity || 1;
    if (quantity <= 0) {
      const next = { ...selectedExtras };
      delete next[extraId];
      setSelectedExtras(next);
    } else if (quantity <= maxQty) {
      setSelectedExtras({ ...selectedExtras, [extraId]: quantity });
    }
  };

  const extrasTotal = Object.entries(selectedExtras).reduce((total, [extraId, qty]) => {
    const extra = extras.find((e) => e.id === extraId);
    return total + (extra ? extra.price * qty * 7 : 0);
  }, 0);

  return (
    <>
      <Header />
      <div className="pt-16 md:pt-20 min-h-screen bg-[#F9FAFB]">
        {/* Breadcrumb */}
        <div className="bg-white border-b border-[#E5E7EB] py-4 md:py-6">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-12">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-[14px] text-[#6B7280] hover:text-[#1A1A1A] transition-colors"
              style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              Back to vehicle details
            </button>
          </div>
        </div>

        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-12 py-6 md:py-8 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr,340px] xl:grid-cols-[1fr,380px] gap-6 md:gap-8 lg:gap-12">
            {/* Left: Extras */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h1
                  className="text-[28px] sm:text-[34px] md:text-[42px] mb-3 md:mb-4"
                  style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
                >
                  Enhance Your Journey
                </h1>
                <p
                  className="text-[14px] md:text-[16px] text-[#6B7280] mb-8 md:mb-12 leading-[1.6]"
                  style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
                >
                  Optional extras to make your trip more comfortable
                </p>

                <div className="space-y-4">
                  {extras.map((extra, idx) => (
                    <motion.div
                      key={extra.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: idx * 0.05 }}
                      className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-5 md:p-8 hover:border-[#1A1A1A] transition-all"
                    >
                      <div className="flex items-start gap-3 sm:gap-4 md:gap-6">
                        <div className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center bg-[#F9FAFB] rounded-xl border border-[#E5E7EB] flex-shrink-0">
                          <extra.icon className="w-4 md:w-5 h-4 md:h-5 text-[#1A1A1A]" strokeWidth={1.5} />
                        </div>

                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-3 md:mb-4">
                            <div>
                              <h3 className="text-[16px] md:text-[18px] mb-1.5 md:mb-2" style={{ fontWeight: 400, letterSpacing: "-0.03em" }}>
                                {extra.name}
                              </h3>
                              <p className="text-[13px] md:text-[14px] text-[#6B7280] leading-[1.6]" style={{ fontWeight: 300, letterSpacing: "-0.03em" }}>
                                {extra.description}
                              </p>
                            </div>
                            <div className="text-right ml-3 md:ml-4">
                              <p className="text-[18px] md:text-[20px]" style={{ fontWeight: 300, letterSpacing: "-0.03em" }}>
                                ₺{extra.price}
                              </p>
                              <p className="text-[12px] text-[#6B7280]" style={{ fontWeight: 300 }}>per day</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-4 mt-4">
                            {!selectedExtras[extra.id] ? (
                              <button
                                onClick={() => updateExtra(extra.id, 1)}
                                className="px-6 py-2.5 bg-[#1A1A1A] text-white rounded-full hover:bg-[#2B4C3F] transition-all text-[14px]"
                                style={{ fontWeight: 400, letterSpacing: "-0.03em" }}
                              >
                                Add
                              </button>
                            ) : (
                              <div className="flex items-center gap-3">
                                <button
                                  onClick={() => updateExtra(extra.id, selectedExtras[extra.id] - 1)}
                                  className="w-8 h-8 flex items-center justify-center bg-white border border-black/10 rounded-lg hover:border-[#2B4C3F] transition-all"
                                >
                                  −
                                </button>
                                <span className="w-8 text-center text-[15px]" style={{ fontWeight: 400 }}>
                                  {selectedExtras[extra.id]}
                                </span>
                                <button
                                  onClick={() => updateExtra(extra.id, selectedExtras[extra.id] + 1)}
                                  disabled={extra.maxQuantity <= selectedExtras[extra.id]}
                                  className="w-8 h-8 flex items-center justify-center bg-white border border-black/10 rounded-lg hover:border-[#2B4C3F] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                                >
                                  +
                                </button>
                                <span className="text-[13px] text-[#6B7280] ml-2" style={{ fontWeight: 300 }}>
                                  ₺{extra.price * selectedExtras[extra.id] * 7} total
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="mt-8 p-6 bg-[#F9FAFB] rounded-xl border border-black/5"
                >
                  <p className="text-[14px] text-[#6B7280] text-center" style={{ fontWeight: 300 }}>
                    You can skip this step if you don&apos;t need any extras
                  </p>
                </motion.div>
              </motion.div>
            </div>

            {/* Right: Summary */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="sticky top-32"
              >
                <div className="bg-[#F9FAFB] rounded-xl p-6 md:p-8 border border-black/5">
                  <h3 className="text-[20px] mb-6" style={{ fontWeight: 400, letterSpacing: "-0.02em" }}>
                    Booking Summary
                  </h3>

                  <div className="space-y-4 mb-6 pb-6 border-b border-black/10">
                    <div className="flex justify-between text-[14px]">
                      <span className="text-[#6B7280]" style={{ fontWeight: 300 }}>Vehicle</span>
                      <span style={{ fontWeight: 400 }}>Mercedes C-Class</span>
                    </div>
                    <div className="flex justify-between text-[14px]">
                      <span className="text-[#6B7280]" style={{ fontWeight: 300 }}>Duration</span>
                      <span style={{ fontWeight: 400 }}>7 days</span>
                    </div>
                    <div className="flex justify-between text-[14px]">
                      <span className="text-[#6B7280]" style={{ fontWeight: 300 }}>Location</span>
                      <span style={{ fontWeight: 400 }}>Antalya Airport</span>
                    </div>
                  </div>

                  <div className="space-y-3 mb-6 pb-6 border-b border-black/10">
                    <div className="flex justify-between text-[14px]">
                      <span className="text-[#6B7280]" style={{ fontWeight: 300 }}>Vehicle rental</span>
                      <span style={{ fontWeight: 400 }}>₺6,650</span>
                    </div>
                    {Object.entries(selectedExtras).map(([extraId, qty]) => {
                      const extra = extras.find((e) => e.id === extraId);
                      if (!extra) return null;
                      return (
                        <div key={extraId} className="flex justify-between text-[14px]">
                          <span className="text-[#6B7280]" style={{ fontWeight: 300 }}>
                            {extra.name} {qty > 1 ? `(×${qty})` : ""}
                          </span>
                          <span style={{ fontWeight: 400 }}>₺{extra.price * qty * 7}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-between items-baseline mb-8">
                    <span className="text-[15px]" style={{ fontWeight: 400 }}>Total</span>
                    <span className="text-[32px]" style={{ fontWeight: 300, letterSpacing: "-0.03em" }}>
                      ₺{(6650 + extrasTotal).toLocaleString()}
                    </span>
                  </div>

                  <button
                    onClick={() => router.push("/checkout")}
                    className="w-full bg-[#1A1A1A] hover:bg-[#2B4C3F] text-white py-4 rounded-lg transition-colors flex items-center justify-center gap-2 text-[15px] mb-4"
                    style={{ fontWeight: 400 }}
                  >
                    Continue to Checkout
                    <ArrowRight className="w-5 h-5" strokeWidth={1.5} />
                  </button>

                  <button
                    onClick={() => router.push("/checkout")}
                    className="w-full text-[#6B7280] hover:text-[#1A1A1A] py-2 text-[14px] transition-colors"
                    style={{ fontWeight: 300 }}
                  >
                    Skip extras
                  </button>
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
