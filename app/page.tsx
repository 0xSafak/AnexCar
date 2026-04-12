"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Calendar,
  Clock,
  ArrowRight,
  Shield,
  Award,
  Users,
  Fuel,
  Cog,
  User,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const segmentVehicles: Record<
  string,
  {
    id: string;
    name: string;
    type: string;
    transmission: string;
    fuel: string;
    seats: number;
    price: string;
    image: string;
  }[]
> = {
  Economy: [
    {
      id: "e1",
      name: "Fiat Egea",
      type: "Sedan",
      transmission: "Manual",
      fuel: "Diesel",
      seats: 5,
      price: "₺450",
      image:
        "https://images.unsplash.com/photo-1642004047460-957c7b61b77b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
    },
    {
      id: "e2",
      name: "Renault Clio",
      type: "Hatchback",
      transmission: "Automatic",
      fuel: "Petrol",
      seats: 5,
      price: "₺480",
      image:
        "https://images.unsplash.com/photo-1608640729062-7e63d7ef43f7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
    },
    {
      id: "e3",
      name: "Toyota Corolla",
      type: "Sedan",
      transmission: "Automatic",
      fuel: "Hybrid",
      seats: 5,
      price: "₺520",
      image:
        "https://images.unsplash.com/photo-1631295868223-63265b40d9e4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
    },
  ],
  Comfort: [
    {
      id: "c1",
      name: "VW Passat",
      type: "Sedan",
      transmission: "Automatic",
      fuel: "Diesel",
      seats: 5,
      price: "₺750",
      image:
        "https://images.unsplash.com/photo-1762028158001-afcd96bb9455?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
    },
    {
      id: "c2",
      name: "Fiat Egea Auto",
      type: "Sedan",
      transmission: "Automatic",
      fuel: "Diesel",
      seats: 5,
      price: "₺550",
      image:
        "https://images.unsplash.com/photo-1642004047460-957c7b61b77b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
    },
    {
      id: "c3",
      name: "Renault Megane",
      type: "Sedan",
      transmission: "Automatic",
      fuel: "Diesel",
      seats: 5,
      price: "₺650",
      image:
        "https://images.unsplash.com/photo-1608640729062-7e63d7ef43f7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
    },
  ],
  SUV: [
    {
      id: "s1",
      name: "Peugeot 2008",
      type: "Compact SUV",
      transmission: "Automatic",
      fuel: "Diesel",
      seats: 5,
      price: "₺780",
      image:
        "https://images.unsplash.com/photo-1742811969388-d73cc0413d76?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
    },
    {
      id: "s2",
      name: "Dacia Duster",
      type: "SUV",
      transmission: "Manual",
      fuel: "Diesel",
      seats: 5,
      price: "₺700",
      image:
        "https://images.unsplash.com/photo-1706589270240-b5696c0915b6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
    },
    {
      id: "s3",
      name: "Toyota C-HR",
      type: "Crossover",
      transmission: "Automatic",
      fuel: "Hybrid",
      seats: 5,
      price: "₺850",
      image:
        "https://images.unsplash.com/photo-1631295868223-63265b40d9e4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
    },
  ],
  Luxury: [
    {
      id: "l1",
      name: "Mercedes C-Class",
      type: "Luxury Sedan",
      transmission: "Automatic",
      fuel: "Petrol",
      seats: 5,
      price: "₺1,500",
      image:
        "https://images.unsplash.com/photo-1765446607390-aa61ae857a50?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
    },
    {
      id: "l2",
      name: "BMW 5 Series",
      type: "Executive Sedan",
      transmission: "Automatic",
      fuel: "Diesel",
      seats: 5,
      price: "₺1,800",
      image:
        "https://images.unsplash.com/photo-1677163488586-e70b17e59aab?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
    },
    {
      id: "l3",
      name: "VW Passat Premium",
      type: "Premium Sedan",
      transmission: "Automatic",
      fuel: "Diesel",
      seats: 5,
      price: "₺1,200",
      image:
        "https://images.unsplash.com/photo-1762028158001-afcd96bb9455?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
    },
  ],
  Executive: [
    {
      id: "x1",
      name: "Mercedes E-Class",
      type: "Executive",
      transmission: "Automatic",
      fuel: "Diesel",
      seats: 5,
      price: "₺2,200",
      image:
        "https://images.unsplash.com/photo-1765446607390-aa61ae857a50?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
    },
    {
      id: "x2",
      name: "BMW 7 Series",
      type: "Flagship Sedan",
      transmission: "Automatic",
      fuel: "Petrol",
      seats: 5,
      price: "₺2,800",
      image:
        "https://images.unsplash.com/photo-1677163488586-e70b17e59aab?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
    },
  ],
};

