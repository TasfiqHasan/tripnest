'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { Destination, District, Review, User } from '@/types';
import {
  ShieldAlert,
  MapPin,
  MessageSquare,
  Users,
  Plus,
  Trash2,
  Check,
  X,
  Star,
  Lock
} from 'lucide-react';

export default function AdminPage() {
  const { loading: authLoading, isAdmin } = useAuth();
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState<'destinations' | 'reviews' | 'users'>('destinations');
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  // New Destination Form modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newDestName, setNewDestName] = useState('');
  const [newDestNameBn, setNewDestNameBn] = useState('');
  const [newDistrictId, setNewDistrictId] = useState(1);
  const [newCategory, setNewCategory] = useState<'Natural' | 'Historical' | 'Beach' | 'Hills' | 'Cultural' | 'Adventure' | 'Religious'>('Natural');
  const [newDesc, setNewDesc] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newImage, setNewImage] = useState('');
  const [newLat, setNewLat] = useState(23.8103);
  const [newLng, setNewLng] = useState(90.4125);
  const [newDailyCost, setNewDailyCost] = useState(2500);
  const [creatingDest, setCreatingDest] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;
    async function loadAdminData() {
      try {
        const [destRes, distRes, revRes, usersRes] = await Promise.all([
          fetch('/api/destinations'),
          fetch('/api/districts'),
          fetch('/api/reviews'),
          fetch('/api/admin/users')
        ]);

        const destData = await destRes.json();
        const distData = await distRes.json();
        const revData = await revRes.json();
        const usersData = await usersRes.json();

        if (destData.destinations) setDestinations(destData.destinations);
        if (distData.districts) setDistricts(distData.districts);
        if (revData.reviews) setReviews(revData.reviews);
        if (usersData.users) setUsers(usersData.users);
      } catch (err) {
        console.error('Admin load error:', err);
      }
    }
    loadAdminData();
  }, [isAdmin]);

  const handleDeleteDestination = async (id: number) => {
    if (!confirm('Are you sure you want to delete this destination?')) return;
    try {
      const res = await fetch(`/api/destinations/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setDestinations(destinations.filter(d => d.destination_id !== id));
      }
    } catch (err) {
      console.error('Delete destination error:', err);
    }
  };

  const handleUpdateReviewStatus = async (reviewId: number, status: 'approved' | 'rejected') => {
    try {
      const res = await fetch('/api/reviews', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ review_id: reviewId, status })
      });
      if (res.ok) {
        setReviews(reviews.map(r => r.review_id === reviewId ? { ...r, status } : r));
      }
    } catch (err) {
      console.error('Update review error:', err);
    }
  };

  const handleCreateDestination = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingDest(true);
    try {
      const districtObj = districts.find(d => d.district_id === Number(newDistrictId));
      const res = await fetch('/api/destinations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination_name: newDestName,
          destination_name_bn: newDestNameBn,
          district_id: Number(newDistrictId),
          district_name: districtObj?.district_name || 'Dhaka',
          category: newCategory,
          description: newDesc,
          description_bn: newDesc,
          location: newLocation,
          image: newImage || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
          lat: Number(newLat),
          lng: Number(newLng),
          estimated_cost_per_day: Number(newDailyCost)
        })
      });

      const data = await res.json();
      if (res.ok && data.destination) {
        setDestinations([data.destination, ...destinations]);
        setShowAddModal(false);
        setNewDestName('');
        setNewDestNameBn('');
        setNewDesc('');
        setNewLocation('');
      }
    } catch (err) {
      console.error('Create dest error:', err);
    } finally {
      setCreatingDest(false);
    }
  };

  if (authLoading) {
    return <div className="p-16 text-center text-xs text-zinc-500">Verifying administrator permissions...</div>;
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 flex items-center justify-center">
          <Lock className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
          {t('admin_locked_title')}
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
          {t('admin_locked_desc')}
        </p>
        <Link
          href="/login"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md transition-colors"
        >
          {t('nav_login')}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 text-xs font-bold mb-2">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Administrator Control Hub</span>
          </div>
          <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-100">
            {t('admin_panel')}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {t('admin_sub')}
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t('add_destination')}</span>
        </button>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl shadow-sm">
          <div className="text-xs text-zinc-500">Total Destinations</div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {destinations.length}
          </div>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl shadow-sm">
          <div className="text-xs text-zinc-500">Districts Configured</div>
          <div className="text-2xl font-black text-teal-500 mt-1">
            {districts.length} / 64
          </div>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl shadow-sm">
          <div className="text-xs text-zinc-500">Traveler Reviews</div>
          <div className="text-2xl font-black text-amber-500 mt-1">
            {reviews.length}
          </div>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl shadow-sm">
          <div className="text-xs text-zinc-500">System Users</div>
          <div className="text-2xl font-black text-purple-500 mt-1">
            {users.length}
          </div>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('destinations')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'destinations'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>{t('manage_destinations')} ({destinations.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('reviews')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'reviews'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>{t('moderate_reviews')} ({reviews.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'users'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>{t('manage_users')} ({users.length})</span>
        </button>
      </div>

      {/* TAB 1: Destinations Table */}
      {activeTab === 'destinations' && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 dark:bg-zinc-800/80 text-zinc-500 font-semibold border-b border-zinc-200 dark:border-zinc-700">
                <tr>
                  <th className="p-3.5">Destination</th>
                  <th className="p-3.5">District</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Coordinates</th>
                  <th className="p-3.5">Daily Budget</th>
                  <th className="p-3.5">Rating</th>
                  <th className="p-3.5 text-right">{t('action')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {destinations.map((d) => (
                  <tr key={d.destination_id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/50">
                    <td className="p-3.5">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={d.image}
                          alt={d.destination_name}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                        <div>
                          <div className="font-bold text-zinc-900 dark:text-zinc-100">{d.destination_name}</div>
                          <div className="text-[10px] text-zinc-400">{d.location}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 text-zinc-700 dark:text-zinc-300 font-medium">
                      {d.district_name}
                    </td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-semibold text-[10px]">
                        {d.category}
                      </span>
                    </td>
                    <td className="p-3.5 font-mono text-[11px] text-zinc-500">
                      {d.lat.toFixed(2)}°, {d.lng.toFixed(2)}°
                    </td>
                    <td className="p-3.5 font-semibold text-zinc-900 dark:text-zinc-100">
                      BDT {d.estimated_cost_per_day}
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center gap-1 font-bold text-amber-500">
                        <Star className="w-3.5 h-3.5 fill-amber-500" />
                        <span>{d.avg_rating}</span>
                      </div>
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => handleDeleteDestination(d.destination_id)}
                        className="p-1.5 text-zinc-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                        title={t('delete')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Review Moderation */}
      {activeTab === 'reviews' && (
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <div className="text-center py-12 text-zinc-400 text-xs">
              No reviews to moderate at this moment.
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.review_id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-zinc-900 dark:text-zinc-100">{rev.user_name}</span>
                    <span className="text-[10px] text-zinc-400">• on {rev.destination_name}</span>
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-amber-500" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300">{rev.comment}</p>
                  <div className="text-[10px] text-zinc-400">Date: {rev.review_date}</div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      rev.status === 'approved'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                        : rev.status === 'rejected'
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400'
                    }`}
                  >
                    {rev.status}
                  </span>
                  <button
                    onClick={() => handleUpdateReviewStatus(rev.review_id, 'approved')}
                    className="p-1.5 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors"
                    title={t('approve')}
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleUpdateReviewStatus(rev.review_id, 'rejected')}
                    className="p-1.5 bg-rose-50 dark:bg-rose-950 text-rose-600 rounded-lg hover:bg-rose-100 transition-colors"
                    title={t('reject')}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: Users */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 dark:bg-zinc-800/80 text-zinc-500 font-semibold border-b border-zinc-200 dark:border-zinc-700">
                <tr>
                  <th className="p-3.5">User</th>
                  <th className="p-3.5">Email</th>
                  <th className="p-3.5">Role</th>
                  <th className="p-3.5">Language</th>
                  <th className="p-3.5">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {users.map((u) => (
                  <tr key={u.user_id}>
                    <td className="p-3.5 font-bold text-zinc-900 dark:text-zinc-100">{u.name}</td>
                    <td className="p-3.5 text-zinc-500">{u.email}</td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        u.role === 'admin'
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3.5 uppercase text-zinc-500">{u.preferred_language || 'en'}</td>
                    <td className="p-3.5 text-zinc-400">{u.created_at ? new Date(u.created_at).toLocaleDateString() : 'Active'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Add Destination */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-600" />
                <span>{t('add_destination')}</span>
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDestination} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-zinc-700 dark:text-zinc-300">Destination Name (English)</label>
                <input
                  type="text"
                  value={newDestName}
                  onChange={(e) => setNewDestName(e.target.value)}
                  placeholder="e.g., Kaptai Lake & Subalong Waterfall"
                  className="w-full px-3 py-2 mt-1 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="font-semibold text-zinc-700 dark:text-zinc-300">Destination Name (Bangla)</label>
                <input
                  type="text"
                  value={newDestNameBn}
                  onChange={(e) => setNewDestNameBn(e.target.value)}
                  placeholder="উদা: কাপ্তাই হ্রদ ও শুভলং ঝর্ণা"
                  className="w-full px-3 py-2 mt-1 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-zinc-700 dark:text-zinc-300">District (from 64)</label>
                  <select
                    value={newDistrictId}
                    onChange={(e) => setNewDistrictId(Number(e.target.value))}
                    className="w-full px-3 py-2 mt-1 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl"
                  >
                    {districts.map((dist) => (
                      <option key={dist.district_id} value={dist.district_id}>
                        {dist.district_name} ({dist.division})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-zinc-700 dark:text-zinc-300">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full px-3 py-2 mt-1 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl"
                  >
                    <option value="Natural">Natural</option>
                    <option value="Historical">Historical</option>
                    <option value="Beach">Beach</option>
                    <option value="Hills">Hills</option>
                    <option value="Cultural">Cultural</option>
                    <option value="Adventure">Adventure</option>
                    <option value="Religious">Religious</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-zinc-700 dark:text-zinc-300">Location Specifics</label>
                <input
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="e.g. Ruilui Para, Baghaichhari"
                  className="w-full px-3 py-2 mt-1 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-semibold text-zinc-700 dark:text-zinc-300">Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={newLat}
                    onChange={(e) => setNewLat(Number(e.target.value))}
                    className="w-full px-3 py-2 mt-1 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-semibold text-zinc-700 dark:text-zinc-300">Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={newLng}
                    onChange={(e) => setNewLng(Number(e.target.value))}
                    className="w-full px-3 py-2 mt-1 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-semibold text-zinc-700 dark:text-zinc-300">Est. Daily (BDT)</label>
                  <input
                    type="number"
                    value={newDailyCost}
                    onChange={(e) => setNewDailyCost(Number(e.target.value))}
                    className="w-full px-3 py-2 mt-1 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-zinc-700 dark:text-zinc-300">Cover Image URL</label>
                <input
                  type="text"
                  value={newImage}
                  onChange={(e) => setNewImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 mt-1 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl"
                />
              </div>

              <div>
                <label className="font-semibold text-zinc-700 dark:text-zinc-300">Description</label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Detailed overview for travelers..."
                  className="w-full px-3 py-2 mt-1 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingDest}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold"
                >
                  {creatingDest ? 'Publishing...' : 'Publish Destination'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
