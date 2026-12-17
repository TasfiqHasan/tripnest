'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { Destination, District } from '@/types';
import InteractiveMap from '@/components/InteractiveMap';
import { 
  Search, 
  MapPin, 
  Sparkles, 
  Star, 
  Heart, 
  Compass, 
  ArrowRight, 
  Palmtree, 
  Mountain, 
  Landmark, 
  Camera, 
  CheckCircle2,
  Calendar,
  Layers
} from 'lucide-react';

const CATEGORIES = [
  { key: 'All', labelEn: 'All Spots', labelBn: 'সব স্থান', icon: Compass },
  { key: 'Beach', labelEn: 'Beach', labelBn: 'সমুদ্র সৈকত', icon: Palmtree },
  { key: 'Hills', labelEn: 'Hills & Clouds', labelBn: 'পাহাড় ও মেঘ', icon: Mountain },
  { key: 'Natural', labelEn: 'Nature & Haor', labelBn: 'প্রকৃতি ও হাওর', icon: Camera },
  { key: 'Historical', labelEn: 'Historical Heritage', labelBn: 'ঐতিহাসিক নিদর্শন', icon: Landmark },
  { key: 'Cultural', labelEn: 'Cultural & Markets', labelBn: 'সাংস্কৃতিক ও ঐতিহ্য', icon: Compass },
  { key: 'Adventure', labelEn: 'Adventure & Safari', labelBn: 'অ্যাডভেঞ্চার', icon: Compass },
  { key: 'Religious', labelEn: 'Religious', labelBn: 'ধর্মীয় ও আধ্যাত্মিক', icon: Landmark }
];