type Segment = "Economy" | "Comfort" | "SUV" | "Luxury" | "Executive";

export default function Home() {
  const router = useRouter();
  const [pickupLocation, setPickupLocation] = useState("");
  const [returnLocation, setReturnLocation] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [pickupTime, setPickupTime] = useState("10:00");
  const [returnTime, setReturnTime] = useState("10:00");
  const [activeSegment, setActiveSegment] = useState<Segment>("Economy");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/search");
  };

  const timeOptions = Array.from({ length: 24 }, (_, i) =>
    `${i.toString().padStart(2, "0")}:00`
  );

  return (
    <>
      <Header />
      <div className="pt-16 md:pt-20">
        {/* Hero Section with Booking Widget */}
        <section className="relative min-h-[600px] md:min-h-[650px] lg:h-[calc(100vh-80px)] lg:min-h-[700px] flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#F9FAFB] via-white to-[#F0F4F3]">
          <div className="absolute inset-0 opacity-[0.08]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1631295868223-63265b40d9e4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1920&q=80"
              alt=""
              className="w-full h-full object-cover"
            />
          </div>

          <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12 w-full py-8 md:py-12">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="text-center mb-6 md:mb-8 lg:mb-12"
            >
              <h1
                className="text-[32px] sm:text-[42px] md:text-[52px] lg:text-[64px] leading-[1.15] mb-3 md:mb-4 lg:mb-6"
                style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
              >
                Premium Car Rental
                <br className="hidden sm:block" />
                <span className="sm:hidden"> </span>Across Turkey
              </h1>
              <p
                className="text-[15px] md:text-[16px] lg:text-[18px] text-[#6B7280] max-w-[560px] mx-auto leading-[1.6] px-4"
                style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
              >
                Experience the freedom to explore Turkey&apos;s stunning
                destinations with our premium fleet
              </p>
            </motion.div>

            {/* Booking Widget */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            >
              <form
                onSubmit={handleSearch}
                className="bg-white rounded-xl md:rounded-2xl border border-[#E5E7EB] shadow-[0_8px_32px_rgba(0,0,0,0.06)] p-4 sm:p-6 md:p-8 max-w-[1100px] mx-auto"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-4 md:mb-6 lg:mb-8">
                  {/* Pickup Location */}
                  <div>
                    <label
                      className="block text-[11px] md:text-[13px] mb-2 md:mb-3"
                      style={{ fontWeight: 400, letterSpacing: "-0.03em" }}
                    >
                      PICKUP LOCATION
                    </label>
                    <div className="relative">
                      <MapPin
                        className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]"
                        strokeWidth={1.5}
                      />
                      <select
                        value={pickupLocation}
                        onChange={(e) => setPickupLocation(e.target.value)}
                        className="w-full pl-10 md:pl-11 pr-3 md:pr-4 py-3 md:py-4 bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#1A1A1A] transition-colors text-[14px] md:text-[15px] appearance-none"
                        style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
                      >
                        <option value="">Select location</option>
                        <option value="antalya-airport">Antalya Airport (AYT)</option>
                        <option value="antalya-center">Antalya Center</option>
                        <option value="lara-beach">Lara Beach</option>
                        <option value="goreme">Göreme Center</option>
                        <option value="istanbul-airport">Istanbul Airport (IST)</option>
                        <option value="istanbul-sabiha">Istanbul Sabiha Gökçen (SAW)</option>
                      </select>
                    </div>
                  </div>

                  {/* Return Location */}
                  <div>
                    <label
                      className="block text-[11px] md:text-[13px] mb-2 md:mb-3"
                      style={{ fontWeight: 400, letterSpacing: "-0.03em" }}
                    >
                      RETURN LOCATION
                    </label>
                    <div className="relative">
                      <MapPin
                        className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]"
                        strokeWidth={1.5}
                      />
                      <select
                        value={returnLocation}
                        onChange={(e) => setReturnLocation(e.target.value)}
                        className="w-full pl-10 md:pl-11 pr-3 md:pr-4 py-3 md:py-4 bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#1A1A1A] transition-colors text-[14px] md:text-[15px] appearance-none"
                        style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
                      >
                        <option value="">Same as pickup</option>
                        <option value="antalya-airport">Antalya Airport (AYT)</option>
                        <option value="antalya-center">Antalya Center</option>
                        <option value="lara-beach">Lara Beach</option>
                        <option value="goreme">Göreme Center</option>
                        <option value="istanbul-airport">Istanbul Airport (IST)</option>
                        <option value="istanbul-sabiha">Istanbul Sabiha Gökçen (SAW)</option>
                      </select>
                    </div>
                  </div>

                  {/* Pickup Date & Time */}
                  <div>
                    <label
                      className="block text-[11px] md:text-[13px] mb-2 md:mb-3"
                      style={{ fontWeight: 400, letterSpacing: "-0.03em" }}
                    >
                      PICKUP DATE & TIME
                    </label>
                    <div className="flex gap-2 md:gap-3 bg-white border border-[#E5E7EB] rounded-lg overflow-hidden">
                      <div className="relative flex-1">
                        <Calendar
                          className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]"
                          strokeWidth={1.5}
                        />
                        <input
                          type="date"
                          value={pickupDate}
                          onChange={(e) => setPickupDate(e.target.value)}
                          className="w-full pl-10 md:pl-11 pr-2 md:pr-4 py-3 md:py-4 bg-white border-none focus:outline-none text-[13px] md:text-[15px]"
                          style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
                        />
                      </div>
                      <div className="w-px bg-[#E5E7EB]" />
                      <div className="relative flex-1">
                        <Clock
                          className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]"
                          strokeWidth={1.5}
                        />
                        <select
                          value={pickupTime}
                          onChange={(e) => setPickupTime(e.target.value)}
                          className="w-full pl-10 md:pl-11 pr-2 md:pr-4 py-3 md:py-4 bg-white border-none focus:outline-none text-[13px] md:text-[15px] appearance-none"
                          style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
                        >
                          {timeOptions.map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Return Date & Time */}
                  <div>
                    <label
                      className="block text-[11px] md:text-[13px] mb-2 md:mb-3"
                      style={{ fontWeight: 400, letterSpacing: "-0.03em" }}
                    >
                      RETURN DATE & TIME
                    </label>
                    <div className="flex gap-2 md:gap-3 bg-white border border-[#E5E7EB] rounded-lg overflow-hidden">
                      <div className="relative flex-1">
                        <Calendar
                          className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]"
                          strokeWidth={1.5}
                        />
                        <input
                          type="date"
                          value={returnDate}
                          onChange={(e) => setReturnDate(e.target.value)}
                          className="w-full pl-10 md:pl-11 pr-2 md:pr-4 py-3 md:py-4 bg-white border-none focus:outline-none text-[13px] md:text-[15px]"
                          style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
                        />
                      </div>
                      <div className="w-px bg-[#E5E7EB]" />
                      <div className="relative flex-1">
                        <Clock
                          className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]"
                          strokeWidth={1.5}
                        />
                        <select
                          value={returnTime}
                          onChange={(e) => setReturnTime(e.target.value)}
                          className="w-full pl-10 md:pl-11 pr-2 md:pr-4 py-3 md:py-4 bg-white border-none focus:outline-none text-[13px] md:text-[15px] appearance-none"
                          style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
                        >
                          {timeOptions.map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#1A1A1A] hover:bg-[#2B4C3F] text-white py-4 md:py-5 rounded-full transition-all flex items-center justify-center gap-2 md:gap-3 text-[14px] md:text-[15px] group"
                  style={{ fontWeight: 400, letterSpacing: "-0.03em" }}
                >
                  Search Available Vehicles
                  <ArrowRight
                    className="w-4 md:w-5 h-4 md:h-5 group-hover:translate-x-1 transition-transform"
                    strokeWidth={1.5}
                  />
                </button>
              </form>
            </motion.div>
          </div>
        </section>

        {/* Top Destinations */}
        <section
          id="destinations"
          className="py-12 md:py-16 lg:py-24 px-4 sm:px-6 lg:px-12 max-w-[1400px] mx-auto"
        >
          <div className="mb-8 md:mb-12 lg:mb-16">
            <h2
              className="text-[28px] sm:text-[34px] md:text-[42px] mb-2 md:mb-3 lg:mb-4"
              style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
            >
              Top Destinations
            </h2>
            <p
              className="text-[14px] md:text-[15px] lg:text-[16px] text-[#6B7280] leading-[1.6]"
              style={{ fontWeight: 300, letterSpacing: "-0.01em" }}
            >
              Explore Turkey&apos;s most captivating locations
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6 lg:gap-8">
            {[
              {
                name: "Antalya",
                desc: "Mediterranean coastline",
                image:
                  "https://images.unsplash.com/photo-1615324949351-632282d2b494?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
              },
              {
                name: "Cappadocia",
                desc: "Ancient rock formations",
                image:
                  "https://images.unsplash.com/photo-1609932937042-56e6bdd7a41b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
              },
              {
                name: "Istanbul",
                desc: "Where East meets West",
                image:
                  "https://images.unsplash.com/photo-1516710668788-a10ff9de2255?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
              },
            ].map((dest, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="group cursor-pointer"
              >
                <div className="relative h-[280px] sm:h-[320px] md:h-[360px] lg:h-[400px] overflow-hidden rounded-lg md:rounded-xl mb-3 md:mb-4 lg:mb-5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={dest.image}
                    alt={dest.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                </div>
                <h3
                  className="text-[20px] md:text-[22px] lg:text-[24px] tracking-tight mb-1"
                  style={{ fontWeight: 300 }}
                >
                  {dest.name}
                </h3>
                <p
                  className="text-[14px] md:text-[15px] text-[#6B7280]"
                  style={{ fontWeight: 300 }}
                >
                  {dest.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Browse by Segment */}
        <section className="py-12 md:py-16 lg:py-20 px-4 sm:px-6 lg:px-12 max-w-[1400px] mx-auto">
          <div className="mb-6 md:mb-8 lg:mb-10">
            <h2
              className="text-[24px] sm:text-[28px] md:text-[32px] mb-1.5 md:mb-2"
              style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
            >
              Available Vehicles
            </h2>
            <p
              className="text-[14px] md:text-[15px] text-[#6B7280]"
              style={{ fontWeight: 300, letterSpacing: "-0.01em" }}
            >
              Browse our fleet by segment
            </p>
          </div>

          {/* Segment Tabs */}
          <div className="flex gap-2 md:gap-3 mb-6 md:mb-8 overflow-x-auto pb-2">
            {(
              [
                "Economy",
                "Comfort",
                "SUV",
                "Luxury",
                "Executive",
              ] as Segment[]
            ).map((seg) => (
              <button
                key={seg}
                onClick={() => setActiveSegment(seg)}
                className={`px-4 md:px-6 py-2 md:py-2.5 rounded-full text-[13px] md:text-[14px] whitespace-nowrap transition-all duration-300 border ${
                  activeSegment === seg
                    ? "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                    : "bg-white text-[#6B7280] border-[#E5E7EB] hover:border-[#1A1A1A] hover:text-[#1A1A1A]"
                }`}
                style={{ fontWeight: 400, letterSpacing: "-0.02em" }}
              >
                {seg}
              </button>
            ))}
          </div>

          {/* Vehicle Cards */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSegment}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5"
            >
              {segmentVehicles[activeSegment].map((vehicle) => (
                <button
                  key={vehicle.id}
                  onClick={() => router.push("/search")}
                  className="group bg-white border border-[#E5E7EB] rounded-xl overflow-hidden hover:border-[#1A1A1A] hover:shadow-[0_8px_40px_rgba(0,0,0,0.04)] transition-all duration-300 text-left"
                >
                  <div className="relative h-[140px] md:h-[160px] bg-[#F9FAFB] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={vehicle.image}
                      alt={vehicle.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="px-4 py-3 md:px-5 md:py-4">
                    <div className="flex items-center justify-between mb-1.5">
                      <h3
                        className="text-[14px] md:text-[16px]"
                        style={{ fontWeight: 400, letterSpacing: "-0.02em" }}
                      >
                        {vehicle.name}
                      </h3>
                      <div className="flex items-baseline gap-1">
                        <span
                          className="text-[14px] md:text-[16px] text-[#1A1A1A]"
                          style={{ fontWeight: 500 }}
                        >
                          {vehicle.price}
                        </span>
                        <span
                          className="text-[10px] md:text-[11px] text-[#9CA3AF]"
                          style={{ fontWeight: 300 }}
                        >
                          /day
                        </span>
                      </div>
                    </div>
                    <div
                      className="flex items-center gap-2.5 text-[10px] md:text-[11px] text-[#9CA3AF]"
                      style={{ fontWeight: 300 }}
                    >
                      <span className="flex items-center gap-1">
                        <Cog className="w-3 h-3" strokeWidth={1.5} />
                        {vehicle.transmission === "Automatic" ? "Auto" : "Manual"}
                      </span>
                      <span className="flex items-center gap-1">
                        <Fuel className="w-3 h-3" strokeWidth={1.5} />
                        {vehicle.fuel}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" strokeWidth={1.5} />
                        {vehicle.seats}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 md:mt-8 text-center">
            <button
              onClick={() => router.push("/search")}
              className="inline-flex items-center gap-2 text-[13px] md:text-[14px] text-[#1A1A1A] hover:text-[#2B4C3F] transition-colors group"
              style={{ fontWeight: 400, letterSpacing: "-0.02em" }}
            >
              View all vehicles
              <ArrowRight
                className="w-3.5 md:w-4 h-3.5 md:h-4 group-hover:translate-x-1 transition-transform"
                strokeWidth={1.5}
              />
            </button>
          </div>
        </section>

        {/* Trust Section */}
        <section className="py-12 md:py-16 lg:py-24 bg-[#F9FAFB]">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12">
            <div className="mb-8 md:mb-12 lg:mb-16 text-center">
              <h2
                className="text-[28px] sm:text-[34px] md:text-[42px] mb-2 md:mb-3 lg:mb-4"
                style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
              >
                AnexCar Trust
              </h2>
              <p
                className="text-[14px] md:text-[15px] lg:text-[16px] text-[#6B7280] max-w-[560px] mx-auto leading-[1.6] px-4"
                style={{ fontWeight: 300, letterSpacing: "-0.01em" }}
              >
                Quality partnerships and transparent service
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10 lg:gap-12">
              {[
                {
                  icon: Shield,
                  title: "Verified Partners",
                  desc: "Only trusted and certified rental providers for your peace of mind",
                },
                {
                  icon: Award,
                  title: "Best Price Guarantee",
                  desc: "Competitive rates across all vehicle categories and rental durations",
                },
                {
                  icon: Users,
                  title: "B2C & B2B Solutions",
                  desc: "Serving global tourists and local sub-agents with dedicated portals",
                },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: idx * 0.1 }}
                  viewport={{ once: true }}
                  className="text-center"
                >
                  <div className="w-14 h-14 md:w-16 md:h-16 mx-auto mb-4 md:mb-5 lg:mb-6 flex items-center justify-center bg-white rounded-full shadow-[0_2px_20px_rgba(0,0,0,0.03)]">
                    <item.icon
                      className="w-7 h-7 md:w-8 md:h-8 text-[#2B4C3F]"
                      strokeWidth={1.5}
                    />
                  </div>
                  <h3
                    className="text-[17px] md:text-[19px] lg:text-[20px] mb-2 md:mb-3"
                    style={{ fontWeight: 400, letterSpacing: "-0.02em" }}
                  >
                    {item.title}
                  </h3>
                  <p
                    className="text-[14px] md:text-[15px] text-[#6B7280] leading-[1.6] px-2"
                    style={{ fontWeight: 300, letterSpacing: "-0.01em" }}
                  >
                    {item.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
}
