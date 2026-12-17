'use client';

import React, { useEffect, useState } from 'react';
import { Cloud, Sun, CloudRain, Wind, Droplets, Calendar } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface WeatherWidgetProps {
  lat: number;
  lng: number;
  bestSeason?: string;
  bestSeasonBn?: string;
}

interface WeatherData {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    weather_code: number;
    wind_speed_10m: number;
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
  };
}

function getWeatherLabel(code: number, isBn: boolean) {
  if (code === 0) return { label: isBn ? 'পরিষ্কার আকাশ' : 'Clear Sky', Icon: Sun, color: 'text-amber-500' };
  if (code <= 3) return { label: isBn ? 'আংশিক মেঘলা' : 'Partly Cloudy', Icon: Cloud, color: 'text-sky-500' };
  if (code >= 51) return { label: isBn ? 'বৃষ্টিপাত' : 'Rain / Showers', Icon: CloudRain, color: 'text-blue-500' };
  return { label: isBn ? 'স্বাভাবিক আবহাওয়া' : 'Mild Weather', Icon: Cloud, color: 'text-emerald-500' };
}

export default function WeatherWidget({ lat, lng, bestSeason, bestSeasonBn }: WeatherWidgetProps) {
  const { language, t } = useLanguage();
  const isBn = language === 'bn';
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function fetchWeather() {
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FDhaka&forecast_days=3`;
        const res = await fetch(url);
        if (!res.ok) return;
        const data = await res.json();
        if (active && data.current) {
          setWeather(data);
        }
      } catch {
        // fail gracefully
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchWeather();
    return () => { active = false; };
  }, [lat, lng]);

  const weatherInfo = weather ? getWeatherLabel(weather.current.weather_code, isBn) : null;
  const WeatherIcon = weatherInfo?.Icon || Sun;

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center gap-2">
          <WeatherIcon className={`w-5 h-5 ${weatherInfo?.color || 'text-amber-500'}`} />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
            {t('live_weather')}
          </h3>
        </div>
        {(bestSeason || bestSeasonBn) && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-[11px] font-semibold">
            <Calendar className="w-3.5 h-3.5" />
            <span>{t('best_time')}: {isBn && bestSeasonBn ? bestSeasonBn : bestSeason}</span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="text-xs text-zinc-400 py-4 text-center animate-pulse">
          Fetching live meteorological data...
        </div>
      ) : weather ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="flex items-center gap-4">
            <div className="text-3xl font-black text-zinc-900 dark:text-zinc-100">
              {Math.round(weather.current.temperature_2m)}°C
            </div>
            <div className="space-y-1 text-xs text-zinc-500 dark:text-zinc-400">
              <div className="font-bold text-zinc-800 dark:text-zinc-200">{weatherInfo?.label}</div>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5 text-sky-500" />
                  {weather.current.relative_humidity_2m}%
                </span>
                <span className="flex items-center gap-1">
                  <Wind className="w-3.5 h-3.5 text-teal-500" />
                  {weather.current.wind_speed_10m} km/h
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {weather.daily.time.slice(0, 3).map((dayStr, i) => (
              <div
                key={dayStr}
                className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 text-center space-y-1"
              >
                <div className="text-[10px] font-semibold text-zinc-400">
                  {new Date(dayStr).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', { weekday: 'short' })}
                </div>
                <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                  {Math.round(weather.daily.temperature_2m_max[i])}° / {Math.round(weather.daily.temperature_2m_min[i])}°
                </div>
                <div className="text-[10px] text-sky-500 font-medium">
                  ☔ {weather.daily.precipitation_probability_max[i]}%
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-xs text-zinc-400">Live forecast unavailable offline.</div>
      )}
    </div>
  );
}
