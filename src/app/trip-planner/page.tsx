'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Destination, Trip } from '@/types';
import { useLanguage } from '@/context/LanguageContext';
import { 
  Calculator, 
  Plus, 
  Trash2, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Users, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  Compass
} from 'lucide-react';

function TripPlannerContent() {
  const searchParams = useSearchParams();
  const addDestId = searchParams.get('add');

  const { language, t } = useLanguage();

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [tripName, setTripName] = useState('Grand Bangladesh Explorer');
  const [startDate, setStartDate] = useState('2026-10-15');
  const [endDate, setEndDate] = useState('2026-10-20');
  const [targetBudget, setTargetBudget] = useState(30000);
  const [travelers, setTravelers] = useState(2);

  // Selected destinations sequence (matches TRIP_DESTINATION with visit_order)
  const [selectedSpots, setSelectedSpots] = useState<number[]>([]);

  // Expenses Breakdown
  const [accommodation, setAccommodation] = useState(12000);
  const [transport, setTransport] = useState(8000);
  const [food, setFood] = useState(6000);
  const [activities, setActivities] = useState(4000);

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [destRes, tripsRes] = await Promise.all([
          fetch('/api/destinations'),
          fetch('/api/trips')
        ]);
        const destData = await destRes.json();
        const tripsData = await tripsRes.json();

        if (destData.destinations) {
          setDestinations(destData.destinations);
          if (addDestId) {
            setSelectedSpots([Number(addDestId)]);
          } else if (destData.destinations.length >= 2) {
            setSelectedSpots([destData.destinations[0].destination_id, destData.destinations[1].destination_id]);
          }
        }
        if (tripsData.trips) setTrips(tripsData.trips);
      } catch (err) {
        console.error('Planner load error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [addDestId]);

  const totalCalculatedExpense = accommodation + transport + food + activities;
  const budgetDifference = targetBudget - totalCalculatedExpense;

  const addDestinationToSequence = (id: number) => {
    if (!selectedSpots.includes(id)) {
      setSelectedSpots([...selectedSpots, id]);
    }
  };

  const removeDestinationFromSequence = (id: number) => {
    setSelectedSpots(selectedSpots.filter(s => s !== id));
  };

  const handleSaveTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const tripDestinations = selectedSpots.map((spotId, idx) => ({
        trip_destination_id: idx + 1,
        trip_id: Date.now(),
        destination_id: spotId,
        visit_order: idx + 1
      }));

      const res = await fetch('/api/trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trip_name: tripName,
          start_date: startDate,
          end_date: endDate,
          budget: targetBudget,
          number_of_travelers: travelers,
          destinations: tripDestinations,
          estimated_expenses: {
            accommodation,
            transport,
            food,
            activities,
            total: totalCalculatedExpense
          }
        })
      });

      const data = await res.json();
      if (res.ok && data.trip) {
        setTrips([data.trip, ...trips]);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 4000);
      }
    } catch (err) {
      console.error('Trip save error:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
          <Calculator className="w-3.5 h-3.5" />
          <span>Interactive Travel Budget & Sequence Builder</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 dark:text-zinc-100">
          {t('budget_calculator_title')}
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {t('budget_calculator_sub')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Trip Details & Expenses */}
        <form onSubmit={handleSaveTrip} className="lg:col-span-2 space-y-6">
          {/* Trip Info Card */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Compass className="w-5 h-5 text-emerald-600" />
              <span>1. Basic Trip Details</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  {t('trip_name')}
                </label>
                <input
                  type="text"
                  value={tripName}
                  onChange={(e) => setTripName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  {t('start_date')}
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  {t('end_date')}
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  Target Budget (BDT)
                </label>
                <input
                  type="number"
                  value={targetBudget}
                  onChange={(e) => setTargetBudget(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  {t('travelers_label')}
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={travelers}
                  onChange={(e) => setTravelers(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* Destination Itinerary Stops (TRIP_DESTINATION) */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-emerald-600" />
                <span>2. Sequenced Destination Stops</span>
              </h2>
              <span className="text-xs text-zinc-400">
                {selectedSpots.length} stops in itinerary
              </span>
            </div>

            {/* Current Stops */}
            <div className="space-y-2">
              {selectedSpots.map((spotId, idx) => {
                const dest = destinations.find(d => d.destination_id === spotId);
                return (
                  <div
                    key={spotId}
                    className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-800/80 rounded-xl border border-zinc-200 dark:border-zinc-700"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">
                        {idx + 1}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                          {dest?.destination_name || `Destination #${spotId}`}
                        </div>
                        <div className="text-[10px] text-zinc-400">
                          {dest?.district_name} District • Est. {dest?.estimated_cost_per_day} BDT/day
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeDestinationFromSequence(spotId)}
                      className="p-1.5 text-zinc-400 hover:text-rose-500 transition-colors"
                      title="Remove from trip"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Add more destination picker */}
            <div className="pt-2">
              <label className="text-[11px] font-semibold text-zinc-500 block mb-1">
                Add another destination to sequence:
              </label>
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    addDestinationToSequence(Number(e.target.value));
                    e.target.value = '';
                  }
                }}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100"
              >
                <option value="">Select destination to append...</option>
                {destinations.map((d) => (
                  <option key={d.destination_id} value={d.destination_id}>
                    + {d.destination_name} ({d.district_name})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Budget Breakdown Calculations */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-emerald-600" />
              <span>3. Expense Estimations (BDT)</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                  <span>{t('accommodation_cost')}</span>
                  <span className="font-bold text-emerald-600">BDT {accommodation}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50000"
                  step="500"
                  value={accommodation}
                  onChange={(e) => setAccommodation(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                  <span>{t('transport_cost')}</span>
                  <span className="font-bold text-emerald-600">BDT {transport}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="40000"
                  step="500"
                  value={transport}
                  onChange={(e) => setTransport(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                  <span>{t('food_cost')}</span>
                  <span className="font-bold text-emerald-600">BDT {food}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="30000"
                  step="500"
                  value={food}
                  onChange={(e) => setFood(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                  <span>{t('activities_cost')}</span>
                  <span className="font-bold text-emerald-600">BDT {activities}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="20000"
                  step="500"
                  value={activities}
                  onChange={(e) => setActivities(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>
            </div>

            {/* Save Trip Button */}
            {saveSuccess && (
              <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 rounded-xl text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Trip itinerary and budget saved successfully!</span>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-md"
              >
                {saving ? 'Saving Plan...' : t('save_trip')}
              </button>
            </div>
          </div>
        </form>

        {/* Right 1 Col: Live Expense Summary & My Saved Trips */}
        <div className="space-y-6">
          {/* Summary Box */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
              Budget Analytics
            </h3>

            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/80 space-y-3">
              <div className="flex justify-between text-xs text-zinc-500">
                <span>Target Budget:</span>
                <span className="font-bold text-zinc-900 dark:text-zinc-100">BDT {targetBudget.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xs text-zinc-500">
                <span>Total Calculated:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">BDT {totalCalculatedExpense.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xs pt-2 border-t border-zinc-200 dark:border-zinc-700 font-bold">
                <span>Remaining Variance:</span>
                <span className={budgetDifference >= 0 ? 'text-emerald-600' : 'text-rose-500'}>
                  {budgetDifference >= 0 ? `+ BDT ${budgetDifference.toLocaleString()}` : `- BDT ${Math.abs(budgetDifference).toLocaleString()}`}
                </span>
              </div>
            </div>

            {budgetDifference >= 0 ? (
              <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 p-3 rounded-xl border border-emerald-500/20">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Great job! Your trip plan is within the target budget.</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 p-3 rounded-xl border border-rose-500/20">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Warning: Estimated costs exceed your target budget by BDT {Math.abs(budgetDifference).toLocaleString()}.</span>
              </div>
            )}
          </div>

          {/* My Saved Trips List */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
              {t('my_saved_trips')} ({trips.length})
            </h3>

            <div className="space-y-3">
              {trips.length === 0 ? (
                <div className="text-xs text-zinc-400 text-center py-6">
                  No trips saved yet. Build and save your first adventure above!
                </div>
              ) : (
                trips.map((trip) => (
                  <div
                    key={trip.trip_id}
                    className="p-3.5 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl border border-zinc-200 dark:border-zinc-700 space-y-2"
                  >
                    <div className="font-bold text-xs text-zinc-900 dark:text-zinc-100">
                      {trip.trip_name}
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-zinc-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{trip.start_date} to {trip.end_date}</span>
                      </span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        BDT {trip.budget?.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TripPlannerPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-zinc-500">Loading trip planner...</div>}>
      <TripPlannerContent />
    </Suspense>
  );
}
