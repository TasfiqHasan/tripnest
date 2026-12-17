'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Destination, Review } from '@/types';
import { useLanguage } from '@/context/LanguageContext';
import { useLocation } from '@/context/LocationContext';
import { getDistanceKm, estimateRoadHours } from '@/lib/geo';
import WeatherWidget from '@/components/WeatherWidget';
import InteractiveMap from '@/components/InteractiveMap';
import {
  MapPin,
  Star,
  Heart,
  ExternalLink,
  Calendar,
  MessageSquare,
  Send,
  ArrowLeft,
  CheckCircle2,
  Bus,
  Train,
  Plane,
  Ship,
  Navigation,
  Utensils,
  ShieldAlert,
  Calculator
} from 'lucide-react';

function getModeIcon(mode: string) {
  switch (mode) {
    case 'Flight':
      return Plane;
    case 'Train':
      return Train;
    case 'Launch':
      return Ship;
    case 'Bus':
      return Bus;
    default:
      return Navigation;
  }
}

export default function DestinationDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { language, formatPrice, t } = useLanguage();
  const { userLocation } = useLocation();
  const isBn = language === 'bn';

  const [destination, setDestination] = useState<Destination | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);

  // Instant Trip Cost Estimator states
  const [estDays, setEstDays] = useState(3);
  const [estTravelers, setEstTravelers] = useState(2);
  const [comfortMultiplier, setComfortMultiplier] = useState<number>(1);

  // Review form states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const destId = Number(params.id);

  useEffect(() => {
    async function loadData() {
      try {
        const [destRes, revRes, favRes] = await Promise.all([
          fetch(`/api/destinations/${destId}`),
          fetch(`/api/reviews?destination_id=${destId}`),
          fetch('/api/favorites')
        ]);

        const destData = await destRes.json();
        const revData = await revRes.json();
        const favData = await favRes.json();

        if (destData.destination) setDestination(destData.destination);
        if (revData.reviews) {
          setReviews(revData.reviews.filter((r: Review) => r.status === 'approved'));
        }
        if (favData.favorites) {
          setIsFavorite(favData.favorites.some((f: any) => f.destination_id === destId));
        }
      } catch (err) {
        console.error('Destination load error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [destId]);

  const handleToggleFavorite = async () => {
    try {
      const res = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destination_id: destId })
      });
      const data = await res.json();
      setIsFavorite(data.isFavorited);
    } catch (err) {
      console.error('Favorite toggle error:', err);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setSubmittingReview(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination_id: destId,
          destination_name: destination?.destination_name,
          rating,
          comment
        })
      });
      const data = await res.json();
      if (res.ok && data.review) {
        setReviews([data.review, ...reviews]);
        setComment('');
        setReviewSuccess(true);
        setTimeout(() => setReviewSuccess(false), 4000);
      }
    } catch (err) {
      console.error('Review submit error:', err);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-zinc-500">
        Loading destination details...
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Destination Not Found</h2>
        <Link href="/destinations" className="inline-flex items-center gap-2 text-emerald-600 font-semibold text-sm">
          <ArrowLeft className="w-4 h-4" /> Return to Destinations
        </Link>
      </div>
    );
  }

  const foods = isBn && destination.local_food_bn?.length ? destination.local_food_bn : destination.local_food;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <button
        onClick={() => router.back()}
        className="no-print inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-emerald-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{isBn ? 'পিছনে যান' : 'Back'}</span>
      </button>

      {/* Main Destination Showcase */}
      <div className="space-y-6">
        <div className="relative h-80 sm:h-[420px] rounded-3xl overflow-hidden shadow-2xl">
          <img
            src={destination.image}
            alt={destination.destination_name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30"></div>

          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span className="px-3 py-1 bg-zinc-900/80 backdrop-blur-md rounded-full text-xs font-bold text-emerald-400">
              {destination.category}
            </span>
            <span className="px-3 py-1 bg-zinc-900/80 backdrop-blur-md rounded-full text-xs font-semibold text-zinc-200">
              {destination.district_name} District
            </span>
          </div>

          <div className="no-print absolute top-4 right-4 flex items-center gap-2">
            <button
              onClick={handleToggleFavorite}
              className={`p-2.5 rounded-full backdrop-blur-md transition-all active:scale-95 shadow-md ${
                isFavorite
                  ? 'bg-rose-500 text-white'
                  : 'bg-white/80 dark:bg-zinc-900/80 text-zinc-800 dark:text-zinc-200 hover:text-rose-500'
              }`}
              title={t('add_to_favorite')}
            >
              <Heart className={`w-5 h-5 ${isFavorite ? 'fill-white' : ''}`} />
            </button>
          </div>

          <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
            <div className="flex items-center gap-2 text-amber-400 text-sm font-bold">
              <Star className="w-4 h-4 fill-amber-400" />
              <span>{destination.avg_rating}</span>
              <span className="text-zinc-300 font-normal">({destination.rating_count} {t('reviews')})</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              {isBn && destination.destination_name_bn
                ? destination.destination_name_bn
                : destination.destination_name}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-300 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span>{destination.location}</span>
            </p>
          </div>
        </div>

        {/* Quick Highlights Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              BDT
            </div>
            <div>
              <div className="text-[11px] text-zinc-500">{t('estimated_daily_cost')}</div>
              <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {formatPrice(destination.estimated_cost_per_day)} / day
              </div>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Navigation className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-zinc-500">{isBn ? `${userLocation.nameBn} থেকে দূরত্ব` : `Distance from ${userLocation.name}`}</div>
              <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {getDistanceKm(userLocation.lat, userLocation.lng, destination.lat, destination.lng)} km ({estimateRoadHours(getDistanceKm(userLocation.lat, userLocation.lng, destination.lat, destination.lng))})
              </div>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center justify-between">
            <div>
              <div className="text-[11px] text-zinc-500">Route Navigation</div>
              <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">From {userLocation.name}</div>
            </div>
            <a
              href={`https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${destination.lat},${destination.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 shadow-sm"
            >
              <span>{isBn ? 'ম্যাপ দেখুন' : 'Directions'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Live Weather Widget */}
        <WeatherWidget
          lat={destination.lat}
          lng={destination.lng}
          bestSeason={destination.best_season}
          bestSeasonBn={destination.best_season_bn}
        />

        {/* Instant Interactive Trip Cost Estimator */}
        <div className="no-print bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-zinc-900 rounded-2xl border border-emerald-500/20 p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-emerald-600" />
              <span>{isBn ? 'তাৎক্ষণিক ভ্রমণ খরচ ক্যালকুলেটর' : 'Instant Trip Cost Estimator'}</span>
            </h2>
            <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">
              {formatPrice(Math.round((destination.estimated_cost_per_day || 2500) * estDays * estTravelers * comfortMultiplier))}
              <span className="text-xs font-medium text-zinc-500 ml-1.5">
                ({formatPrice(Math.round((destination.estimated_cost_per_day || 2500) * estDays * comfortMultiplier))} / person)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                <span>{t('days_label')}</span>
                <span className="text-emerald-600 font-bold">{estDays} Days</span>
              </div>
              <input
                type="range"
                min="1"
                max="7"
                value={estDays}
                onChange={(e) => setEstDays(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                <span>{t('travelers_label')}</span>
                <span className="text-emerald-600 font-bold">{estTravelers} Persons</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={estTravelers}
                onChange={(e) => setEstTravelers(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            <div className="flex items-center gap-1.5">
              {[
                { label: isBn ? 'বাজেট' : 'Backpacker', val: 0.7 },
                { label: isBn ? 'স্ট্যান্ডার্ড' : 'Standard', val: 1 },
                { label: isBn ? 'লাক্সারি' : 'Luxury', val: 1.6 }
              ].map((tier) => (
                <button
                  type="button"
                  key={tier.label}
                  onClick={() => setComfortMultiplier(tier.val)}
                  className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold transition-all ${
                    comfortMultiplier === tier.val
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700'
                  }`}
                >
                  {tier.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Description & Actions */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            {isBn ? 'স্থান সম্পর্কে বিস্তারিত' : 'About This Destination'}
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
            {isBn && destination.description_bn
              ? destination.description_bn
              : destination.description}
          </p>
          <div className="no-print pt-2 flex flex-wrap gap-2">
            <Link
              href={`/trip-planner?add=${destination.destination_id}`}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>{isBn ? 'ভ্রমণ পরিকল্পনায় যোগ করুন' : 'Add to Travel Plan'}</span>
            </Link>
            <Link
              href={`/ai-trip?preference=${encodeURIComponent(destination.destination_name)}`}
              className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
            >
              <span>{isBn ? 'এই স্থানের এআই সূচি তৈরি করুন' : 'Generate AI Itinerary for this Spot'}</span>
            </Link>
          </div>
        </div>

        {/* How to Get There & Local Specialties */}
        {(destination.how_to_get_there?.length || foods?.length) && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {destination.how_to_get_there && destination.how_to_get_there.length > 0 && (
              <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                  <Bus className="w-5 h-5 text-emerald-500" />
                  <span>{t('how_to_get_there')}</span>
                </h2>
                <div className="space-y-3">
                  {destination.how_to_get_there.map((opt, idx) => {
                    const ModeIcon = getModeIcon(opt.mode);
                    return (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                            <ModeIcon className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                              {opt.mode}: {isBn && opt.route_bn ? opt.route_bn : opt.route}
                            </div>
                            <div className="text-[11px] text-zinc-500 mt-0.5">
                              Duration: {opt.duration}
                            </div>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 text-[11px] font-bold self-start sm:self-center shrink-0">
                          {opt.estimated_fare}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-4">
              {foods && foods.length > 0 && (
                <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 shadow-sm space-y-3">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-amber-500" />
                    <span>{t('local_food_title')}</span>
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {foods.map((food, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs font-medium"
                      >
                        {food}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {destination.emergency_contact && (
                <div className="bg-rose-50 dark:bg-rose-950/30 rounded-2xl border border-rose-500/20 p-5 space-y-2">
                  <h3 className="text-xs font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1.5 uppercase tracking-wider">
                    <ShieldAlert className="w-4 h-4" />
                    <span>{t('emergency_help')}</span>
                  </h3>
                  <p className="text-xs text-rose-900 dark:text-rose-200 leading-relaxed">
                    {destination.emergency_contact}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Embedded OpenStreetMap View */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-500" />
            <span>{isBn ? 'মানচিত্রে অবস্থান (OpenStreetMap)' : 'Interactive Location Map (OpenStreetMap)'}</span>
          </h3>
          <InteractiveMap destinations={[destination]} selectedDestinationId={destination.destination_id} compact />
        </div>
      </div>

      {/* Reviews & Ratings Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-emerald-500" />
            <span>{t('reviews')} ({reviews.length})</span>
          </h2>
        </div>

        <form onSubmit={handleReviewSubmit} className="no-print bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
            {isBn ? 'আপনার ভ্রমণ অভিজ্ঞতা শেয়ার করুন' : 'Share Your Experience at this Destination'}
          </h3>

          {reviewSuccess && (
            <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 rounded-xl text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>{isBn ? 'আপনার রিভিউ সফলভাবে প্রকাশিত হয়েছে!' : 'Your review has been submitted and published!'}</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500">{t('rating')}:</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  className="p-1 text-amber-400 hover:scale-110 transition-transform"
                >
                  <Star className={`w-5 h-5 ${star <= rating ? 'fill-amber-400' : 'text-zinc-300 dark:text-zinc-600'}`} />
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={isBn ? 'ভ্রমণ পথ, খাবার এবং সেরা সময় সম্পর্কে আপনার অভিজ্ঞতা লিখুন...' : 'Tell fellow travelers about your experience, roads, best visiting times, local food, or tips...'}
            className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            required
          />

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submittingReview}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submittingReview ? '...' : (isBn ? 'রিভিউ জমা দিন' : 'Post Review')}</span>
            </button>
          </div>
        </form>

        <div className="space-y-4">
          {reviews.length === 0 ? (
            <div className="text-center py-8 text-zinc-400 text-xs">
              {isBn ? 'এখনো কোনো রিভিউ নেই।' : 'No reviews yet. Be the first explorer to review this destination!'}
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.review_id}
                className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 shadow-sm space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold text-xs flex items-center justify-center">
                      {(rev.user_name || 'T')[0]}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        {rev.user_name || 'Traveler'}
                      </div>
                      <div className="text-[10px] text-zinc-400">{rev.review_date}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                    ))}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed pl-9">
                  {rev.comment}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
