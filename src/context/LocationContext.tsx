'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { District } from '@/types';
import { BANGLADESH_DISTRICTS } from '@/data/bangladeshDistricts';
import { findNearestDistrict } from '@/lib/geo';

export interface UserLocation {
  name: string;
  nameBn: string;
  lat: number;
  lng: number;
  source: 'default' | 'gps' | 'manual';
  nearestDistrict?: string;
}

export interface LiveWeather {
  temperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  updatedAt: string;
}

interface LocationContextType {
  userLocation: UserLocation;
  userWeather: LiveWeather | null;
  detecting: boolean;
  locationError: string | null;
  detectMyLocation: () => void;
  setOriginDistrict: (district: District) => void;
}

const DEFAULT_LOCATION: UserLocation = {
  name: 'Dhaka',
  nameBn: 'ঢাকা',
  lat: 23.8103,
  lng: 90.4125,
  source: 'default'
};

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [userLocation, setUserLocation] = useState<UserLocation>(DEFAULT_LOCATION);
  const [userWeather, setUserWeather] = useState<LiveWeather | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('tripnest_user_location');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.lat === 'number' && typeof parsed.lng === 'number') {
          setUserLocation(parsed);
        }
      }
    } catch {}
  }, []);

  // Fetch live weather whenever userLocation updates
  useEffect(() => {
    let active = true;
    async function fetchWeather() {
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${userLocation.lat}&longitude=${userLocation.lng}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;
        const res = await fetch(url);
        if (!res.ok) return;
        const data = await res.json();
        if (active && data?.current) {
          setUserWeather({
            temperature: Math.round(data.current.temperature_2m),
            humidity: Math.round(data.current.relative_humidity_2m),
            windSpeed: Math.round(data.current.wind_speed_10m),
            weatherCode: data.current.weather_code,
            updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          });
        }
      } catch {
        // fail gracefully
      }
    }
    fetchWeather();
    return () => { active = false; };
  }, [userLocation.lat, userLocation.lng]);

  const setOriginDistrict = useCallback((district: District) => {
    const next: UserLocation = {
      name: district.district_name,
      nameBn: district.district_name_bn || district.district_name,
      lat: district.lat,
      lng: district.lng,
      source: 'manual'
    };
    setUserLocation(next);
    setLocationError(null);
    localStorage.setItem('tripnest_user_location', JSON.stringify(next));
  }, []);

  const detectMyLocation = useCallback(() => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }

    setDetecting(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const nearest = findNearestDistrict(latitude, longitude, BANGLADESH_DISTRICTS);
        const next: UserLocation = {
          name: nearest ? `Near ${nearest.district_name}` : 'My GPS Location',
          nameBn: nearest ? `${nearest.district_name_bn} সংলগ্ন` : 'আমার অবস্থান',
          lat: latitude,
          lng: longitude,
          source: 'gps',
          nearestDistrict: nearest?.district_name
        };
        setUserLocation(next);
        localStorage.setItem('tripnest_user_location', JSON.stringify(next));
        setDetecting(false);
      },
      (err) => {
        setDetecting(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationError('Location permission denied. Select a starting district manually.');
        } else {
          setLocationError('Unable to detect GPS coordinates right now.');
        }
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  }, []);

  return (
    <LocationContext.Provider
      value={{
        userLocation,
        userWeather,
        detecting,
        locationError,
        detectMyLocation,
        setOriginDistrict
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const ctx = useContext(LocationContext);
  if (!ctx) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return ctx;
}
