'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Destination } from '@/types';
import { MapPin, Star, ExternalLink, Compass } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface InteractiveMapProps {
  destinations: Destination[];
  selectedDestinationId?: number;
}

export default function InteractiveMap({ destinations, selectedDestinationId }: InteractiveMapProps) {
  const { language } = useLanguage();
  const [activeDest, setActiveDest] = useState<Destination | null>(
    destinations.find(d => d.destination_id === selectedDestinationId) || destinations[0] || null
  );

  // Bangladesh Bounds: Lat 20.6 to 26.6, Lng 88.0 to 92.8
  const minLat = 20.6;
  const maxLat = 26.6;
  const minLng = 88.0;
  const maxLng = 92.8;

  // Convert GPS Coordinates to CSS percentages for responsive SVG/Canvas map
  const getCoordinatesPct = (lat: number, lng: number) => {
    const x = ((lng - minLng) / (maxLng - minLng)) * 100;
    const y = ((maxLat - lat) / (maxLat - minLat)) * 100;
    return {
      left: `${Math.max(5, Math.min(95, x))}%`,
      top: `${Math.max(5, Math.min(95, y))}%`
    };
  };

  return (
    <div className="relative bg-gradient-to-b from-teal-950/20 to-emerald-950/40 rounded-3xl border border-emerald-500/20 overflow-hidden shadow-2xl p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800 gap-3">
        <div>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Compass className="w-5 h-5 text-emerald-500" />
            <span>{language === 'bn' ? 'বাংলাদেশ মানচিত্রে দর্শনীয় স্থানসমূহ' : 'Bangladesh Interactive Geographic Map'}</span>
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {language === 'bn' ? 'যেকোনো পিনে ক্লিক করে বিস্তারিত তথ্য ও অবস্থান দেখুন' : 'Click any location pin across 64 districts to inspect live coordinates and details'}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            OpenStreetMap Engine
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
        {/* Map Plotting Canvas Area */}
        <div className="lg:col-span-2 relative h-[420px] sm:h-[480px] bg-emerald-900/10 dark:bg-zinc-950/60 rounded-2xl border border-emerald-500/10 overflow-hidden flex items-center justify-center p-4">
          {/* Subtle stylized Bangladesh Outline Grid */}
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]"></div>

          {/* Compass Rose */}
          <div className="absolute top-4 right-4 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-[10px] font-mono text-zinc-500 flex flex-col items-center shadow-sm">
            <span className="font-bold text-emerald-600">N ↑</span>
            <span>20.6° - 26.6° N</span>
            <span>88.0° - 92.8° E</span>
          </div>

          {/* River / Land Stylized SVG Contour representation */}
          <svg className="w-full h-full max-w-[400px] max-h-[440px] text-emerald-500/20 fill-emerald-500/5 stroke-emerald-500/20" viewBox="0 0 100 100">
            {/* Abstract boundary representing Bangladesh outline */}
            <path
              d="M 35 10 Q 55 8 70 18 Q 85 28 80 50 Q 92 65 92 88 Q 80 92 65 82 Q 50 86 35 78 Q 20 82 22 65 Q 12 45 20 30 Z"
              strokeWidth="0.8"
              strokeDasharray="2 1"
            />
            {/* Major Rivers (Padma, Jamuna, Meghna) abstract flows */}
            <path d="M 40 10 Q 42 35 50 50 Q 58 65 65 82" strokeWidth="0.6" stroke="rgba(56, 189, 248, 0.4)" fill="none" />
            <path d="M 70 20 Q 60 40 50 50" strokeWidth="0.6" stroke="rgba(56, 189, 248, 0.4)" fill="none" />
          </svg>

          {/* Pins mapped by actual GPS Coordinates */}
          {destinations.map((dest) => {
            const pos = getCoordinatesPct(dest.lat, dest.lng);
            const isSelected = activeDest?.destination_id === dest.destination_id;
            return (
              <button
                key={dest.destination_id}
                onClick={() => setActiveDest(dest)}
                style={{ left: pos.left, top: pos.top }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 group transition-transform ${
                  isSelected ? 'scale-125 z-30' : 'hover:scale-110 z-20'
                }`}
                title={dest.destination_name}
              >
                <div
                  className={`relative flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full shadow-lg transition-colors ${
                    isSelected
                      ? 'bg-amber-500 text-white ring-4 ring-amber-400/40'
                      : 'bg-emerald-600 text-white hover:bg-emerald-500'
                  }`}
                >
                  <MapPin className="w-4 h-4" />
                </div>
                {/* Tooltip on Hover */}
                <div className="hidden sm:group-hover:block absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 px-2 py-1 bg-zinc-900 text-white text-[10px] rounded whitespace-nowrap shadow-md pointer-events-none z-40">
                  {language === 'bn' && dest.destination_name_bn ? dest.destination_name_bn : dest.destination_name}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Destination Preview Card */}
        <div className="flex flex-col justify-between bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 shadow-sm">
          {activeDest ? (
            <div className="space-y-4">
              <div className="relative h-44 rounded-xl overflow-hidden group">
                <img
                  src={activeDest.image}
                  alt={activeDest.destination_name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-2.5 left-2.5 px-2.5 py-1 bg-zinc-900/80 backdrop-blur-md rounded-md text-[11px] font-semibold text-emerald-400">
                  {activeDest.category}
                </div>
                <div className="absolute top-2.5 right-2.5 px-2 py-1 bg-amber-500 text-white rounded-md text-[11px] font-bold flex items-center gap-1 shadow-sm">
                  <Star className="w-3 h-3 fill-white" />
                  <span>{activeDest.avg_rating}</span>
                </div>
              </div>

              <div>
                <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mb-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  <span>{activeDest.district_name} District</span>
                </div>
                <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-100 line-clamp-1">
                  {language === 'bn' && activeDest.destination_name_bn
                    ? activeDest.destination_name_bn
                    : activeDest.destination_name}
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1">
                  {language === 'bn' && activeDest.description_bn
                    ? activeDest.description_bn
                    : activeDest.description}
                </p>
              </div>

              <div className="p-3 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl space-y-1.5 text-xs">
                <div className="flex justify-between text-zinc-600 dark:text-zinc-300">
                  <span>GPS Coordinates:</span>
                  <span className="font-mono font-medium">{activeDest.lat.toFixed(4)}° N, {activeDest.lng.toFixed(4)}° E</span>
                </div>
                <div className="flex justify-between text-zinc-600 dark:text-zinc-300">
                  <span>Est. Daily Budget:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">BDT {activeDest.estimated_cost_per_day?.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <Link
                  href={`/destinations/${activeDest.destination_id}`}
                  className="flex-1 text-center py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
                >
                  {language === 'bn' ? 'সম্পূর্ণ তথ্য দেখুন' : 'Explore Destination'}
                </Link>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${activeDest.lat},${activeDest.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 border border-zinc-200 dark:border-zinc-700 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-colors"
                  title="Open in Google Maps / Satellite"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-zinc-400 text-xs text-center py-12">
              Select a pin on the map to preview destination details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
