'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useLocation } from '@/context/LocationContext';
import { Destination, District, Review } from '@/types';
import { getDistanceKm, estimateRoadHours, getCurrentSeasonSpotlight, getWeatherSummary } from '@/lib/geo';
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
  Shuffle,
  Calendar,
  MessageSquare,
  Navigation,
  Thermometer,
  Crosshair,
  Droplets,
  Wind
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
  const { language, formatPrice, t } = useLanguage();
  const { userLocation, userWeather, detecting, detectMyLocation, setOriginDistrict } = useLocation();
  const isBn = language === 'bn';

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [nearbyTemps, setNearbyTemps] = useState<Record<number, number>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [favorites, setFavorites] = useState<number[]>([]);
  const [seasonSpotlight, setSeasonSpotlight] = useState<ReturnType<typeof getCurrentSeasonSpotlight> | null>(null);

  // Surprise Me dynamic state
  const [surpriseDistrict, setSurpriseDistrict] = useState<District | null>(null);
  const [surpriseTemp, setSurpriseTemp] = useState<number | null>(null);
  const [spinning, setSpinning] = useState(false);

  useEffect(() => {
    setSeasonSpotlight(getCurrentSeasonSpotlight(new Date().getMonth()));

    async function loadData() {
      try {
        const [destRes, distRes, favRes, revRes] = await Promise.all([
          fetch('/api/destinations'),
          fetch('/api/districts'),
          fetch('/api/favorites'),
          fetch('/api/reviews')
        ]);
        const destData = await destRes.json();
        const distData = await distRes.json();
        const favData = await favRes.json();
        const revData = await revRes.json();

        if (destData.destinations) setDestinations(destData.destinations);
        if (distData.districts) {
          setDistricts(distData.districts);
          if (distData.districts.length > 0) {
            const initial = distData.districts[14] || distData.districts[0]; // Cox's Bazar / Dhaka
            setSurpriseDistrict(initial);
            fetchQuickTemp(initial.lat, initial.lng);
          }
        }
        if (favData.favorites) {
          setFavorites(favData.favorites.map((f: any) => f.destination_id));
        }
        if (revData.reviews) {
          setReviews(revData.reviews.filter((r: Review) => r.status === 'approved').slice(0, 3));
        }
      } catch (err) {
        console.error('Home load error:', err);
      }
    }
    loadData();
  }, []);

  async function fetchQuickTemp(lat: number, lng: number) {
    try {
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m`);
      const data = await res.json();
      if (typeof data?.current?.temperature_2m === 'number') {
        setSurpriseTemp(Math.round(data.current.temperature_2m));
      }
    } catch {
      setSurpriseTemp(null);
    }
  }

  const handleSpinDistrict = () => {
    if (districts.length === 0 || spinning) return;
    setSpinning(true);
    let ticks = 0;
    const interval = setInterval(() => {
      const random = districts[Math.floor(Math.random() * districts.length)];
      setSurpriseDistrict(random);
      ticks++;
      if (ticks >= 8) {
        clearInterval(interval);
        setSpinning(false);
        fetchQuickTemp(random.lat, random.lng);
      }
    }, 90);
  };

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
    setShowDropdown(false);
    if (searchQuery.trim()) {
      router.push(`/destinations?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const autocompleteMatches = searchQuery.trim().length > 0
    ? destinations
        .filter(d => {
          const q = searchQuery.toLowerCase();
          return (
            d.destination_name.toLowerCase().includes(q) ||
            (d.destination_name_bn && d.destination_name_bn.includes(q)) ||
            (d.district_name && d.district_name.toLowerCase().includes(q))
          );
        })
        .slice(0, 5)
    : [];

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

  const seasonalPicks = seasonSpotlight
    ? destinations.filter(d => seasonSpotlight.categories.includes(d.category)).slice(0, 3)
    : [];

  const nearbyDestinations = [...destinations]
    .sort(
      (a, b) =>
        getDistanceKm(userLocation.lat, userLocation.lng, a.lat, a.lng) -
        getDistanceKm(userLocation.lat, userLocation.lng, b.lat, b.lng)
    )
    .slice(0, 3);

  useEffect(() => {
    if (nearbyDestinations.length === 0) return;
    let active = true;
    async function loadNearbyWeather() {
      const lats = nearbyDestinations.map(d => d.lat).join(',');
      const lngs = nearbyDestinations.map(d => d.lng).join(',');
      try {
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&current=temperature_2m`);
        const data = await res.json();
        if (!active) return;
        const map: Record<number, number> = {};
        if (Array.isArray(data)) {
          data.forEach((entry: any, i: number) => {
            if (typeof entry?.current?.temperature_2m === 'number' && nearbyDestinations[i]) {
              map[nearbyDestinations[i].destination_id] = Math.round(entry.current.temperature_2m);
            }
          });
        } else if (typeof data?.current?.temperature_2m === 'number' && nearbyDestinations[0]) {
          map[nearbyDestinations[0].destination_id] = Math.round(data.current.temperature_2m);
        }
        setNearbyTemps(map);
      } catch {}
    }
    loadNearbyWeather();
    return () => { active = false; };
  }, [userLocation.lat, userLocation.lng, destinations.length]);

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-950 via-teal-900 to-zinc-950 text-white pt-16 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-teal-500/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{isBn ? '৬৪ জেলায় সম্পূর্ণ ভ্রমণ সমাধান' : 'Explore All 64 Districts with AI Guidance'}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            {isBn ? (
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

          {/* Search Box with Live Autocomplete */}
          <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto mt-6 relative z-30">
            <div className="flex items-center bg-white dark:bg-zinc-900 rounded-2xl p-2 shadow-2xl shadow-black/40 border border-zinc-200 dark:border-zinc-700">
              <div className="flex items-center pl-3 text-zinc-400">
                <Search className="w-5 h-5 text-emerald-600" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 180)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowDropdown(true);
                }}
                placeholder={t('hero_search_placeholder')}
                className="w-full px-3 py-2 bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shrink-0"
              >
                {isBn ? 'অনুসন্ধান' : 'Search'}
              </button>
            </div>

            {showDropdown && autocompleteMatches.length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl shadow-2xl overflow-hidden text-left">
                {autocompleteMatches.map((item) => (
                  <Link
                    key={item.destination_id}
                    href={`/destinations/${item.destination_id}`}
                    className="flex items-center justify-between px-4 py-3 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border-b last:border-none border-zinc-100 dark:border-zinc-800 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <img src={item.image} alt="" className="w-9 h-9 rounded-lg object-cover" />
                      <div>
                        <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                          {isBn && item.destination_name_bn ? item.destination_name_bn : item.destination_name}
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          {item.district_name} • {item.category}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {formatPrice(item.estimated_cost_per_day)}/d
                    </span>
                  </Link>
                ))}
              </div>
            )}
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
            <div className="text-xs text-zinc-300 mt-1">{isBn ? 'জেলায় কভারেজ' : 'Districts Covered'}</div>
          </div>
          <div className="bg-white/5 border border-white/10 backdrop-blur-sm p-4 rounded-2xl">
            <div className="text-2xl sm:text-3xl font-extrabold text-teal-300">{destinations.length || 25}</div>
            <div className="text-xs text-zinc-300 mt-1">{isBn ? 'প্রস্তুত দর্শনীয় স্থান' : 'Curated Destinations'}</div>
          </div>
          <div className="bg-white/5 border border-white/10 backdrop-blur-sm p-4 rounded-2xl">
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-400">Live</div>
            <div className="text-xs text-zinc-300 mt-1">{isBn ? 'আবহাওয়া ও ম্যাপ' : 'Weather & OpenStreetMap'}</div>
          </div>
          <div className="bg-white/5 border border-white/10 backdrop-blur-sm p-4 rounded-2xl">
            <div className="text-2xl sm:text-3xl font-extrabold text-cyan-300">BDT / $</div>
            <div className="text-xs text-zinc-300 mt-1">{isBn ? 'রিয়েল-টাইম বাজেট' : 'Dynamic Budget Split'}</div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Live Location & Local Weather + Nearby Spots */}
        <section className="bg-white dark:bg-zinc-900 border border-sky-500/20 rounded-3xl p-6 shadow-md space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                <Crosshair className="w-3.5 h-3.5" />
                <span>{isBn ? 'লাইভ অবস্থান ও স্থানীয় আবহাওয়া' : 'Live Location & Weather Radar'}</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100">
                  {isBn ? userLocation.nameBn : userLocation.name}
                </h2>
                {userWeather && (
                  <div className="flex flex-wrap items-center gap-3 text-xs bg-sky-50 dark:bg-sky-950/40 px-3 py-1.5 rounded-xl border border-sky-500/20">
                    <span className="font-black text-sky-700 dark:text-sky-300 flex items-center gap-1">
                      <Thermometer className="w-3.5 h-3.5 text-amber-500" />
                      {userWeather.temperature}°C • {getWeatherSummary(userWeather.weatherCode, isBn)}
                    </span>
                    <span className="text-zinc-500 flex items-center gap-1">
                      <Droplets className="w-3 h-3 text-sky-500" /> {userWeather.humidity}%
                    </span>
                    <span className="text-zinc-500 flex items-center gap-1">
                      <Wind className="w-3 h-3 text-teal-500" /> {userWeather.windSpeed} km/h
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={detectMyLocation}
                disabled={detecting}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
              >
                <Crosshair className={`w-3.5 h-3.5 ${detecting ? 'animate-spin' : ''}`} />
                <span>{detecting ? (isBn ? 'অবস্থান খুঁজছে...' : 'Detecting GPS...') : (isBn ? 'আমার লোকেশন ব্যবহার করুন' : 'Use My Live Location')}</span>
              </button>

              <select
                value=""
                onChange={(e) => {
                  const found = districts.find(d => d.district_id === Number(e.target.value));
                  if (found) setOriginDistrict(found);
                }}
                className="px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-800 dark:text-zinc-200"
              >
                <option value="">{isBn ? 'অন্য জেলা থেকে শুরু করুন...' : 'Or pick starting district...'}</option>
                {districts.map(d => (
                  <option key={d.district_id} value={d.district_id}>
                    {isBn ? d.district_name_bn : d.district_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {nearbyDestinations.length > 0 && (
            <div className="space-y-3">
              <div className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                {isBn ? `${userLocation.nameBn}-এর নিকটতম দর্শনীয় স্থান` : `Closest Destinations Near ${userLocation.name}`}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {nearbyDestinations.map((spot) => {
                  const km = getDistanceKm(userLocation.lat, userLocation.lng, spot.lat, spot.lng);
                  const liveTemp = nearbyTemps[spot.destination_id];
                  return (
                    <Link
                      key={spot.destination_id}
                      href={`/destinations/${spot.destination_id}`}
                      className="group flex items-center gap-3 p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 hover:border-emerald-500 transition-all"
                    >
                      <img src={spot.image} alt={spot.destination_name} className="w-14 h-14 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate group-hover:text-emerald-600">
                          {isBn && spot.destination_name_bn ? spot.destination_name_bn : spot.destination_name}
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-zinc-500">
                          <span>{km} km ({estimateRoadHours(km)})</span>
                          {typeof liveTemp === 'number' && (
                            <span className="font-bold text-sky-600 dark:text-sky-400">
                              {liveTemp}°C
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Dynamic Interactive Row: Season Spotlight + Surprise Me Roulette */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Season Spotlight */}
          {seasonSpotlight && (
            <div className="lg:col-span-2 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-zinc-900 border border-emerald-500/20 rounded-3xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{isBn ? 'এই মৌসুমের সেরা পছন্দ' : 'Dynamic Season Spotlight'}</span>
                  </span>
                  <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100 mt-1">
                    {isBn ? seasonSpotlight.titleBn : seasonSpotlight.titleEn}
                  </h2>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                    {isBn ? seasonSpotlight.subtitleBn : seasonSpotlight.subtitleEn}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {seasonalPicks.map((spot) => (
                  <Link
                    key={spot.destination_id}
                    href={`/destinations/${spot.destination_id}`}
                    className="group bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden hover:border-emerald-500 transition-all shadow-sm"
                  >
                    <div className="h-28 relative overflow-hidden">
                      <img src={spot.image} alt={spot.destination_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/70 text-white text-[10px] font-semibold rounded">
                        {spot.district_name}
                      </span>
                    </div>
                    <div className="p-3 space-y-1">
                      <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 line-clamp-1">
                        {isBn && spot.destination_name_bn ? spot.destination_name_bn : spot.destination_name}
                      </div>
                      <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatPrice(spot.estimated_cost_per_day)} / day
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Surprise Me: 64-District Roulette */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>{isBn ? 'সারপ্রাইজ ভ্রমণ' : 'Surprise District Spin'}</span>
                </span>
                {surpriseTemp !== null && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 text-[11px] font-bold">
                    <Thermometer className="w-3 h-3" />
                    {surpriseTemp}°C
                  </span>
                )}
              </div>

              {surpriseDistrict && (
                <div className={`space-y-2 pt-1 transition-opacity ${spinning ? 'opacity-60' : 'opacity-100'}`}>
                  <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {surpriseDistrict.division} Division
                  </div>
                  <h3 className="text-2xl font-black text-zinc-900 dark:text-zinc-100">
                    {isBn ? surpriseDistrict.district_name_bn : surpriseDistrict.district_name}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                    {isBn && surpriseDistrict.description_bn ? surpriseDistrict.description_bn : surpriseDistrict.description}
                  </p>
                  <div className="flex items-center gap-3 text-[11px] text-zinc-500 pt-1">
                    <span className="flex items-center gap-1">
                      <Navigation className="w-3 h-3 text-emerald-500" />
                      {getDistanceKm(userLocation.lat, userLocation.lng, surpriseDistrict.lat, surpriseDistrict.lng)} km from {userLocation.name} ({estimateRoadHours(getDistanceKm(userLocation.lat, userLocation.lng, surpriseDistrict.lat, surpriseDistrict.lng))})
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleSpinDistrict}
                disabled={spinning}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
              >
                <Shuffle className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
                <span>{isBn ? 'অন্য জেলা বাছাই করুন' : 'Spin Another District'}</span>
              </button>
              {surpriseDistrict && (
                <Link
                  href={`/ai-trip?preference=${encodeURIComponent(surpriseDistrict.district_name)}`}
                  className="block w-full text-center py-2 px-3 bg-zinc-100 dark:bg-zinc-800 hover:bg-emerald-600 hover:text-white text-zinc-700 dark:text-zinc-200 rounded-xl text-xs font-semibold transition-colors"
                >
                  {isBn ? `${surpriseDistrict.district_name_bn} এআই ট্রিপ` : `Plan AI Trip to ${surpriseDistrict.district_name} →`}
                </Link>
              )}
            </div>
          </div>
        </section>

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
                <span>{isBn ? cat.labelBn : cat.labelEn}</span>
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
                {isBn
                  ? 'জনপ্রিয় পর্যটন কেন্দ্র এবং দর্শনীয় স্থানসমূহ'
                  : 'Handpicked scenic gems, hill ranges, beaches, and historical monuments.'}
              </p>
            </div>
            <Link
              href="/destinations"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              <span>{isBn ? 'সব দর্শনীয় স্থান দেখুন' : 'View All Destinations'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDestinations.slice(0, 6).map((dest) => {
              const isFav = favorites.includes(dest.destination_id);
              const distKm = getDistanceKm(userLocation.lat, userLocation.lng, dest.lat, dest.lng);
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
                        title={t('add_to_favorite')}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-white' : ''}`} />
                      </button>

                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white/90">
                        <span className="flex items-center gap-1 font-medium">
                          <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                          {dest.district_name}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-black/50 backdrop-blur-sm text-[10px]">
                          {distKm} km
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

        {/* Live Community Reviews Pulse */}
        {reviews.length > 0 && (
          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-emerald-500" />
                <span>{isBn ? 'সাম্প্রতিক ভ্রমণকারীদের মতামত' : 'Live Traveler Community Pulse'}</span>
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {reviews.map((rev) => (
                <Link
                  key={rev.review_id}
                  href={`/destinations/${rev.destination_id}`}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500 rounded-2xl p-5 shadow-sm transition-all space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{rev.user_name}</span>
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3 h-3 fill-amber-500" />
                      ))}
                    </div>
                  </div>
                  <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 line-clamp-1">
                    {rev.destination_name}
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* AI Trip Planner Spotlight Section */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-900 via-teal-900 to-zinc-900 text-white p-8 sm:p-12 shadow-2xl">
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isBn ? 'স্মার্ট এআই ইঞ্জিন' : 'Powered by AI LLM'}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              {isBn
                ? 'আপনার সময় ও বাজেটের সাথে মানানসই ভ্রমণ পরিকল্পনা'
                : 'Plan Your Perfect Bangladesh Journey in Seconds'}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {isBn
                ? 'বাজেট, দিন সংখ্যা এবং পছন্দ উল্লেখ করুন—আমাদের এআই হোটেল, যাতায়াত, দর্শনীয় স্পট ও খাবারের পূর্ণাঙ্গ গাইড প্রস্তুত করে দেবে।'
                : 'Specify your budget, travel timeframe, and preferred vibes—whether hills of Sajek, coral beaches of Saint Martin, or haors of Sylhet—and receive an instant day-by-day itinerary with exact cost breakdown.'}
            </p>
            <div className="pt-2">
              <Link
                href="/ai-trip"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-lg shadow-amber-500/30 transition-all hover:scale-105"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isBn ? 'এখনই এআই ট্রিপ তৈরি করুন' : 'Launch AI Trip Generator'}</span>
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
              <span>{isBn ? 'সকল ৬৪ জেলা দেখুন' : 'Explore All 64 Districts'}</span>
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
                    {isBn ? dist.district_name_bn : dist.district_name}
                  </h4>
                </div>
                <div className="mt-3 text-[11px] text-zinc-400 flex items-center justify-between">
                  <span>{getDistanceKm(userLocation.lat, userLocation.lng, dist.lat, dist.lng)} km</span>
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
