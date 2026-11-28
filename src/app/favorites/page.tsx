'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Destination } from '@/types';
import { useLanguage } from '@/context/LanguageContext';
import { Heart, MapPin, Star, Trash2, ArrowRight } from 'lucide-react';

export default function FavoritesPage() {
  const { language, t } = useLanguage();
  const [favorites, setFavorites] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFavorites() {
      try {
        const res = await fetch('/api/favorites');
        const data = await res.json();
        if (data.favorites) {
          setFavorites(data.favorites);
        }
      } catch (err) {
        console.error('Favorites load error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadFavorites();
  }, []);

  const handleRemoveFavorite = async (destId: number) => {
    try {
      await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destination_id: destId })
      });
      setFavorites(favorites.filter(f => f.destination_id !== destId));
    } catch (err) {
      console.error('Remove favorite error:', err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
          <Heart className="w-8 h-8 text-rose-500 fill-rose-500" />
          <span>{language === 'bn' ? 'আমার প্রিয় দর্শনীয় স্থানসমূহ' : 'My Saved Favorite Destinations'}</span>
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          {language === 'bn'
            ? 'আপনার সংরক্ষিত দর্শনীয় স্থানগুলোর ব্যক্তিগত তালিকা।'
            : 'Your curated bucket list of dream destinations across Bangladesh.'}
        </p>
      </div>

      {loading ? (
        <div className="p-12 text-center text-zinc-400 text-xs">
          Loading saved favorites...
        </div>
      ) : favorites.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-12 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-500 flex items-center justify-center">
            <Heart className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-200">
            No saved destinations yet
          </h3>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            Explore 64 districts and tap the heart icon on any destination card to bookmark it for your future trips!
          </p>
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md"
          >
            <span>Explore Destinations</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((dest) => (
            <div
              key={dest.destination_id}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44">
                  <img
                    src={dest.image}
                    alt={dest.destination_name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 px-2.5 py-1 bg-zinc-900/80 backdrop-blur-md rounded-md text-[11px] font-semibold text-emerald-400">
                    {dest.category}
                  </div>
                  <button
                    onClick={() => handleRemoveFavorite(dest.destination_id)}
                    className="absolute top-2.5 right-2.5 p-2 bg-zinc-900/80 text-rose-400 hover:text-rose-500 rounded-full backdrop-blur-md transition-colors"
                    title="Remove from favorites"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{dest.district_name} District</span>
                  </div>
                  <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 line-clamp-1">
                    {language === 'bn' && dest.destination_name_bn ? dest.destination_name_bn : dest.destination_name}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                    {language === 'bn' && dest.description_bn ? dest.description_bn : dest.description}
                  </p>
                </div>
              </div>

              <div className="p-4 pt-0">
                <Link
                  href={`/destinations/${dest.destination_id}`}
                  className="block w-full text-center py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 text-zinc-700 dark:text-zinc-200 rounded-xl text-xs font-bold transition-all"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
