'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { AITrip, GeneratedItinerary } from '@/types';
import {
  Sparkles,
  CheckCircle2,
  Bookmark,
  Info,
  History,
  Printer,
  Clock
} from 'lucide-react';

function AITripContent() {
  const searchParams = useSearchParams();
  const initialPref = searchParams.get('preference') || '';

  const { language, t } = useLanguage();
  const isBn = language === 'bn';

  const [budget, setBudget] = useState(25000);
  const [days, setDays] = useState(4);
  const [travelers, setTravelers] = useState(2);
  const [preference, setPreference] = useState(initialPref || "Sajek Valley & Khagrachhari");
  const [interests, setInterests] = useState("Cloud peaks, Mountain trekking, Local tribal food, Photography");

  const [loading, setLoading] = useState(false);
  const [itinerary, setItinerary] = useState<GeneratedItinerary | null>(null);
  const [history, setHistory] = useState<AITrip[]>([]);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const PRESET_DESTINATIONS = [
    "Sajek Valley & Khagrachhari",
    "Cox's Bazar & Saint Martin's Island",
    "Sylhet, Tanguar Haor & Sreemangal",
    "Sundarbans Mangrove Safari & Bagerhat",
    "Bandarban & Nilgiri Peak",
    "Tetulia & Panchagarh (Kanchenjunga)"
  ];

  useEffect(() => {
    fetch('/api/ai-trip')
      .then(res => res.json())
      .then(data => {
        if (data.history) setHistory(data.history);
      })
      .catch(() => {});
  }, []);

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
          number_of_travelers: travelers,
          interests,
          destination_preference: preference,
          language
        })
      });

      const data = await res.json();
      if (data.itinerary) {
        setItinerary(data.itinerary);
      }
      if (data.ai_trip) {
        setHistory(prev => [data.ai_trip, ...prev]);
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
          trip_name: `AI Plan: ${itinerary.base_location || preference} (${days} Days)`,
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

  const handleLoadHistory = (item: AITrip) => {
    if (typeof item.generated_itinerary === 'object' && item.generated_itinerary) {
      setItinerary(item.generated_itinerary);
      setBudget(item.budget);
      setDays(item.travel_days);
      if (item.destination_preference) setPreference(item.destination_preference);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Gemini LLM & TripNest Smart Engine</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 dark:text-zinc-100">
          {t('ai_planner_title')}
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {t('ai_planner_sub')}
        </p>
      </div>

      {/* Input Form */}
      <form onSubmit={handleGenerate} className="no-print bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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

          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center justify-between">
              <span>{t('days_label')}</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                {days} {isBn ? 'দিন' : 'Days'}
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
              <span>1 Day</span>
              <span>7 Days</span>
              <span>14 Days</span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center justify-between">
              <span>{t('travelers_label')}</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                {travelers} {isBn ? 'জন' : 'Persons'}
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
              <span>Duo</span>
              <span>Group (10)</span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
            {isBn ? 'গন্তব্য বা অঞ্চল নির্বাচন করুন' : 'Target Destination / Region (Any of 64 Districts)'}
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
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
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
            placeholder="e.g. Sajek Valley, Cox's Bazar, Kuakata, Birishiri, Bogura..."
            className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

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
          <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-zinc-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 text-amber-300 rounded-full text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {itinerary.powered_by === 'gemini' ? 'Generated by Gemini AI' : 'TripNest Smart Itinerary'}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">{itinerary.summary}</h2>
              <p className="text-xs text-zinc-300">
                {days} {isBn ? 'দিন' : 'Days'} • {travelers} {isBn ? 'জন' : 'Travelers'} • BDT {budget.toLocaleString()}
              </p>
            </div>

            <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={handleSaveToTrips}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-emerald-900 hover:bg-zinc-100 rounded-xl text-xs font-bold shadow-md transition-colors"
              >
                <Bookmark className="w-4 h-4 text-emerald-600" />
                <span>{savedSuccess ? t('saved') : t('save_trip')}</span>
              </button>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold border border-white/20 transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>{t('print_pdf')}</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              {t('itinerary_results')}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {itinerary.days.map((d) => (
                <div
                  key={d.day}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
                      <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 rounded-lg text-xs font-bold">
                        {isBn ? `দিন ${d.day}` : `Day ${d.day}`}
                      </span>
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        Est. BDT {d.estimated_cost?.toLocaleString()}
                      </span>
                    </div>

                    <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                      {d.title}
                    </h4>

                    <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-300">
                      {d.activities.map((act, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-emerald-500 font-bold">•</span>
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1.5 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-500">
                    <div>
                      <strong>{isBn ? 'থাকা:' : 'Stay:'}</strong> {d.stay}
                    </div>
                    <div>
                      <strong>{isBn ? 'খাবার:' : 'Dining:'}</strong> {d.meals}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {itinerary.travel_tips && (
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800/40 rounded-2xl p-5 space-y-3">
              <h4 className="text-xs font-bold text-amber-800 dark:text-amber-400 flex items-center gap-1.5 uppercase tracking-wider">
                <Info className="w-4 h-4" />
                <span>{t('travel_tips')}</span>
              </h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-amber-900 dark:text-amber-300">
                {itinerary.travel_tips.map((tip, i) => (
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

      {/* AI Trip History */}
      {history.length > 0 && (
        <div className="no-print bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2 uppercase tracking-wider">
            <History className="w-4 h-4 text-emerald-600" />
            <span>{t('ai_history_title')} ({history.length})</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {history.slice(0, 6).map((item) => (
              <button
                key={item.ai_trip_id}
                type="button"
                onClick={() => handleLoadHistory(item)}
                className="text-left p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/70 hover:border-emerald-500 border border-zinc-200 dark:border-zinc-700 transition-all space-y-1.5"
              >
                <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 line-clamp-1">
                  {item.destination_preference || 'Custom Trip'}
                </div>
                <div className="flex items-center justify-between text-[11px] text-zinc-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {item.travel_days} Days
                  </span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    BDT {item.budget.toLocaleString()}
                  </span>
                </div>
                <div className="text-[11px] text-emerald-600 font-semibold pt-1">
                  {t('load_itinerary')} →
                </div>
              </button>
            ))}
          </div>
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
