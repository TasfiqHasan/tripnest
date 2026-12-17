'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Destination, PackingItem, Trip } from '@/types';
import { useLanguage } from '@/context/LanguageContext';
import InteractiveMap from '@/components/InteractiveMap';
import {
  Calculator,
  Trash2,
  MapPin,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Compass,
  Printer,
  Share2,
  CheckSquare,
  Square,
  Plus,
  Users
} from 'lucide-react';

function buildDefaultPackingList(spots: Destination[], isBn: boolean): PackingItem[] {
  const baseItems: PackingItem[] = [
    { id: 'nid', item: isBn ? 'মূল জাতীয় পরিচয়পত্র (NID) / পাসপোর্ট' : 'Original National ID (NID) / Passport', checked: false },
    { id: 'powerbank', item: isBn ? 'পাওয়ার ব্যাংক ও চার্জার' : 'Power Bank & Charging Cables', checked: false },
    { id: 'cash', item: isBn ? 'পর্যাপ্ত নগদ টাকা (BDT)' : 'Sufficient Cash in BDT (rural areas)', checked: false },
    { id: 'firstaid', item: isBn ? 'প্রাথমিক ওষুধ ও স্যালাইন' : 'Personal First-Aid & Oral Saline', checked: false }
  ];

  const categories = new Set(spots.map(s => s.category));
  if (categories.has('Hills') || categories.has('Adventure')) {
    baseItems.push({ id: 'trek', item: isBn ? 'ভালো গ্রিপের ট্রেকিং জুতা ও মশার ক্রিম' : 'Good-grip Trekking Shoes & Mosquito Repellent', checked: false });
  }
  if (categories.has('Beach')) {
    baseItems.push({ id: 'sun', item: isBn ? 'সানস্ক্রিন, সানগ্লাস ও সুইমওয়্যার' : 'Sunscreen, Sunglasses & Beachwear', checked: false });
  }
  if (categories.has('Natural')) {
    baseItems.push({ id: 'rain', item: isBn ? 'রেইনকোট / ওয়াটারপ্রুফ পাউচ' : 'Raincoat & Waterproof Phone Pouch', checked: false });
  }
  return baseItems;
}

