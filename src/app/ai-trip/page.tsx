'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { 
  Sparkles, 
  Calendar, 
  DollarSign, 
  Users, 
  MapPin, 
  Compass, 
  CheckCircle2, 
  Bookmark, 
  Info,
  Clock,
  ArrowRight
} from 'lucide-react';

function AITripContent() {
  const searchParams = useSearchParams();
  const initialPref = searchParams.get('preference') || '';

  const { language, t } = useLanguage();

  const [budget, setBudget] = useState(25000);
  const [days, setDays] = useState(4);
  const [travelers, setTravelers] = useState(2);
  const [preference, setPreference] = useState(initialPref || "Sajek Valley & Khagrachhari");
  const [interests, setInterests] = useState("Cloud peaks, Mountain trekking, Local tribal food, Photography");

  const [loading, setLoading] = useState(false);
  const [itinerary, setItinerary] = useState<any>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const PRESET_DESTINATIONS = [
    "Sajek Valley & Khagrachhari",
    "Cox's Bazar & Saint Martin's Island",
    "Sylhet, Tanguar Haor & Sreemangal",
    "Sundarbans Mangrove Safari & Bagerhat",
    "Bandarban & Nilgiri Peak",
    "Tetulia & Panchagarh (Kanchenjunga)"
  ];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setItinerary(null);
    setSavedSuccess(false);

    try {
      const res = await fetch('/api/ai-trip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          budget,
          travel_days: days,
          interests,
          destination_preference: preference
        })
      });

      const data = await res.json();
      if (data.itinerary) {
        setItinerary(data.itinerary);
      }
    } catch (err) {
      console.error('AI itinerary error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToTrips = async () => {
    if (!itinerary) return;

    try {
      const res = await fetch('/api/trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trip_name: `AI Plan: ${preference} (${days} Days)`,
          start_date: new Date().toISOString().split('T')[0],
          end_date: new Date(Date.now() + days * 86400000).toISOString().split('T')[0],
          budget,
          number_of_travelers: travelers,
          estimated_expenses: {
            accommodation: Math.round(budget * 0.4),
            transport: Math.round(budget * 0.25),
            food: Math.round(budget * 0.2),
            activities: Math.round(budget * 0.15),
            total: budget
          }
        })
      });
      if (res.ok) {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 4000);
      }
    } catch (err) {
      console.error('Save trip error:', err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>LLM AI Travel Intelligence</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 dark:text-zinc-100">
          {t('ai_planner_title')}
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {t('ai_planner_sub')}
        </p>
      </div>

      {/* Input Parameters Form */}
      <form onSubmit={handleGenerate} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Budget */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center justify-between">
              <span>{t('budget_label')}</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                BDT {budget.toLocaleString()}
              </span>
            </label>
            <input
              type="range"
              min="5000"
              max="150000"
              step="2500"
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-zinc-400">
              <span>5,000 (Budget)</span>
              <span>75,000</span>
              <span>150,000 (Luxury)</span>
            </div>
          </div>

          {/* Travel Days */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center justify-between">
              <span>{t('days_label')}</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                {days} Days
              </span>
            </label>
            <input
              type="range"
              min="1"
              max="14"
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-zinc-400">
              <span>1 Day Trip</span>
              <span>7 Days</span>
              <span>14 Days Expedition</span>
            </div>
          </div>

          {/* Travelers */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center justify-between">
              <span>{t('travelers_label')}</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                {travelers} Persons
              </span>
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={travelers}
              onChange={(e) => setTravelers(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-zinc-400">
              <span>Solo</span>
              <span>Couple / Duo</span>
              <span>Group (10)</span>
            </div>
          </div>
        </div>

        {/* Destination Presets & Custom */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
            Target Destination / Region
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {PRESET_DESTINATIONS.map((preset) => (
              <button
                type="button"
                key={preset}
                onClick={() => setPreference(preset)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  preference === preset
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={preference}
            onChange={(e) => setPreference(e.target.value)}
            placeholder="e.g. Sajek Valley, Cox's Bazar, Tanguar Haor, Sundarbans..."
            className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Interests */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
            {t('interests_label')}
          </label>
          <input
            type="text"
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            placeholder={t('interests_placeholder')}
            className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 text-white rounded-xl text-xs sm:text-sm font-bold shadow-lg shadow-emerald-600/30 transition-all hover:scale-[1.02]"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>{loading ? t('generating') : t('generate_btn')}</span>
          </button>
        </div>
      </form>

      {/* Generated Itinerary Output */}
      {itinerary && (
        <div className="space-y-8 animate-fadeIn">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-zinc-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 text-amber-300 rounded-full text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Itinerary Ready</span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight">{itinerary.summary}</h2>
              <p className="text-xs text-zinc-300">
                Duration: {days} Days • Group: {travelers} Travelers • Total Budget: BDT {budget.toLocaleString()}
              </p>
            </div>

            <button
              onClick={handleSaveToTrips}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-emerald-900 hover:bg-zinc-100 rounded-xl text-xs font-bold shadow-md transition-colors shrink-0"
            >
              <Bookmark className="w-4 h-4 text-emerald-600" />
              <span>{savedSuccess ? 'Saved to My Trips!' : 'Save Trip to My Account'}</span>
            </button>
          </div>

          {/* Days Grid */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Day-by-Day Journey Breakdown
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {itinerary.days.map((d: any) => (
                <div
                  key={d.day}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
                      <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 rounded-lg text-xs font-bold">
                        Day {d.day}
                      </span>
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        Est. BDT {d.estimated_cost?.toLocaleString()}
                      </span>
                    </div>

                    <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                      {d.title}
                    </h4>

                    {/* Activities Checklist */}
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                        Activities & Sightseeing:
                      </div>
                      <ul className="space-y-1 text-xs text-zinc-600 dark:text-zinc-300">
                        {d.activities.map((act: string, i: number) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-emerald-500 font-bold">•</span>
                            <span>{act}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs">
                    <div className="text-zinc-500">
                      <strong>Stay:</strong> {d.stay}
                    </div>
                    <div className="text-zinc-500">
                      <strong>Dining:</strong> {d.meals}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Travel Tips */}
          {itinerary.travel_tips && (
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800/40 rounded-2xl p-5 space-y-3">
              <h4 className="text-xs font-bold text-amber-800 dark:text-amber-400 flex items-center gap-1.5 uppercase tracking-wider">
                <Info className="w-4 h-4" />
                <span>Essential Traveler Tips for this Destination</span>
              </h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-amber-900 dark:text-amber-300">
                {itinerary.travel_tips.map((tip: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AITripPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-zinc-500">Loading AI trip planner...</div>}>
      <AITripContent />
    </Suspense>
  );
}
