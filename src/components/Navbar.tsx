'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { useLocation } from '@/context/LocationContext';
import { BANGLADESH_DISTRICTS } from '@/data/bangladeshDistricts';
import { getWeatherSummary } from '@/lib/geo';
import {
  Compass,
  MapPin,
  Sparkles,
  Calculator,
  Heart,
  ShieldAlert,
  User as UserIcon,
  LogOut,
  Menu,
  X,
  Globe,
  Crosshair,
  Thermometer,
  Droplets,
  Wind
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const { language, toggleLanguage, currency, toggleCurrency, t } = useLanguage();
  const { user, logout, isAdmin } = useAuth();
  const { userLocation, userWeather, detecting, locationError, detectMyLocation, setOriginDistrict } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [locationDropdownOpen, setLocationDropdownOpen] = useState(false);
  const isBn = language === 'bn';

  const navLinks = [
    { href: '/', label: t('nav_home'), icon: Compass },
    { href: '/districts', label: t('nav_districts'), icon: MapPin },
    { href: '/destinations', label: t('nav_destinations'), icon: Compass },
    { href: '/ai-trip', label: t('nav_ai_planner'), icon: Sparkles, highlight: true },
    { href: '/trip-planner', label: t('nav_budget'), icon: Calculator },
    { href: '/favorites', label: t('nav_favorites'), icon: Heart },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <Compass className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                TripNest
              </span>
              <span className="hidden sm:block text-[10px] text-zinc-500 dark:text-zinc-400 font-medium tracking-wider uppercase">
                {language === 'bn' ? 'বাংলাদেশ ট্যুরিজম' : 'Bangladesh Travel'}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                      : item.highlight
                      ? 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30'
                      : 'text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${item.highlight ? 'text-amber-500' : ''}`} />
                  <span>{item.label}</span>
                  {item.highlight && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold bg-amber-500 text-white rounded-full">
                      AI
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center gap-2 relative">
            {/* Live Location & Weather Chip */}
            <div className="relative">
              <button
                onClick={() => setLocationDropdownOpen(!locationDropdownOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-sky-500/30 bg-sky-50/80 dark:bg-sky-950/40 hover:bg-sky-100 dark:hover:bg-sky-950/70 text-xs font-semibold text-sky-700 dark:text-sky-300 transition-colors"
                title="Live Location & Weather"
              >
                <MapPin className={`w-3.5 h-3.5 ${userLocation.source === 'gps' ? 'text-emerald-500 animate-pulse' : 'text-sky-500'}`} />
                <span className="max-w-[95px] truncate">{isBn ? userLocation.nameBn : userLocation.name}</span>
                {userWeather && (
                  <span className="font-bold text-amber-600 dark:text-amber-400">
                    • {userWeather.temperature}°C
                  </span>
                )}
              </button>

              {locationDropdownOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl p-4 space-y-3 z-50">
                  <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
                    <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                      {isBn ? 'আপনার অবস্থান ও আবহাওয়া' : 'Your Location & Live Weather'}
                    </span>
                    <button onClick={() => setLocationDropdownOpen(false)} className="text-zinc-400 hover:text-zinc-600">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {userWeather && (
                    <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-500/20 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sky-800 dark:text-sky-300 flex items-center gap-1">
                          <Thermometer className="w-3.5 h-3.5" />
                          {userWeather.temperature}°C • {getWeatherSummary(userWeather.weatherCode, isBn)}
                        </span>
                        <span className="text-[10px] text-zinc-400">{userWeather.updatedAt}</span>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-zinc-500 dark:text-zinc-400">
                        <span className="flex items-center gap-1"><Droplets className="w-3 h-3 text-sky-500" /> {userWeather.humidity}%</span>
                        <span className="flex items-center gap-1"><Wind className="w-3 h-3 text-teal-500" /> {userWeather.windSpeed} km/h</span>
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={detectMyLocation}
                    disabled={detecting}
                    className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Crosshair className={`w-3.5 h-3.5 ${detecting ? 'animate-spin' : ''}`} />
                    <span>{detecting ? (isBn ? 'অবস্থান খুঁজছে...' : 'Detecting GPS...') : (isBn ? 'আমার লাইভ লোকেশন ব্যবহার করুন' : 'Use My Live GPS Location')}</span>
                  </button>

                  {locationError && (
                    <p className="text-[10px] text-rose-500">{locationError}</p>
                  )}

                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase">
                      {isBn ? 'অথবা জেলা নির্বাচন করুন:' : 'Or select starting district:'}
                    </label>
                    <select
                      value=""
                      onChange={(e) => {
                        const found = BANGLADESH_DISTRICTS.find(d => d.district_id === Number(e.target.value));
                        if (found) {
                          setOriginDistrict(found);
                          setLocationDropdownOpen(false);
                        }
                      }}
                      className="w-full px-2.5 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100"
                    >
                      <option value="">{isBn ? 'জেলা পরিবর্তন করুন...' : 'Switch district...'}</option>
                      {BANGLADESH_DISTRICTS.map(d => (
                        <option key={d.district_id} value={d.district_id}>
                          {isBn ? d.district_name_bn : d.district_name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Currency Switcher */}
            <button
              onClick={toggleCurrency}
              className="px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-bold text-emerald-600 dark:text-emerald-400 transition-colors"
              title="Switch Currency (BDT / USD)"
            >
              {currency === 'BDT' ? '৳ BDT' : '$ USD'}
            </button>

            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-200 transition-colors"
              title="Change Language"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-600" />
              <span>{language === 'en' ? 'বাংলা' : 'English'}</span>
            </button>

            {/* Admin Badge/Link */}
            {isAdmin && (
              <Link
                href="/admin"
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
                  pathname.startsWith('/admin')
                    ? 'bg-rose-600 text-white'
                    : 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Admin</span>
              </Link>
            )}

            {/* User Profile / Login */}
            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-zinc-200 dark:border-zinc-700">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800">
                  <UserIcon className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200 truncate max-w-[100px]">
                    {user.name}
                  </span>
                </div>
                <button
                  onClick={logout}
                  className="p-1.5 text-zinc-500 hover:text-rose-600 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link
                  href="/login"
                  className="px-3 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:text-emerald-600 dark:hover:text-emerald-400"
                >
                  {t('nav_login')}
                </Link>
                <Link
                  href="/register"
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-colors"
                >
                  {t('nav_register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleCurrency}
              className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-bold text-emerald-600"
            >
              {currency}
            </button>
            <button
              onClick={toggleLanguage}
              className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-bold"
            >
              {language === 'en' ? 'বাং' : 'EN'}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-4 space-y-2">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-emerald-600" />
                  <span>{item.label}</span>
                </div>
                {item.highlight && (
                  <span className="px-2 py-0.5 text-xs bg-amber-500 text-white rounded-full">
                    AI
                  </span>
                )}
              </Link>
            );
          })}

          {isAdmin && (
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Admin Management Dashboard</span>
            </Link>
          )}

          <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800">
            {user ? (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  Signed in as {user.name}
                </span>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="px-3 py-1.5 text-xs text-rose-600 font-medium"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg text-sm font-medium text-zinc-800 dark:text-zinc-200"
                >
                  {t('nav_login')}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center px-4 py-2 bg-emerald-600 rounded-lg text-sm font-medium text-white"
                >
                  {t('nav_register')}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
