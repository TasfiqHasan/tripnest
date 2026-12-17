'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language } from '../types';
import { translations } from '../lib/i18n';

export type Currency = 'BDT' | 'USD';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  currency: Currency;
  toggleCurrency: () => void;
  formatPrice: (bdtAmount?: number) => string;
  t: (key: keyof typeof translations['en']) => string;
}

const USD_RATE = 120;
const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  const [currency, setCurrency] = useState<Currency>('BDT');

  useEffect(() => {
    const saved = localStorage.getItem('tripnest_language') as Language;
    if (saved && (saved === 'en' || saved === 'bn')) {
      setLanguageState(saved);
    }
    const savedCurr = localStorage.getItem('tripnest_currency') as Currency;
    if (savedCurr && (savedCurr === 'BDT' || savedCurr === 'USD')) {
      setCurrency(savedCurr);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('tripnest_language', lang);
  };

  const toggleLanguage = () => {
    const nextLang = language === 'en' ? 'bn' : 'en';
    setLanguage(nextLang);
  };

  const toggleCurrency = () => {
    const next = currency === 'BDT' ? 'USD' : 'BDT';
    setCurrency(next);
    localStorage.setItem('tripnest_currency', next);
  };

  const formatPrice = (bdtAmount = 0): string => {
    if (currency === 'USD') {
      const usd = Math.max(1, Math.round(bdtAmount / USD_RATE));
      return `$${usd.toLocaleString()}`;
    }
    return `BDT ${bdtAmount.toLocaleString()}`;
  };

  const t = (key: keyof typeof translations['en']): string => {
    const dict = translations[language] || translations['en'];
    return (dict as any)[key] || (translations['en'] as any)[key] || key;
  };

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, toggleLanguage, currency, toggleCurrency, formatPrice, t }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
