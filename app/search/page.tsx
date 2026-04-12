"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Users,
  Briefcase,
  Fuel,
  Settings,
  SlidersHorizontal,
  X,
  CheckCircle,
  Zap,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const carData = [
  {
    id: 1,
    name: "Fiat Egea",
    category: "Economy",
    image:
      "https://images.unsplash.com/photo-1558206855-86a30867d63b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
    passengers: 5,
    transmission: "Manual",
    fuel: "Diesel",
    luggage: 2,
    price: 35,
    currency: "₺",
  },
  {
    id: 2,
    name: "Renault Clio",
    category: "Economy",
    image:
      "https://images.unsplash.com/photo-1589149440767-29149ff7802a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
    passengers: 5,
    transmission: "Automatic",
    fuel: "Petrol",
    luggage: 2,
    price: 42,
    currency: "₺",
  },
  {
    id: 3,
    name: "Peugeot 2008 SUV",
    category: "SUV",
    image:
      "https://images.unsplash.com/photo-1773960256525-672a7865365b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
    passengers: 5,
    transmission: "Automatic",
    fuel: "Diesel",
    luggage: 3,
    price: 58,
    currency: "₺",
  },
  {
    id: 4,
    name: "VW Passat",
    category: "Executive",
    image:
      "https://images.unsplash.com/photo-1764090317825-9b76e437c8d8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
    passengers: 5,
    transmission: "Automatic",
    fuel: "Diesel",
    luggage: 3,
    price: 68,
    currency: "₺",
  },
  {
    id: 5,
    name: "Mercedes C-Class",
    category: "Luxury",
    image:
      "https://images.unsplash.com/photo-1771210353591-20006eba7ad7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
    passengers: 5,
    transmission: "Automatic",
    fuel: "Diesel",
    luggage: 3,
    price: 95,
    currency: "₺",
  },
  {
    id: 6,
    name: "Fiat Egea Automatic",
    category: "Economy",
    image:
      "https://images.unsplash.com/photo-1634052597957-bc7f1a191c3e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
    passengers: 5,
    transmission: "Automatic",
    fuel: "Petrol",
    luggage: 2,
    price: 39,
    currency: "₺",
  },
];

