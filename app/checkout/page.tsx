"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { User, Mail, Phone, CreditCard, Lock, Shield, CheckCircle } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function Checkout() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    cardNumber: "",
    cardExpiry: "",
    cardCVC: "",
    cardName: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const inputClass =
    "w-full px-3 md:px-4 py-2.5 md:py-3 lg:py-3.5 bg-[#F9FAFB] border border-black/5 rounded-lg focus:outline-none focus:border-[#2B4C3F] transition-colors text-[14px] md:text-[15px]";
  const labelClass =
    "block text-[11px] md:text-[13px] tracking-tight mb-2";

  return (
    <>
      <Header />
      <div className="pt-20 min-h-screen bg-[#F9FAFB]">
        {/* Header */}
        <div className="bg-white border-b border-[#E5E7EB] py-4 md:py-6 lg:py-8">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-12">
            <h1
              className="text-[24px] sm:text-[28px] md:text-[32px] mb-3 md:mb-4"
              style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
            >
              Complete Your Booking
            </h1>

            {/* Progress Steps */}
            <div className="flex items-center gap-3 md:gap-4">
              {[
                { step: 1, label: "Driver Details" },
                { step: 2, label: "Payment" },
              ].map(({ step, label }, idx) => (
                <>
                  {idx > 0 && (
                    <div key={`sep-${step}`} className="h-px w-8 md:w-12 bg-black/10" />
                  )}
                  <div key={step} className="flex items-center gap-2 md:gap-3">
                    <div
                      className={`w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center text-[12px] md:text-[13px] ${
                        currentStep >= step
                          ? "bg-[#2B4C3F] text-white"
                          : "bg-white border border-black/10 text-[#6B7280]"
                      }`}
                      style={{ fontWeight: 400 }}
                    >
                      {currentStep > step ? (
                        <CheckCircle className="w-4 md:w-5 h-4 md:h-5" />
                      ) : (
                        step
                      )}
                    </div>
                    <span
                      className={`text-[13px] md:text-[14px] ${
                        currentStep >= step ? "text-[#1A1A1A]" : "text-[#6B7280]"
                      }`}
                      style={{ fontWeight: 300 }}
                    >
                      {label}
                    </span>
                  </div>
                </>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-12 py-6 md:py-8 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr,340px] xl:grid-cols-[1fr,380px] gap-6 md:gap-8 lg:gap-12">
            {/* Left: Forms */}
            <div>
              {/* Step 1 */}
              {currentStep === 1 && (
                <motion.form
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4 }}
                  onSubmit={(e) => { e.preventDefault(); setCurrentStep(2); }}
                >
                  <div className="bg-white border border-[#E5E7EB] rounded-lg md:rounded-xl p-4 sm:p-6 md:p-8 mb-4 md:mb-6 shadow-[0_2px_16px_rgba(0,0,0,0.04)]">
                    <div className="flex items-center gap-2.5 md:gap-3 mb-5 md:mb-6 lg:mb-8">
                      <div className="w-9 h-9 md:w-10 md:h-10 bg-[#F9FAFB] rounded-lg md:rounded-xl border border-[#E5E7EB] flex items-center justify-center">
                        <User className="w-4 md:w-5 h-4 md:h-5 text-[#1A1A1A]" strokeWidth={1.5} />
                      </div>
                      <h2 className="text-[18px] md:text-[21px] lg:text-[24px]" style={{ fontWeight: 300, letterSpacing: "-0.03em" }}>
                        Driver Information
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 lg:gap-6">
                      <div>
                        <label className={labelClass} style={{ fontWeight: 400 }}>FIRST NAME</label>
                        <input type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} required className={inputClass} style={{ fontWeight: 300 }} placeholder="John" />
                      </div>
                      <div>
                        <label className={labelClass} style={{ fontWeight: 400 }}>LAST NAME</label>
                        <input type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} required className={inputClass} style={{ fontWeight: 300 }} placeholder="Doe" />
                      </div>
                      <div>
                        <label className={labelClass} style={{ fontWeight: 400 }}>
                          <Mail className="inline w-3 h-3 mr-1" strokeWidth={1.5} />
                          EMAIL ADDRESS
                        </label>
                        <input type="email" name="email" value={formData.email} onChange={handleInputChange} required className={inputClass} style={{ fontWeight: 300 }} placeholder="john.doe@example.com" />
                      </div>
                      <div>
                        <label className={labelClass} style={{ fontWeight: 400 }}>
                          <Phone className="inline w-3 h-3 mr-1" strokeWidth={1.5} />
                          PHONE NUMBER
                        </label>
                        <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} required className={inputClass} style={{ fontWeight: 300 }} placeholder="+90 555 123 4567" />
                      </div>
                    </div>
                  </div>

                  <button type="submit" className="w-full bg-[#1A1A1A] hover:bg-[#2B4C3F] text-white py-3.5 md:py-4 rounded-lg transition-colors text-[14px] md:text-[15px]" style={{ fontWeight: 400 }}>
                    Continue to Payment
                  </button>
                </motion.form>
              )}

              {/* Step 2 */}
              {currentStep === 2 && (
                <motion.form
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4 }}
                  onSubmit={(e) => { e.preventDefault(); router.push("/confirmation"); }}
                >
                  <div className="bg-white border border-[#E5E7EB] rounded-lg md:rounded-xl p-4 sm:p-6 md:p-8 mb-4 md:mb-6 shadow-[0_2px_16px_rgba(0,0,0,0.04)]">
                    <div className="flex items-center gap-2.5 md:gap-3 mb-5 md:mb-6 lg:mb-8">
                      <div className="w-9 h-9 md:w-10 md:h-10 bg-[#F9FAFB] rounded-lg flex items-center justify-center">
                        <CreditCard className="w-4 md:w-5 h-4 md:h-5 text-[#2B4C3F]" strokeWidth={1.5} />
                      </div>
                      <h2 className="text-[18px] md:text-[21px] lg:text-[24px]" style={{ fontWeight: 300, letterSpacing: "-0.03em" }}>
                        Payment Details
                      </h2>
                    </div>

                    <div className="space-y-4 md:space-y-5 lg:space-y-6">
                      <div>
                        <label className={labelClass} style={{ fontWeight: 400 }}>CARD NUMBER</label>
                        <input type="text" name="cardNumber" value={formData.cardNumber} onChange={handleInputChange} required maxLength={19} className={inputClass} style={{ fontWeight: 300 }} placeholder="1234 5678 9012 3456" />
                      </div>
                      <div className="grid grid-cols-2 gap-4 md:gap-5 lg:gap-6">
                        <div>
                          <label className={labelClass} style={{ fontWeight: 400 }}>EXPIRY DATE</label>
                          <input type="text" name="cardExpiry" value={formData.cardExpiry} onChange={handleInputChange} required maxLength={5} className={inputClass} style={{ fontWeight: 300 }} placeholder="MM/YY" />
                        </div>
                        <div>
                          <label className={labelClass} style={{ fontWeight: 400 }}>CVC</label>
                          <input type="text" name="cardCVC" value={formData.cardCVC} onChange={handleInputChange} required maxLength={3} className={inputClass} style={{ fontWeight: 300 }} placeholder="123" />
                        </div>
                      </div>
                      <div>
                        <label className={labelClass} style={{ fontWeight: 400 }}>CARDHOLDER NAME</label>
                        <input type="text" name="cardName" value={formData.cardName} onChange={handleInputChange} required className={inputClass} style={{ fontWeight: 300 }} placeholder="John Doe" />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 md:gap-3 mb-4 md:mb-6 p-3 md:p-4 bg-[#F9FAFB] rounded-lg border border-black/5">
                    <Lock className="w-4 md:w-5 h-4 md:h-5 text-[#2B4C3F] flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                    <p className="text-[12px] md:text-[13px] text-[#6B7280] leading-[1.5]" style={{ fontWeight: 300 }}>
                      Your payment information is encrypted and secure. We use industry-standard SSL encryption.
                    </p>
                  </div>

                  <div className="flex gap-3 md:gap-4">
                    <button type="button" onClick={() => setCurrentStep(1)} className="px-4 md:px-6 py-3.5 md:py-4 bg-white border border-black/10 rounded-lg hover:border-[#2B4C3F] transition-colors text-[14px] md:text-[15px]" style={{ fontWeight: 400 }}>
                      Back
                    </button>
                    <button type="submit" className="flex-1 bg-[#1A1A1A] hover:bg-[#2B4C3F] text-white py-3.5 md:py-4 rounded-lg transition-colors text-[14px] md:text-[15px]" style={{ fontWeight: 400 }}>
                      Complete Booking
                    </button>
                  </div>
                </motion.form>
              )}
            </div>

            {/* Right: Summary */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="lg:sticky lg:top-24"
              >
                <div className="bg-white lg:bg-[#F9FAFB] rounded-lg md:rounded-xl p-5 md:p-6 lg:p-8 border border-[#E5E7EB] lg:border-black/5 shadow-[0_2px_16px_rgba(0,0,0,0.04)] lg:shadow-none">
                  <h3 className="text-[16px] md:text-[18px] lg:text-[20px] mb-4 md:mb-5 lg:mb-6" style={{ fontWeight: 400, letterSpacing: "-0.02em" }}>
                    Booking Summary
                  </h3>

                  <div className="space-y-3 md:space-y-3.5 mb-4 md:mb-5 lg:mb-6 pb-4 md:pb-5 lg:pb-6 border-b border-black/10">
                    {[
                      { label: "Vehicle", value: "Mercedes C-Class" },
                      { label: "Pickup", value: "Apr 15, 10:00" },
                      { label: "Return", value: "Apr 22, 10:00" },
                      { label: "Location", value: "Antalya Airport" },
                    ].map((row, i) => (
                      <div key={i} className="flex justify-between text-[13px] md:text-[14px] gap-3">
                        <span className="text-[#6B7280]" style={{ fontWeight: 300 }}>{row.label}</span>
                        <span className="text-right" style={{ fontWeight: 400 }}>{row.value}</span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2.5 md:space-y-3 mb-4 md:mb-5 lg:mb-6 pb-4 md:pb-5 lg:pb-6 border-b border-black/10">
                    <div className="flex justify-between text-[13px] md:text-[14px] gap-3">
                      <span className="text-[#6B7280]" style={{ fontWeight: 300 }}>Vehicle rental (7 days)</span>
                      <span style={{ fontWeight: 400 }}>₺6,650</span>
                    </div>
                    <div className="flex justify-between text-[13px] md:text-[14px] gap-3">
                      <span className="text-[#6B7280]" style={{ fontWeight: 300 }}>GPS Navigation</span>
                      <span style={{ fontWeight: 400 }}>₺56</span>
                    </div>
                    <div className="flex justify-between text-[13px] md:text-[14px] gap-3">
                      <span className="text-[#6B7280]" style={{ fontWeight: 300 }}>Insurance</span>
                      <span className="text-[#2B4C3F]" style={{ fontWeight: 400 }}>Included</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-baseline mb-5 md:mb-6 lg:mb-8">
                    <span className="text-[14px] md:text-[15px]" style={{ fontWeight: 400 }}>Total</span>
                    <span className="text-[26px] md:text-[28px] lg:text-[32px]" style={{ fontWeight: 300, letterSpacing: "-0.02em" }}>₺6,706</span>
                  </div>

                  <div className="space-y-2.5 md:space-y-3">
                    <div className="flex items-center gap-2 text-[12px] md:text-[13px] text-[#6B7280]">
                      <Shield className="w-3.5 md:w-4 h-3.5 md:h-4 text-[#2B4C3F] flex-shrink-0" strokeWidth={1.5} />
                      <span style={{ fontWeight: 300 }}>Free cancellation up to 48h</span>
                    </div>
                    <div className="flex items-center gap-2 text-[12px] md:text-[13px] text-[#6B7280]">
                      <CheckCircle className="w-3.5 md:w-4 h-3.5 md:h-4 text-[#2B4C3F] flex-shrink-0" strokeWidth={1.5} />
                      <span style={{ fontWeight: 300 }}>Instant confirmation</span>
                    </div>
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
