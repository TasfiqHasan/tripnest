'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { District } from '@/types';
import { useLanguage } from '@/context/LanguageContext';
import { MapPin, Search, Globe, ArrowRight, ExternalLink } from 'lucide-react';

const DIVISIONS = ['All', 'Dhaka', 'Chattogram', 'Sylhet', 'Rajshahi', 'Khulna', 'Barishal', 'Rangpur', 'Mymensingh'];

export default function DistrictsPage() {
  const { language, t } = useLanguage();
  const [districts, setDistricts] = useState<District[]>([]);
  const [search, setSearch] = useState('');
  const [selectedDivision, setSelectedDivision] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDistricts() {
      try {
        const res = await fetch('/api/districts');
        const data = await res.json();
        if (data.districts) setDistricts(data.districts);
      } catch (err) {
        console.error('Districts error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDistricts();
  }, []);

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400 text-xs font-semibold">
          <MapPin className="w-3.5 h-3.5" />
          <span>{language === 'bn' ? 'সকল ৬৪টি জেলা' : 'Complete 64 Districts Registry'}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 dark:text-zinc-100">
          {language === 'bn' ? 'বাংলাদেশের ৬৪ জেলা ডিরেক্টরি' : 'Explore All 64 Districts of Bangladesh'}
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {language === 'bn'
            ? 'প্রতিটি জেলার ইতিহাস, সংস্কৃতি, ভৌগোলিক অবস্থান এবং অনন্য দর্শনীয় স্থান সম্পর্কে জানুন।'
            : 'Detailed guides, coordinates, attractions, and cultural significance across all 8 administrative divisions.'}
        </p>
      </div>

      {/* Search & Division Filters */}
      <div className="space-y-4">
        {/* Search Input */}
        <div className="max-w-xl mx-auto relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={language === 'bn' ? 'জেলার নাম দিয়ে খুঁজুন (উদা: সিলেট, বান্দরবান)...' : 'Search by district name or keywords (e.g., Cox\'s Bazar, Sylhet)...'}
            className="w-full pl-11 pr-4 py-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm"
          />
        </div>

        {/* Division Pills */}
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
                {div === 'All' ? (language === 'bn' ? 'সব বিভাগ' : 'All Divisions') : div}
              </button>
            );
          })}
        </div>
      </div>

      {/* Counter */}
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
        {filteredDistricts.map((district) => (
          <div
            key={district.district_id}
            className="group bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-[11px] font-bold">
                  {district.division} Division
                </span>
                <span className="text-[10px] font-mono text-zinc-400">
                  {district.lat.toFixed(2)}°N, {district.lng.toFixed(2)}°E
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
                {language === 'bn' && district.description_bn ? district.description_bn : district.description}
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
              <Link
                href={`/destinations?district_id=${district.district_id}`}
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
              >
                <span>{language === 'bn' ? 'স্পটগুলো দেখুন' : 'Explore Spots'}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${district.lat},${district.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-1"
                title="View on Map"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