export default function SearchResults() {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedTransmission, setSelectedTransmission] = useState<string[]>([]);
  const [selectedFuel, setSelectedFuel] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  const toggleFilter = (
    type: "category" | "transmission" | "fuel",
    value: string
  ) => {
    const setters = {
      category: setSelectedCategories,
      transmission: setSelectedTransmission,
      fuel: setSelectedFuel,
    };
    const getters = {
      category: selectedCategories,
      transmission: selectedTransmission,
      fuel: selectedFuel,
    };
    const current = getters[type];
    const setter = setters[type];
    if (current.includes(value)) {
      setter(current.filter((item) => item !== value));
    } else {
      setter([...current, value]);
    }
  };

  const filteredCars = carData.filter((car) => {
    if (selectedCategories.length && !selectedCategories.includes(car.category)) return false;
    if (selectedTransmission.length && !selectedTransmission.includes(car.transmission)) return false;
    if (selectedFuel.length && !selectedFuel.includes(car.fuel)) return false;
    return true;
  });

  return (
    <>
      <Header />
      <div className="pt-16 md:pt-20 min-h-screen bg-[#F9FAFB]">
        {/* Search Header */}
        <div className="bg-white border-b border-[#E5E7EB] py-4 md:py-6 lg:py-8">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12">
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <h1
                  className="text-[24px] sm:text-[28px] md:text-[32px] mb-1 md:mb-2"
                  style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
                >
                  Available Vehicles
                </h1>
                <p
                  className="text-[13px] md:text-[15px] text-[#6B7280] leading-[1.6] truncate"
                  style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
                >
                  Antalya Airport (AYT) · Apr 15 – Apr 22, 2026
                </p>
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden flex items-center gap-2 px-3 md:px-4 py-2 bg-white border border-[#E5E7EB] rounded-lg shadow-[0_2px_12px_rgba(0,0,0,0.03)] text-[13px] md:text-[14px]"
                style={{ fontWeight: 400, letterSpacing: "-0.01em" }}
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span className="hidden sm:inline">Filters</span>
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12 py-6 md:py-8 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-[280px,1fr] gap-6 lg:gap-12">
            {/* Filters Sidebar */}
            <aside
              className={`${
                showFilters
                  ? "fixed inset-0 z-50 bg-white overflow-auto lg:relative lg:z-auto"
                  : "hidden lg:block"
              }`}
            >
              <div className="lg:sticky lg:top-32">
                <div className="flex items-center justify-between p-6 lg:p-0 lg:mb-8">
                  <h2
                    className="text-[20px]"
                    style={{ fontWeight: 400 }}
                  >
                    Filters
                  </h2>
                  <button
                    onClick={() => setShowFilters(false)}
                    className="lg:hidden p-2"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-8 px-6 pb-6 lg:p-0">
                  {/* Category */}
                  <div>
                    <h3
                      className="text-[14px] mb-4"
                      style={{ fontWeight: 400, letterSpacing: "-0.01em" }}
                    >
                      CATEGORY
                    </h3>
                    <div className="space-y-3">
                      {["Economy", "SUV", "Executive", "Luxury"].map((cat) => (
                        <label
                          key={cat}
                          className="flex items-center gap-3 cursor-pointer group"
                        >
                          <input
                            type="checkbox"
                            checked={selectedCategories.includes(cat)}
                            onChange={() => toggleFilter("category", cat)}
                            className="w-4 h-4 rounded border-black/20 accent-[#2B4C3F]"
                          />
                          <span
                            className="text-[15px] group-hover:text-[#2B4C3F] transition-colors"
                            style={{ fontWeight: 300 }}
                          >
                            {cat}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Transmission */}
                  <div className="pt-6 border-t border-[#E5E7EB]">
                    <h3
                      className="text-[14px] mb-4"
                      style={{ fontWeight: 400, letterSpacing: "-0.01em" }}
                    >
                      TRANSMISSION
                    </h3>
                    <div className="space-y-3">
                      {["Automatic", "Manual"].map((trans) => (
                        <label
                          key={trans}
                          className="flex items-center gap-3 cursor-pointer group"
                        >
                          <input
                            type="checkbox"
                            checked={selectedTransmission.includes(trans)}
                            onChange={() => toggleFilter("transmission", trans)}
                            className="w-4 h-4 rounded border-black/20 accent-[#2B4C3F]"
                          />
                          <span
                            className="text-[15px] group-hover:text-[#2B4C3F] transition-colors"
                            style={{ fontWeight: 300 }}
                          >
                            {trans}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Fuel */}
                  <div className="pt-6 border-t border-[#E5E7EB]">
                    <h3
                      className="text-[14px] mb-4"
                      style={{ fontWeight: 400, letterSpacing: "-0.01em" }}
                    >
                      FUEL TYPE
                    </h3>
                    <div className="space-y-3">
                      {["Diesel", "Petrol", "Hybrid", "Electric"].map((fuel) => (
                        <label
                          key={fuel}
                          className="flex items-center gap-3 cursor-pointer group"
                        >
                          <input
                            type="checkbox"
                            checked={selectedFuel.includes(fuel)}
                            onChange={() => toggleFilter("fuel", fuel)}
                            className="w-4 h-4 rounded border-black/20 accent-[#2B4C3F]"
                          />
                          <span
                            className="text-[15px] group-hover:text-[#2B4C3F] transition-colors"
                            style={{ fontWeight: 300 }}
                          >
                            {fuel}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </aside>

            {/* Car Cards */}
            <div>
              <div className="mb-4 md:mb-6 flex items-center justify-between gap-3">
                <p
                  className="text-[13px] md:text-[14px] text-[#6B7280]"
                  style={{ fontWeight: 300, letterSpacing: "-0.01em" }}
                >
                  {filteredCars.length} vehicles available
                </p>
                <select
                  className="px-3 md:px-4 py-2 bg-white border border-[#E5E7EB] rounded-lg text-[13px] md:text-[14px] focus:outline-none focus:border-[#2B4C3F]"
                  style={{ fontWeight: 300, letterSpacing: "-0.01em" }}
                >
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                  <option>Recommended</option>
                </select>
              </div>

              <div className="space-y-4 md:space-y-5 lg:space-y-6">
                {filteredCars.map((car, idx) => (
                  <motion.div
                    key={car.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: idx * 0.05 }}
                  >
                    <Link
                      href={`/car/${car.id}`}
                      className="block bg-white border border-[#E5E7EB] rounded-lg md:rounded-xl overflow-hidden hover:border-[#1A1A1A] transition-all shadow-[0_2px_16px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_24px_rgba(0,0,0,0.08)] group"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-[300px,1fr] lg:grid-cols-[380px,1fr] gap-0">
                        {/* Car Image */}
                        <div className="relative h-[180px] md:h-[220px] bg-gradient-to-br from-[#F9FAFB] to-white overflow-hidden md:border-r border-[#E5E7EB]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={car.image}
                            alt={car.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                        </div>

                        {/* Car Details */}
                        <div className="flex flex-col justify-between p-4 md:p-5 lg:p-6">
                          <div>
                            <div className="flex items-start justify-between mb-3 md:mb-4">
                              <div className="flex-1">
                                <div className="flex items-center flex-wrap gap-1.5 md:gap-2 mb-2">
                                  <span
                                    className="px-2 py-0.5 md:px-2.5 md:py-1 bg-[#F9FAFB] text-[#6B7280] text-[10px] md:text-[11px] rounded-md border border-[#E5E7EB]"
                                    style={{ fontWeight: 400, letterSpacing: "-0.03em" }}
                                  >
                                    {car.category}
                                  </span>
                                </div>
                                <h3
                                  className="text-[18px] md:text-[21px] lg:text-[24px] mb-2 md:mb-3"
                                  style={{ fontWeight: 300, letterSpacing: "-0.03em" }}
                                >
                                  {car.name}
                                </h3>
                                <div className="flex items-center flex-wrap gap-3 md:gap-4 mb-2">
                                  <div className="flex items-center gap-1.5 text-[#2B4C3F]">
                                    <CheckCircle className="w-3 md:w-3.5 h-3 md:h-3.5" strokeWidth={2} />
                                    <span className="text-[11px] md:text-[12px]" style={{ fontWeight: 400, letterSpacing: "-0.03em" }}>
                                      Free Cancellation
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1.5 text-[#2B4C3F]">
                                    <Zap className="w-3 md:w-3.5 h-3 md:h-3.5" strokeWidth={2} />
                                    <span className="text-[11px] md:text-[12px]" style={{ fontWeight: 400, letterSpacing: "-0.03em" }}>
                                      Instant Confirmation
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center flex-wrap gap-4 md:gap-6 lg:gap-8">
                              <div className="flex items-center gap-1.5 md:gap-2 text-[#6B7280]">
                                <Users className="w-3.5 md:w-4 h-3.5 md:h-4" strokeWidth={1.5} />
                                <span className="text-[13px] md:text-[14px]" style={{ fontWeight: 300, letterSpacing: "-0.03em" }}>
                                  {car.passengers}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 md:gap-2 text-[#6B7280]">
                                <Briefcase className="w-3.5 md:w-4 h-3.5 md:h-4" strokeWidth={1.5} />
                                <span className="text-[13px] md:text-[14px]" style={{ fontWeight: 300, letterSpacing: "-0.03em" }}>
                                  {car.luggage}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 md:gap-2 text-[#6B7280]">
                                <Settings className="w-3.5 md:w-4 h-3.5 md:h-4" strokeWidth={1.5} />
                                <span className="text-[13px] md:text-[14px]" style={{ fontWeight: 300, letterSpacing: "-0.03em" }}>
                                  {car.transmission}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 md:gap-2 text-[#6B7280]">
                                <Fuel className="w-3.5 md:w-4 h-3.5 md:h-4" strokeWidth={1.5} />
                                <span className="text-[13px] md:text-[14px]" style={{ fontWeight: 300, letterSpacing: "-0.03em" }}>
                                  {car.fuel}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-end justify-between pt-4 md:pt-5 lg:pt-6 mt-4 md:mt-5 lg:mt-6 border-t border-[#E5E7EB]">
                            <div>
                              <p className="text-[10px] md:text-[12px] text-[#6B7280] mb-1 md:mb-2" style={{ fontWeight: 400, letterSpacing: "-0.03em" }}>
                                TOTAL FOR 7 DAYS
                              </p>
                              <p className="text-[28px] md:text-[32px] lg:text-[36px] leading-none mb-0.5 md:mb-1" style={{ fontWeight: 300, letterSpacing: "-0.03em" }}>
                                {car.currency}{car.price * 7}
                              </p>
                              <p className="text-[12px] md:text-[14px] text-[#6B7280]" style={{ fontWeight: 300, letterSpacing: "-0.03em" }}>
                                {car.currency}{car.price} per day
                              </p>
                            </div>
                            <div className="px-5 md:px-6 lg:px-8 py-2.5 md:py-3 lg:py-3.5 bg-[#1A1A1A] text-white rounded-full group-hover:bg-[#2B4C3F] transition-colors text-[13px] md:text-[14px] whitespace-nowrap" style={{ fontWeight: 400, letterSpacing: "-0.03em" }}>
                              View Details
                            </div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
