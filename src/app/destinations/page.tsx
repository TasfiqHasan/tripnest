'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Destination, District } from '@/types';
import { useLanguage } from '@/context/LanguageContext';
import InteractiveMap from '@/components/InteractiveMap';
import { 
  Search, 
  MapPin, 
  Star, 
  Heart, 
  Compass, 
  Map, 
  LayoutGrid, 
  Filter,
  ArrowRight
} from 'lucide-react';

function DestinationsContent() {
  const searchParams = useSearchParams();
  const districtParam = searchParams.get('district_id');
  const queryParam = searchParams.get('search');

  const { language, t } = useLanguage();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [search, setSearch] = useState(queryParam || '');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDistrict, setSelectedDistrict] = useState(districtParam || 'All');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [loading, setLoading] = useState(true);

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

        if (destData.destinations) setDestinations(destData.destinations);
        if (distData.districts) setDistricts(distData.districts);
        if (favData.favorites) {
          setFavorites(favData.favorites.map((f: any) => f.destination_id));
        }
      } catch (err) {
        console.error('Destinations load error:', err);
      } finally {
        setLoading(false);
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

  const filteredDestinations = destinations.filter(d => {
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
  });

  const CATEGORIES = ['All', 'Natural', 'Historical', 'Beach', 'Hills', 'Cultural', 'Adventure', 'Religious'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Compass className="w-8 h-8 text-emerald-600" />
            <span>{language === 'bn' ? 'দর্শনীয় স্থান নির্দেশিকা' : 'Destinations Directory'}</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {language === 'bn'
              ? 'বাংলাদেশের ৬৪ জেলার শীর্ষ প্রাকৃতিক, ঐতিহাসিক, সমুদ্র ও পাহাড়ি পর্যটন স্পটসমূহ।'
              : 'Discover top beaches, cloud valleys, mangrove sanctuaries, and ancient archaeological wonders.'}
          </p>
        </div>

        {/* View Toggle */}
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

      {/* Filter Bar */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={language === 'bn' ? 'স্থান বা জেলার নাম লিখুন...' : 'Search spots or keywords...'}
              className="w-full pl-10 pr-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* District Select */}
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

          {/* Category Select */}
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
        </div>

        {/* Quick count */}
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

      {/* Main Content: Map or Grid */}
      {viewMode === 'map' ? (
        <InteractiveMap destinations={filteredDestinations} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDestinations.map((dest) => {
            const isFav = favorites.includes(dest.destination_id);
            return (
              <div
                key={dest.destination_id}
                className="group relative bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={dest.image}
                      alt={dest.destination_name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none"></div>

                    <div className="absolute top-3 left-3 px-2.5 py-1 bg-zinc-900/80 backdrop-blur-md rounded-md text-[11px] font-semibold text-emerald-400">
                      {dest.category}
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

                    <div className="absolute bottom-3 left-3 flex items-center gap-1 text-xs text-white/90">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="font-medium">{dest.district_name} District</span>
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
                        Est. <span className="font-bold text-emerald-600 dark:text-emerald-400">BDT {dest.estimated_cost_per_day}</span> / day
                      </div>
                    </div>

                    <h3 className="font-bold text-zinc-900 dark:text-zinc-100 text-base line-clamp-1 group-hover:text-emerald-600 transition-colors">
                      {language === 'bn' && dest.destination_name_bn ? dest.destination_name_bn : dest.destination_name}
                    </h3>

                    <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                      {language === 'bn' && dest.description_bn ? dest.description_bn : dest.description}
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                  <Link
                    href={`/destinations/${dest.destination_id}`}
                    className="block w-full text-center py-2 px-3 bg-zinc-100 dark:bg-zinc-800 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 text-zinc-700 dark:text-zinc-200 rounded-xl text-xs font-bold transition-all"
                  >
                    {t('view_details')}
                  </Link>
                </div>
              </div>
            );
          })}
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
