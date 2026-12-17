'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { District, Destination } from '@/types';
import { useLanguage } from '@/context/LanguageContext';
import { useLocation } from '@/context/LocationContext';
import { getDistanceKm, estimateRoadHours } from '@/lib/geo';
import WeatherWidget from '@/components/WeatherWidget';
import { MapPin, Search, ArrowRight, ExternalLink, Navigation, Sparkles, X } from 'lucide-react';

const DIVISIONS = ['All', 'Dhaka', 'Chattogram', 'Sylhet', 'Rajshahi', 'Khulna', 'Barishal', 'Rangpur', 'Mymensingh'];

function DistrictsContent() {
  const searchParams = useSearchParams();
  const initialDistrictParam = searchParams.get('district');
  const initialDivisionParam = searchParams.get('division');

  const { language, formatPrice } = useLanguage();
  const { userLocation } = useLocation();
  const isBn = language === 'bn';

  const [districts, setDistricts] = useState<District[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [search, setSearch] = useState('');
  const [selectedDivision, setSelectedDivision] = useState(initialDivisionParam || 'All');
  const [activeDistrict, setActiveDistrict] = useState<District | null>(null);

  useEffect(() => {
    async function loadDistricts() {
      try {
        const [distRes, destRes] = await Promise.all([
          fetch('/api/districts'),
          fetch('/api/destinations')
        ]);
        const distData = await distRes.json();
        const destData = await destRes.json();

        if (distData.districts) {
          setDistricts(distData.districts);
          if (initialDistrictParam) {
            const match = distData.districts.find(
              (d: District) => d.district_name.toLowerCase() === initialDistrictParam.toLowerCase()
            );
            if (match) setActiveDistrict(match);
          }
        }
        if (destData.destinations) setDestinations(destData.destinations);
      } catch (err) {
        console.error('Districts error:', err);
      }
    }
    loadDistricts();
  }, [initialDistrictParam]);

  const filteredDistricts = districts.filter(d => {
    if (selectedDivision !== 'All' && d.division.toLowerCase() !== selectedDivision.toLowerCase()) {
      return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      const match =
        d.district_name.toLowerCase().includes(q) ||
        (d.district_name_bn && d.district_name_bn.includes(q)) ||
        d.description.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const activeDistrictDestinations = activeDistrict
    ? destinations.filter(d => d.district_id === activeDistrict.district_id)
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400 text-xs font-semibold">
          <MapPin className="w-3.5 h-3.5" />
          <span>{isBn ? 'সকল ৬৪টি জেলা' : 'Complete 64 Districts Registry'}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 dark:text-zinc-100">
          {isBn ? 'বাংলাদেশের ৬৪ জেলা ডিরেক্টরি' : 'Explore All 64 Districts of Bangladesh'}
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {isBn
            ? 'যেকোনো জেলায় ক্লিক করে সরাসরি আবহাওয়া, দূরত্ব এবং দর্শনীয় স্থান দেখুন।'
            : 'Click any district card for live weather, travel distance from Dhaka, and curated attractions.'}
        </p>
      </div>

      {/* Search & Division Filters */}
      <div className="space-y-4">
        <div className="max-w-xl mx-auto relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isBn ? 'জেলার নাম দিয়ে খুঁজুন (উদা: সিলেট, বান্দরবান)...' : 'Search by district name or keywords (e.g., Cox\'s Bazar, Sylhet)...'}
            className="w-full pl-11 pr-4 py-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm"
          />
        </div>

        <div className="flex items-center justify-center gap-1.5 flex-wrap">
          {DIVISIONS.map((div) => {
            const isSelected = selectedDivision === div;
            return (
              <button
                key={div}
                onClick={() => setSelectedDivision(div)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                    : 'bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:border-emerald-500'
                }`}
              >
                {div === 'All' ? (isBn ? 'সব বিভাগ' : 'All Divisions') : div}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-between items-center text-xs text-zinc-500 dark:text-zinc-400 px-1 border-b border-zinc-200 dark:border-zinc-800 pb-3">
        <span>
          Showing <strong className="text-zinc-900 dark:text-zinc-100">{filteredDistricts.length}</strong> of 64 districts
        </span>
        {selectedDivision !== 'All' && (
          <span className="text-emerald-600 dark:text-emerald-400 font-medium">
            Division: {selectedDivision}
          </span>
        )}
      </div>

      {/* Grid of Districts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filteredDistricts.map((district) => {
          const distKm = getDistanceKm(userLocation.lat, userLocation.lng, district.lat, district.lng);
          const spotCount = destinations.filter(d => d.district_id === district.district_id).length;
          return (
            <div
              key={district.district_id}
              onClick={() => setActiveDistrict(district)}
              className="cursor-pointer group bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-[11px] font-bold">
                    {district.division}
                  </span>
                  <span className="text-[10px] font-mono text-zinc-400">
                    {distKm} km • {estimateRoadHours(distKm)}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 transition-colors">
                    {district.district_name}
                  </h3>
                  <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {district.district_name_bn}
                  </p>
                </div>

                <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                  {isBn && district.description_bn ? district.description_bn : district.description}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <span>{isBn ? 'লাইভ তথ্য দেখুন' : `Live Guide${spotCount > 0 ? ` (${spotCount} spots)` : ''}`}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${district.lat},${district.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-1"
                  title="View on Map"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live District Modal */}
      {activeDistrict && (
        <div
          onClick={() => setActiveDistrict(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl space-y-5 my-8 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {activeDistrict.division} Division
                </span>
                <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 mt-0.5">
                  {activeDistrict.district_name} ({activeDistrict.district_name_bn})
                </h2>
                <div className="flex items-center gap-3 text-xs text-zinc-500 mt-1">
                  <span className="flex items-center gap-1">
                    <Navigation className="w-3.5 h-3.5 text-emerald-500" />
                    {getDistanceKm(userLocation.lat, userLocation.lng, activeDistrict.lat, activeDistrict.lng)} km from {userLocation.name} ({estimateRoadHours(getDistanceKm(userLocation.lat, userLocation.lng, activeDistrict.lat, activeDistrict.lng))})
                  </span>
                </div>
              </div>
              <button
                onClick={() => setActiveDistrict(null)}
                className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {isBn && activeDistrict.description_bn ? activeDistrict.description_bn : activeDistrict.description}
            </p>

            {/* Live Weather inside District Modal */}
            <WeatherWidget lat={activeDistrict.lat} lng={activeDistrict.lng} />

            {/* Spots inside this district */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                {isBn ? 'এই জেলার দর্শনীয় স্থানসমূহ' : 'Featured Destinations in this District'} ({activeDistrictDestinations.length})
              </h3>
              {activeDistrictDestinations.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeDistrictDestinations.map((spot) => (
                    <Link
                      key={spot.destination_id}
                      href={`/destinations/${spot.destination_id}`}
                      className="flex items-center gap-3 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500 transition-colors"
                    >
                      <img src={spot.image} alt={spot.destination_name} className="w-12 h-12 rounded-lg object-cover shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                          {isBn && spot.destination_name_bn ? spot.destination_name_bn : spot.destination_name}
                        </div>
                        <div className="text-[11px] text-emerald-600 font-semibold">
                          {formatPrice(spot.estimated_cost_per_day)} / day
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-zinc-400 p-3 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl">
                  {isBn
                    ? 'এই জেলার জন্য এআই ভ্রমণ সূচি তৈরি করতে নিচের বাটনে ক্লিক করুন।'
                    : 'No curated spots pinned yet—launch the AI Trip Planner below to build a custom itinerary for this district!'}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <Link
                href={`/destinations?district_id=${activeDistrict.district_id}`}
                className="px-4 py-2 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl text-xs font-bold text-zinc-700 dark:text-zinc-200"
              >
                {isBn ? 'তালিকা দেখুন' : 'View Directory'}
              </Link>
              <Link
                href={`/ai-trip?preference=${encodeURIComponent(activeDistrict.district_name)}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isBn ? `${activeDistrict.district_name_bn} এআই ট্রিপ` : `Generate AI Trip for ${activeDistrict.district_name}`}</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DistrictsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-zinc-500">Loading 64 districts...</div>}>
      <DistrictsContent />
    </Suspense>
  );
}