export default function HomePage() {
  const router = useRouter();
  const { language, t } = useLanguage();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [favorites, setFavorites] = useState<number[]>([]);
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
        console.error('Home load error:', err);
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

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/destinations?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Filter featured destinations
  const filteredDestinations = destinations.filter(d => {
    if (selectedCategory !== 'All' && d.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        d.destination_name.toLowerCase().includes(q) ||
        (d.destination_name_bn && d.destination_name_bn.includes(q)) ||
        (d.district_name && d.district_name.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-950 via-teal-900 to-zinc-950 text-white pt-16 pb-24 px-4 sm:px-6 lg:px-8">
        {/* Background glow effects */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-teal-500/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{language === 'bn' ? '৬৪ জেলায় সম্পূর্ণ ভ্রমণ সমাধান' : 'Explore All 64 Districts with AI Guidance'}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            {language === 'bn' ? (
              <>
                রূপসী বাংলার <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 bg-clip-text text-transparent">৬৪ জেলা</span> অন্বেষণ করুন
              </>
            ) : (
              <>
                Experience the Wonder of <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 bg-clip-text text-transparent">Bangladesh</span>
              </>
            )}
          </h1>

          <p className="max-w-2xl mx-auto text-zinc-300 text-sm sm:text-base leading-relaxed">
            {t('hero_subtitle')}
          </p>

          {/* Search Box */}
          <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto mt-6">
            <div className="flex items-center bg-white dark:bg-zinc-900 rounded-2xl p-2 shadow-2xl shadow-black/40 border border-zinc-200 dark:border-zinc-700">
              <div className="flex items-center pl-3 text-zinc-400">
                <Search className="w-5 h-5 text-emerald-600" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('hero_search_placeholder')}
                className="w-full px-3 py-2 bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shrink-0"
              >
                {language === 'bn' ? 'অনুসন্ধান' : 'Search'}
              </button>
            </div>
          </form>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/districts"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold backdrop-blur-md transition-colors"
            >
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span>{t('hero_explore_btn')}</span>
            </Link>
            <Link
              href="/ai-trip"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-bold shadow-lg shadow-amber-500/25 transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t('hero_plan_ai_btn')}</span>
            </Link>
          </div>
        </div>

        {/* Quick Highlights Counters */}
        <div className="max-w-4xl mx-auto mt-14 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="bg-white/5 border border-white/10 backdrop-blur-sm p-4 rounded-2xl">
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400">64</div>
            <div className="text-xs text-zinc-300 mt-1">{language === 'bn' ? 'জেলায় কভারেজ' : 'Districts Covered'}</div>
          </div>
          <div className="bg-white/5 border border-white/10 backdrop-blur-sm p-4 rounded-2xl">
            <div className="text-2xl sm:text-3xl font-extrabold text-teal-300">8</div>
            <div className="text-xs text-zinc-300 mt-1">{language === 'bn' ? 'প্রশাসনিক বিভাগ' : 'Divisions Integrated'}</div>
          </div>
          <div className="bg-white/5 border border-white/10 backdrop-blur-sm p-4 rounded-2xl">
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-400">100%</div>
            <div className="text-xs text-zinc-300 mt-1">{language === 'bn' ? 'এআই স্মার্ট ভ্রমণ সূচি' : 'AI Itinerary Precision'}</div>
          </div>
          <div className="bg-white/5 border border-white/10 backdrop-blur-sm p-4 rounded-2xl">
            <div className="text-2xl sm:text-3xl font-extrabold text-cyan-300">BDT</div>
            <div className="text-xs text-zinc-300 mt-1">{language === 'bn' ? 'লাইভ বাজেট হিসাব' : 'Dynamic Budgeting'}</div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Category Pills Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                onClick={() => setSelectedCategory(cat.key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shadow-sm ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-emerald-600/30'
                    : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 hover:border-emerald-500'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-emerald-600'}`} />
                <span>{language === 'bn' ? cat.labelBn : cat.labelEn}</span>
              </button>
            );
          })}
        </div>

        {/* Featured Destinations Grid */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <span>{t('featured_destinations')}</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400">
                  {filteredDestinations.length}
                </span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {language === 'bn'
                  ? 'জনপ্রিয় পর্যটন কেন্দ্র এবং দর্শনীয় স্থানসমূহ'
                  : 'Handpicked scenic gems, hill ranges, beaches, and historical monuments.'}
              </p>
            </div>
            <Link
              href="/destinations"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              <span>{language === 'bn' ? 'সব দর্শনীয় স্থান দেখুন' : 'View All Destinations'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDestinations.slice(0, 6).map((dest) => {
              const isFav = favorites.includes(dest.destination_id);
              return (
                <div
                  key={dest.destination_id}
                  className="group relative bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    {/* Image & Favorite Toggle */}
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

                    {/* Content */}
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

                  {/* Card Bottom CTA */}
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
        </section>

        {/* Interactive Map of Bangladesh Section */}
        <section className="space-y-4">
          <InteractiveMap destinations={destinations} />
        </section>

        {/* AI Trip Planner Spotlight Section */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-900 via-teal-900 to-zinc-900 text-white p-8 sm:p-12 shadow-2xl">
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'স্মার্ট এআই ইঞ্জিন' : 'Powered by AI LLM'}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              {language === 'bn'
                ? 'আপনার সময় ও বাজেটের সাথে মানানসই ভ্রমণ পরিকল্পনা'
                : 'Plan Your Perfect Bangladesh Journey in Seconds'}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {language === 'bn'
                ? 'বাজেট, দিন সংখ্যা এবং পছন্দ উল্লেখ করুন—আমাদের এআই হোটেল, যাতায়াত, দর্শনীয় স্পট ও খাবারের পূর্ণাঙ্গ গাইড প্রস্তুত করে দেবে।'
                : 'Specify your budget, travel timeframe, and preferred vibes—whether hills of Sajek, coral beaches of Saint Martin, or haors of Sylhet—and receive an instant day-by-day itinerary with exact cost breakdown.'}
            </p>
            <div className="pt-2">
              <Link
                href="/ai-trip"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-lg shadow-amber-500/30 transition-all hover:scale-105"
              >
                <Sparkles className="w-4 h-4" />
                <span>{language === 'bn' ? 'এখনই এআই ট্রিপ তৈরি করুন' : 'Launch AI Trip Generator'}</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 64 Districts Preview Directory */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <MapPin className="w-6 h-6 text-emerald-500" />
                <span>{t('districts_section_title')}</span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {t('districts_section_sub')}
              </p>
            </div>
            <Link
              href="/districts"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              <span>{language === 'bn' ? 'সকল ৬৪ জেলা দেখুন' : 'Explore All 64 Districts'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {districts.slice(0, 12).map((dist) => (
              <Link
                key={dist.district_id}
                href={`/districts?district=${encodeURIComponent(dist.district_name)}`}
                className="group p-3.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl hover:border-emerald-500 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    {dist.division}
                  </span>
                  <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 transition-colors">
                    {language === 'bn' ? dist.district_name_bn : dist.district_name}
                  </h4>
                </div>
                <div className="mt-3 text-[11px] text-zinc-400 flex items-center justify-between">
                  <span>GPS {dist.lat.toFixed(1)}°N</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform text-emerald-500" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
