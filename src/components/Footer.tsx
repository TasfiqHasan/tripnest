'use client';

import React from 'react';
import Link from 'next/link';
import { Compass, MapPin, Heart, Shield, Sparkles } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function Footer() {
  const { language } = useLanguage();

  return (
    <footer className="bg-zinc-950 text-zinc-300 border-t border-zinc-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
                <Compass className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-white">TripNest</span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {language === 'bn'
                ? 'বাংলাদেশের ৬৪ জেলা ভ্রমণ, প্রাকৃতিক সৌন্দর্য অন্বেষণ ও স্মার্ট এআই ভিত্তিক ভ্রমণ পরিকল্পনার একক ডিজিটাল প্ল্যাটফর্ম।'
                : 'Your comprehensive gateway to exploring all 64 districts of Bangladesh with AI-powered itinerary curation and localized budget planning.'}
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>8 Divisions • 64 Districts • 100% Bangladesh</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-3 tracking-wider uppercase">
              {language === 'bn' ? 'প্রধান সংযোগ' : 'Quick Navigation'}
            </h4>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link href="/" className="hover:text-emerald-400 transition-colors">
                  {language === 'bn' ? 'নীড়পাতা' : 'Home'}
                </Link>
              </li>
              <li>
                <Link href="/districts" className="hover:text-emerald-400 transition-colors">
                  {language === 'bn' ? '৬৪ জেলা অন্বেষণ' : '64 Districts Directory'}
                </Link>
              </li>
              <li>
                <Link href="/destinations" className="hover:text-emerald-400 transition-colors">
                  {language === 'bn' ? 'সকল দর্শনীয় স্থান' : 'All Destinations'}
                </Link>
              </li>
              <li>
                <Link href="/ai-trip" className="hover:text-amber-400 transition-colors flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>{language === 'bn' ? 'এআই ট্রিপ প্ল্যানার' : 'AI Trip Planner'}</span>
                </Link>
              </li>
              <li>
                <Link href="/trip-planner" className="hover:text-emerald-400 transition-colors">
                  {language === 'bn' ? 'বাজেট ক্যালকুলেটর' : 'Trip & Budget Planner'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Top Divisions */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-3 tracking-wider uppercase">
              {language === 'bn' ? 'বিভাগসমূহ' : 'Key Divisions'}
            </h4>
            <ul className="grid grid-cols-2 gap-2 text-xs text-zinc-400">
              <li>
                <Link href="/districts?division=Dhaka" className="hover:text-emerald-400">
                  Dhaka (ঢাকা)
                </Link>
              </li>
              <li>
                <Link href="/districts?division=Chattogram" className="hover:text-emerald-400">
                  Chattogram (চট্টগ্রাম)
                </Link>
              </li>
              <li>
                <Link href="/districts?division=Sylhet" className="hover:text-emerald-400">
                  Sylhet (সিলেট)
                </Link>
              </li>
              <li>
                <Link href="/districts?division=Khulna" className="hover:text-emerald-400">
                  Khulna (খুলনা)
                </Link>
              </li>
              <li>
                <Link href="/districts?division=Rajshahi" className="hover:text-emerald-400">
                  Rajshahi (রাজশাহী)
                </Link>
              </li>
              <li>
                <Link href="/districts?division=Barishal" className="hover:text-emerald-400">
                  Barishal (বরিশাল)
                </Link>
              </li>
              <li>
                <Link href="/districts?division=Rangpur" className="hover:text-emerald-400">
                  Rangpur (রংপুর)
                </Link>
              </li>
              <li>
                <Link href="/districts?division=Mymensingh" className="hover:text-emerald-400">
                  Mymensingh (ময়মনসিংহ)
                </Link>
              </li>
            </ul>
          </div>

          {/* System Info */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-3 tracking-wider uppercase">
              {language === 'bn' ? 'সিস্টেম ও ভূমিকা' : 'Architecture & Roles'}
            </h4>
            <p className="text-xs text-zinc-400 leading-relaxed mb-3">
              Designed following system diagrams: Next.js App Router, MongoDB, NextAuth/JWT, LLM AI Integration, and Leaflet OpenStreetMap.
            </p>
            <div className="flex items-center gap-2">
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 transition-colors"
              >
                <Shield className="w-3.5 h-3.5 text-rose-400" />
                <span>Admin Dashboard</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500">
          <p>© 2026 TripNest Bangladesh. Built for travelers, explorers and tourism enthusiasts.</p>
          <div className="flex items-center gap-4 mt-2 sm:mt-0">
            <span>Next.js 16</span>
            <span>•</span>
            <span>MongoDB</span>
            <span>•</span>
            <span>Bilingual (EN / বাংলা)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
