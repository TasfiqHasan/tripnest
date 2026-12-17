'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Destination, District } from '@/types';
import { useLanguage } from '@/context/LanguageContext';
import { useLocation } from '@/context/LocationContext';
import { getDistanceKm, estimateRoadHours, getWeatherSummary } from '@/lib/geo';
import InteractiveMap from '@/components/InteractiveMap';
import {
  Search,
  MapPin,
  Star,
  Heart,
  Compass,
  Map,
  LayoutGrid,
  GitCompare,
  X,
  ArrowRight,
  Thermometer
} from 'lucide-react';

type SortOption = 'rating' | 'budget_asc' | 'distance_asc' | 'reviews';

function DestinationsContent() {
  const searchParams = useSearchParams();
  const districtParam = searchParams.get('district_id');
  const queryParam = searchParams.get('search');

  const { language, formatPrice, t } = useLanguage();
  const { userLocation } = useLocation();
  const isBn = language === 'bn';

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [destWeather, setDestWeather] = useState<Record<number, { temp: number; code: number }>>({});
  const [districts, setDistricts] = useState<District[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [search, setSearch] = useState(queryParam || '');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDistrict, setSelectedDistrict] = useState(districtParam || 'All');
  const [sortBy, setSortBy] = useState<SortOption>('rating');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  // Compare Mode states
  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [destRes, distRes, favRes] = await Promise.all([
          fetch('/api/destinations'),
          fetch('/api/districts'),
          fetch('/api/favorites')
        ]);
        const destData = await destRes.json();
        const distData = await distRes.json();
        const favData = await favRes.json();

        if (destData.destinations) {
          setDestinations(destData.destinations);
          // Batch live temperatures via Open-Meteo
          try {
            const list: Destination[] = destData.destinations;
            const lats = list.map(d => d.lat).join(',');
            const lngs = list.map(d => d.lng).join(',');
            const wRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&current=temperature_2m,weather_code`);
            const wData = await wRes.json();
            const map: Record<number, { temp: number; code: number }> = {};
            if (Array.isArray(wData)) {
              wData.forEach((entry: any, i: number) => {
                if (typeof entry?.current?.temperature_2m === 'number' && list[i]) {
                  map[list[i].destination_id] = {
                    temp: Math.round(entry.current.temperature_2m),
                    code: entry.current.weather_code ?? 0
                  };
                }
              });
            }
            setDestWeather(map);
          } catch {}
        }
        if (distData.districts) setDistricts(distData.districts);
        if (favData.favorites) {
          setFavorites(favData.favorites.map((f: any) => f.destination_id));
        }
      } catch (err) {
        console.error('Destinations load error:', err);
      }
    }
    loadData();
  }, []);

  const toggleFavorite = async (e: React.MouseEvent, destId: number) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destination_id: destId })
      });
      const data = await res.json();
      if (data.isFavorited) {
        setFavorites([...favorites, destId]);
      } else {
        setFavorites(favorites.filter(id => id !== destId));
      }
    } catch {}
  };

  const toggleCompare = (destId: number) => {
    if (compareIds.includes(destId)) {
      setCompareIds(compareIds.filter(id => id !== destId));
    } else if (compareIds.length < 3) {
      setCompareIds([...compareIds, destId]);
    }
  };

  const filteredDestinations = destinations
    .filter(d => {
      if (selectedCategory !== 'All' && d.category !== selectedCategory) return false;
      if (selectedDistrict !== 'All' && d.district_id !== Number(selectedDistrict)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          d.destination_name.toLowerCase().includes(q) ||
          (d.destination_name_bn && d.destination_name_bn.includes(q)) ||
          (d.district_name && d.district_name.toLowerCase().includes(q)) ||
          d.description.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'budget_asc') return (a.estimated_cost_per_day || 0) - (b.estimated_cost_per_day || 0);
      if (sortBy === 'distance_asc') return getDistanceKm(userLocation.lat, userLocation.lng, a.lat, a.lng) - getDistanceKm(userLocation.lat, userLocation.lng, b.lat, b.lng);
      if (sortBy === 'reviews') return b.rating_count - a.rating_count;
      return b.avg_rating - a.avg_rating;
    });

  const comparedDestinations = destinations.filter(d => compareIds.includes(d.destination_id));
  const CATEGORIES = ['All', 'Natural', 'Historical', 'Beach', 'Hills', 'Cultural', 'Adventure', 'Religious'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Compass className="w-8 h-8 text-emerald-600" />
            <span>{isBn ? 'দর্শনীয় স্থান নির্দেশিকা' : 'Destinations Directory'}</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {isBn
              ? 'বাংলাদেশের ৬৪ জেলার শীর্ষ প্রাকৃতিক, ঐতিহাসিক, সমুদ্র ও পাহাড়ি পর্যটন স্পটসমূহ তুলনা ও অন্বেষণ করুন।'
              : 'Filter, sort by distance or budget, and compare up to 3 spots side by side.'}
          </p>
        </div>

        <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl self-start">
          <button
            onClick={() => setViewMode('grid')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'grid'
                ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Grid</span>
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'map'
                ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            <span>Map View</span>
          </button>
        </div>
      </div>

      {/* Filter & Sort Bar */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isBn ? 'স্থান বা জেলার নাম লিখুন...' : 'Search spots or keywords...'}
              className="w-full pl-10 pr-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">All 64 Districts</option>
              {districts.map((d) => (
                <option key={d.district_id} value={d.district_id}>
                  {d.district_name} ({d.division})
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="rating">{isBn ? 'সেরা রেটিং' : 'Sort: Top Rated'}</option>
              <option value="budget_asc">{isBn ? 'কম বাজেট আগে' : 'Sort: Lowest Daily Cost'}</option>
              <option value="distance_asc">{isBn ? `${userLocation.nameBn} থেকে কাছে` : `Sort: Closest to ${userLocation.name}`}</option>
              <option value="reviews">{isBn ? 'জনপ্রিয়তা (রিভিউ)' : 'Sort: Most Reviewed'}</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 pt-2 border-t border-zinc-100 dark:border-zinc-800">
          <span>
            Found <strong className="text-zinc-900 dark:text-zinc-100">{filteredDestinations.length}</strong> matching destinations
          </span>
          {(selectedCategory !== 'All' || selectedDistrict !== 'All' || search) && (
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSelectedDistrict('All');
                setSearch('');
              }}
              className="text-xs text-rose-500 hover:underline font-semibold"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {viewMode === 'map' ? (
        <InteractiveMap destinations={filteredDestinations} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDestinations.map((dest) => {
            const isFav = favorites.includes(dest.destination_id);
            const isCompared = compareIds.includes(dest.destination_id);
            const distKm = getDistanceKm(userLocation.lat, userLocation.lng, dest.lat, dest.lng);
            const liveW = destWeather[dest.destination_id];

            return (
              <div
                key={dest.destination_id}
                className={`group relative bg-white dark:bg-zinc-900 rounded-2xl border overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between ${
                  isCompared ? 'border-amber-500 ring-2 ring-amber-500/30' : 'border-zinc-200 dark:border-zinc-800'
                }`}
              >
                <div>
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={dest.image}
                      alt={dest.destination_name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none"></div>

                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="px-2.5 py-1 bg-zinc-900/80 backdrop-blur-md rounded-md text-[11px] font-semibold text-emerald-400">
                        {dest.category}
                      </span>
                      {liveW && (
                        <span className="px-2 py-1 bg-zinc-900/80 backdrop-blur-md rounded-md text-[11px] font-bold text-sky-300 flex items-center gap-1">
                          <Thermometer className="w-3 h-3 text-amber-400" />
                          {liveW.temp}°C
                        </span>
                      )}
                    </div>

                    <button
                      onClick={(e) => toggleFavorite(e, dest.destination_id)}
                      className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-transform active:scale-90 ${
                        isFav
                          ? 'bg-rose-500 text-white'
                          : 'bg-black/40 text-white hover:bg-black/60'
                      }`}
                      title="Save to Favorites"
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-white' : ''}`} />
                    </button>

                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white/90">
                      <span className="flex items-center gap-1 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                        {dest.district_name}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-black/50 backdrop-blur-sm text-[10px]">
                        {distKm} km • {estimateRoadHours(distKm)}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-500" />
                        <span>{dest.avg_rating}</span>
                        <span className="text-zinc-400 font-normal">({dest.rating_count})</span>
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatPrice(dest.estimated_cost_per_day)}</span> / day
                      </div>
                    </div>

                    <h3 className="font-bold text-zinc-900 dark:text-zinc-100 text-base line-clamp-1 group-hover:text-emerald-600 transition-colors">
                      {isBn && dest.destination_name_bn ? dest.destination_name_bn : dest.destination_name}
                    </h3>

                    <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                      {isBn && dest.description_bn ? dest.description_bn : dest.description}
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center gap-2">
                  <Link
                    href={`/destinations/${dest.destination_id}`}
                    className="flex-1 text-center py-2 px-3 bg-zinc-100 dark:bg-zinc-800 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 text-zinc-700 dark:text-zinc-200 rounded-xl text-xs font-bold transition-all"
                  >
                    {t('view_details')}
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleCompare(dest.destination_id)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 border transition-colors ${
                      isCompared
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-amber-500'
                    }`}
                    title="Compare up to 3 spots"
                  >
                    <GitCompare className="w-3.5 h-3.5" />
                    <span>{isCompared ? 'Added' : 'Compare'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Compare Bar */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 bg-zinc-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-zinc-700 flex items-center gap-4">
          <div className="text-xs font-semibold">
            <span className="text-amber-400 font-bold">{compareIds.length}/3</span> selected to compare
          </div>
          <button
            onClick={() => setShowCompareModal(true)}
            disabled={compareIds.length < 2}
            className="px-4 py-1.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition-colors"
          >
            Compare Side-by-Side
          </button>
          <button
            onClick={() => setCompareIds([])}
            className="text-xs text-zinc-400 hover:text-white"
          >
            Clear
          </button>
        </div>
      )}

      {/* Comparison Modal */}
      {showCompareModal && comparedDestinations.length >= 2 && (
        <div
          onClick={() => setShowCompareModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 max-w-4xl w-full shadow-2xl space-y-5 my-8 overflow-x-auto"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <h2 className="text-lg font-extrabold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <GitCompare className="w-5 h-5 text-amber-500" />
                <span>{isBn ? 'তুলনামূলক পর্যালোচনা' : 'Destination Side-by-Side Comparison'}</span>
              </h2>
              <button onClick={() => setShowCompareModal(false)} className="p-1 text-zinc-400 hover:text-zinc-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800">
                  <th className="p-3 text-zinc-400 font-semibold">Feature</th>
                  {comparedDestinations.map(d => (
                    <th key={d.destination_id} className="p-3 font-bold text-zinc-900 dark:text-zinc-100">
                      {isBn && d.destination_name_bn ? d.destination_name_bn : d.destination_name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                <tr>
                  <td className="p-3 font-semibold text-zinc-500">District & Category</td>
                  {comparedDestinations.map(d => (
                    <td key={d.destination_id} className="p-3">{d.district_name} • {d.category}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-zinc-500">Est. Daily Cost</td>
                  {comparedDestinations.map(d => (
                    <td key={d.destination_id} className="p-3 font-bold text-emerald-600 dark:text-emerald-400">
                      {formatPrice(d.estimated_cost_per_day)} / day
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-zinc-500">Distance from {userLocation.name}</td>
                  {comparedDestinations.map(d => {
                    const km = getDistanceKm(userLocation.lat, userLocation.lng, d.lat, d.lng);
                    return <td key={d.destination_id} className="p-3">{km} km ({estimateRoadHours(km)})</td>;
                  })}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-zinc-500">Live Weather</td>
                  {comparedDestinations.map(d => {
                    const w = destWeather[d.destination_id];
                    return (
                      <td key={d.destination_id} className="p-3 font-semibold text-sky-600 dark:text-sky-400">
                        {w ? `${w.temp}°C • ${getWeatherSummary(w.code, isBn)}` : '—'}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-zinc-500">Rating</td>
                  {comparedDestinations.map(d => (
                    <td key={d.destination_id} className="p-3 text-amber-500 font-bold">
                      ★ {d.avg_rating} ({d.rating_count})
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-zinc-500">Best Season</td>
                  {comparedDestinations.map(d => (
                    <td key={d.destination_id} className="p-3 text-zinc-600 dark:text-zinc-300">
                      {isBn && d.best_season_bn ? d.best_season_bn : (d.best_season || 'Oct – Mar')}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-zinc-500">Local Food</td>
                  {comparedDestinations.map(d => (
                    <td key={d.destination_id} className="p-3 text-zinc-600 dark:text-zinc-300">
                      {(d.local_food || []).slice(0, 2).join(', ') || 'Local specialties'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3"></td>
                  {comparedDestinations.map(d => (
                    <td key={d.destination_id} className="p-3">
                      <Link
                        href={`/destinations/${d.destination_id}`}
                        className="inline-flex items-center gap-1 text-emerald-600 font-bold hover:underline"
                      >
                        <span>Explore</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DestinationsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-zinc-500">Loading destinations...</div>}>
      <DestinationsContent />
    </Suspense>
  );
}