function TripPlannerContent() {
  const searchParams = useSearchParams();
  const addDestId = searchParams.get('add');

  const { language, t } = useLanguage();
  const isBn = language === 'bn';

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);

  // Form states
  const [tripName, setTripName] = useState('Grand Bangladesh Explorer');
  const [startDate, setStartDate] = useState('2026-10-15');
  const [endDate, setEndDate] = useState('2026-10-20');
  const [targetBudget, setTargetBudget] = useState(30000);
  const [travelers, setTravelers] = useState(2);

  // Selected destinations sequence
  const [selectedSpots, setSelectedSpots] = useState<number[]>([]);

  // Expenses Breakdown
  const [accommodation, setAccommodation] = useState(12000);
  const [transport, setTransport] = useState(8000);
  const [food, setFood] = useState(6000);
  const [activities, setActivities] = useState(4000);

  // Smart Packing List
  const [packingList, setPackingList] = useState<PackingItem[]>([]);
  const [newItemText, setNewItemText] = useState('');

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copied, setCopied] = useState(false);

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
          const initialIds = addDestId
            ? [Number(addDestId)]
            : destData.destinations.length >= 2
            ? [destData.destinations[0].destination_id, destData.destinations[1].destination_id]
            : [];
          setSelectedSpots(initialIds);
          const matchedSpots = destData.destinations.filter((d: Destination) => initialIds.includes(d.destination_id));
          setPackingList(buildDefaultPackingList(matchedSpots, isBn));
        }
        if (tripsData.trips) setTrips(tripsData.trips);
      } catch (err) {
        console.error('Planner load error:', err);
      }
    }
    loadData();
  }, [addDestId]);

  const sequencedDestinations = selectedSpots
    .map(id => destinations.find(d => d.destination_id === id))
    .filter((d): d is Destination => Boolean(d));

  const totalCalculatedExpense = accommodation + transport + food + activities;
  const perPersonCost = travelers > 0 ? Math.round(totalCalculatedExpense / travelers) : totalCalculatedExpense;
  const budgetDifference = targetBudget - totalCalculatedExpense;

  const addDestinationToSequence = (id: number) => {
    if (!selectedSpots.includes(id)) {
      const updated = [...selectedSpots, id];
      setSelectedSpots(updated);
      const matched = destinations.filter(d => updated.includes(d.destination_id));
      const suggested = buildDefaultPackingList(matched, isBn);
      // merge without duplicates
      const existingIds = new Set(packingList.map(p => p.id));
      const additions = suggested.filter(s => !existingIds.has(s.id));
      if (additions.length > 0) {
        setPackingList([...packingList, ...additions]);
      }
    }
  };

  const removeDestinationFromSequence = (id: number) => {
    setSelectedSpots(selectedSpots.filter(s => s !== id));
  };

  const togglePackingItem = (id: string) => {
    setPackingList(packingList.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  const handleAddPackingItem = () => {
    if (!newItemText.trim()) return;
    setPackingList([...packingList, { id: `custom_${Date.now()}`, item: newItemText.trim(), checked: false }]);
    setNewItemText('');
  };

  const handleDeleteTrip = async (tripId: number) => {
    try {
      const res = await fetch(`/api/trips?trip_id=${tripId}`, { method: 'DELETE' });
      if (res.ok) {
        setTrips(trips.filter(tr => tr.trip_id !== tripId));
      }
    } catch {}
  };

  const handleCopySummary = () => {
    const stopsText = sequencedDestinations.map((d, idx) => `${idx + 1}. ${d.destination_name} (${d.district_name})`).join('\n');
    const summary = `TripNest Plan: ${tripName}
Dates: ${startDate} to ${endDate} | Travelers: ${travelers}
Target Budget: BDT ${targetBudget.toLocaleString()}
Estimated Total: BDT ${totalCalculatedExpense.toLocaleString()} (BDT ${perPersonCost.toLocaleString()}/person)
Stops:
${stopsText || 'Custom route'}`;
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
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
          packing_checklist: packingList,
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
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
          <Calculator className="w-3.5 h-3.5" />
          <span>{isBn ? 'রুট ম্যাপ, প্যাকিং ও বাজেট প্ল্যানার' : 'Interactive Budget, Route Map & Packing Builder'}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 dark:text-zinc-100">
          {t('budget_calculator_title')}
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {t('budget_calculator_sub')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <form onSubmit={handleSaveTrip} className="lg:col-span-2 space-y-6">
          {/* 1. Basic Trip Details */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Compass className="w-5 h-5 text-emerald-600" />
              <span>1. {isBn ? 'ভ্রমণের মৌলিক তথ্য' : 'Basic Trip Details'}</span>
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
                  {t('budget_label')}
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
                  onChange={(e) => setTravelers(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* 2. Sequenced Destination Stops + Live Route Map */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-emerald-600" />
                <span>2. {isBn ? 'ভ্রমণ রুট ও গন্তব্যের ক্রম' : 'Sequenced Destination Stops & Route Map'}</span>
              </h2>
              <span className="text-xs text-zinc-400">
                {selectedSpots.length} stops
              </span>
            </div>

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
                          {isBn && dest?.destination_name_bn ? dest.destination_name_bn : (dest?.destination_name || `Destination #${spotId}`)}
                        </div>
                        <div className="text-[10px] text-zinc-400">
                          {dest?.district_name} District • Est. {dest?.estimated_cost_per_day} BDT/day
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeDestinationFromSequence(spotId)}
                      className="no-print p-1.5 text-zinc-400 hover:text-rose-500 transition-colors"
                      title="Remove from trip"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="no-print pt-2">
              <label className="text-[11px] font-semibold text-zinc-500 block mb-1">
                {isBn ? 'রুটে আরেকটি স্থান যুক্ত করুন:' : 'Add another destination to sequence:'}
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
                <option value="">{isBn ? 'স্থান নির্বাচন করুন...' : 'Select destination to append...'}</option>
                {destinations.map((d) => (
                  <option key={d.destination_id} value={d.destination_id}>
                    + {d.destination_name} ({d.district_name})
                  </option>
                ))}
              </select>
            </div>

            {sequencedDestinations.length > 0 && (
              <div className="pt-2">
                <InteractiveMap destinations={sequencedDestinations} showRoute compact />
              </div>
            )}
          </div>

          {/* 3. Smart Packing Checklist */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-emerald-600" />
                <span>3. {t('packing_list_title')}</span>
              </h2>
              <span className="text-xs text-emerald-600 font-semibold">
                {packingList.filter(p => p.checked).length} / {packingList.length} packed
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {packingList.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => togglePackingItem(item.id)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left text-xs transition-all ${
                    item.checked
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500/30 text-emerald-800 dark:text-emerald-300 line-through'
                      : 'bg-zinc-50 dark:bg-zinc-800/60 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200'
                  }`}
                >
                  {item.checked ? (
                    <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-zinc-400 shrink-0" />
                  )}
                  <span>{item.item}</span>
                </button>
              ))}
            </div>

            <div className="no-print flex gap-2 pt-1">
              <input
                type="text"
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddPackingItem(); } }}
                placeholder={t('add_packing_item')}
                className="flex-1 px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100"
              />
              <button
                type="button"
                onClick={handleAddPackingItem}
                className="px-3.5 py-2 bg-zinc-800 dark:bg-zinc-700 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* 4. Budget Breakdown */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-emerald-600" />
              <span>4. {isBn ? 'খরচের খাতসমূহ (BDT)' : 'Expense Estimations (BDT)'}</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                  <span>{t('accommodation_cost')}</span>
                  <span className="font-bold text-emerald-600">BDT {accommodation.toLocaleString()}</span>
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
                  <span className="font-bold text-emerald-600">BDT {transport.toLocaleString()}</span>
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
                  <span className="font-bold text-emerald-600">BDT {food.toLocaleString()}</span>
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
                  <span className="font-bold text-emerald-600">BDT {activities.toLocaleString()}</span>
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

            {saveSuccess && (
              <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 rounded-xl text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>{isBn ? 'ভ্রমণ পরিকল্পনা সফলভাবে সংরক্ষিত হয়েছে!' : 'Trip itinerary and budget saved successfully!'}</span>
              </div>
            )}

            <div className="no-print flex flex-wrap justify-between items-center gap-3 pt-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl text-xs font-bold text-zinc-700 dark:text-zinc-200 transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  <span>{t('print_pdf')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl text-xs font-bold text-zinc-700 dark:text-zinc-200 transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{copied ? t('copied_msg') : t('copy_summary')}</span>
                </button>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-md"
              >
                {saving ? '...' : t('save_trip')}
              </button>
            </div>
          </div>
        </form>

        {/* Right Column: Analytics, Per-Person Split & Saved Trips */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
              {isBn ? 'বাজেট বিশ্লেষণ ও ভাগ' : 'Budget Analytics & Split'}
            </h3>

            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/80 space-y-3">
              <div className="flex justify-between text-xs text-zinc-500">
                <span>{t('budget_label')}:</span>
                <span className="font-bold text-zinc-900 dark:text-zinc-100">BDT {targetBudget.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xs text-zinc-500">
                <span>{t('total_cost')}:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">BDT {totalCalculatedExpense.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xs text-zinc-500 items-center">
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-teal-500" />
                  <span>{t('per_person_cost')} ({travelers}):</span>
                </span>
                <span className="font-extrabold text-teal-600 dark:text-teal-400">BDT {perPersonCost.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xs pt-2 border-t border-zinc-200 dark:border-zinc-700 font-bold">
                <span>{isBn ? 'বাজেট পার্থক্য:' : 'Remaining Variance:'}</span>
                <span className={budgetDifference >= 0 ? 'text-emerald-600' : 'text-rose-500'}>
                  {budgetDifference >= 0 ? `+ BDT ${budgetDifference.toLocaleString()}` : `- BDT ${Math.abs(budgetDifference).toLocaleString()}`}
                </span>
              </div>
            </div>

            {budgetDifference >= 0 ? (
              <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 p-3 rounded-xl border border-emerald-500/20">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{isBn ? 'চমৎকার! আপনার খরচ নির্ধারিত বাজেটের মধ্যেই রয়েছে।' : 'Great job! Your trip plan is within the target budget.'}</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 p-3 rounded-xl border border-rose-500/20">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{isBn ? `সতর্কতা: অনুমিত খরচ বাজেটের চেয়ে ${Math.abs(budgetDifference).toLocaleString()} টাকা বেশি।` : `Warning: Estimated costs exceed your target budget by BDT ${Math.abs(budgetDifference).toLocaleString()}.`}</span>
              </div>
            )}
          </div>

          <div className="no-print bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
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
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-bold text-xs text-zinc-900 dark:text-zinc-100">
                        {trip.trip_name}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteTrip(trip.trip_id)}
                        className="text-zinc-400 hover:text-rose-500 transition-colors"
                        title="Delete trip"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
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
