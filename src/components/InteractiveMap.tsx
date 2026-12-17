'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Destination } from '@/types';
import { MapPin, Star, ExternalLink, Compass } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

const LeafletCanvas = dynamic(() => import('./LeafletCanvas'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[420px] sm:h-[480px] rounded-2xl bg-zinc-100 dark:bg-zinc-900 animate-pulse flex items-center justify-center text-xs text-zinc-400">
      Loading OpenStreetMap tiles...
    </div>
  )
});

interface InteractiveMapProps {
  destinations: Destination[];
  selectedDestinationId?: number;
  showRoute?: boolean;
  compact?: boolean;
}

export default function InteractiveMap({
  destinations,
  selectedDestinationId,
  showRoute = false,
  compact = false
}: InteractiveMapProps) {
  const { language, t } = useLanguage();
  const [activeDest, setActiveDest] = useState<Destination | null>(
    destinations.find(d => d.destination_id === selectedDestinationId) || destinations[0] || null
  );

  useEffect(() => {
    if (destinations.length > 0 && (!activeDest || !destinations.some(d => d.destination_id === activeDest.destination_id))) {
      setActiveDest(destinations.find(d => d.destination_id === selectedDestinationId) || destinations[0]);
    }
  }, [destinations, selectedDestinationId, activeDest]);

  if (compact && destinations.length > 0) {
    return (
      <div className="space-y-2">
        <LeafletCanvas
          destinations={destinations}
          selectedId={activeDest?.destination_id}
          onSelect={setActiveDest}
          showRoute={showRoute}
          heightClass="h-[300px]"
        />
      </div>
    );
  }

  return (
    <div className="relative bg-gradient-to-b from-teal-950/15 to-emerald-950/30 rounded-3xl border border-emerald-500/20 overflow-hidden shadow-2xl p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800 gap-3">
        <div>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Compass className="w-5 h-5 text-emerald-500" />
            <span>{t('map_title')}</span>
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {t('map_subtitle')}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            Leaflet • OpenStreetMap Live
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
        {/* Live Leaflet Map */}
        <div className="lg:col-span-2">
          <LeafletCanvas
            destinations={destinations}
            selectedId={activeDest?.destination_id}
            onSelect={setActiveDest}
            showRoute={showRoute}
          />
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
                  <span>{t('gps_coordinates')}:</span>
                  <span className="font-mono font-medium">{activeDest.lat.toFixed(4)}° N, {activeDest.lng.toFixed(4)}° E</span>
                </div>
                <div className="flex justify-between text-zinc-600 dark:text-zinc-300">
                  <span>{t('estimated_daily_cost')}:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">BDT {activeDest.estimated_cost_per_day?.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <Link
                  href={`/destinations/${activeDest.destination_id}`}
                  className="flex-1 text-center py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
                >
                  {t('view_details')}
                </Link>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${activeDest.lat},${activeDest.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 border border-zinc-200 dark:border-zinc-700 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-colors"
                  title="Open in Google Maps"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-zinc-400 text-xs text-center py-12">
              {t('map_subtitle')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
