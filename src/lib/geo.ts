import { District } from '@/types';

const DHAKA_LAT = 23.8103;
const DHAKA_LNG = 90.4125;

export function getDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function getDistanceFromDhakaKm(lat: number, lng: number): number {
  return getDistanceKm(DHAKA_LAT, DHAKA_LNG, lat, lng);
}

export function findNearestDistrict(lat: number, lng: number, districts: District[]): District | null {
  if (!districts || districts.length === 0) return null;
  let nearest = districts[0];
  let bestDist = getDistanceKm(lat, lng, nearest.lat, nearest.lng);
  for (let i = 1; i < districts.length; i++) {
    const d = getDistanceKm(lat, lng, districts[i].lat, districts[i].lng);
    if (d < bestDist) {
      bestDist = d;
      nearest = districts[i];
    }
  }
  return nearest;
}

export function estimateRoadHours(km: number): string {
  if (km < 30) return '~1 hr';
  const hrs = Math.max(1.5, km / 45);
  return `~${hrs.toFixed(1)} hrs`;
}

export function getWeatherSummary(code: number, isBn = false): string {
  if (code === 0) return isBn ? 'পরিষ্কার আকাশ' : 'Clear Sky';
  if (code <= 3) return isBn ? 'আংশিক মেঘলা' : 'Partly Cloudy';
  if (code === 45 || code === 48) return isBn ? 'কুয়াশাচ্ছন্ন' : 'Foggy / Misty';
  if (code >= 51 && code <= 67) return isBn ? 'হালকা বৃষ্টি' : 'Light Rain';
  if (code >= 80) return isBn ? 'বৃষ্টি ও ঝড়ো হাওয়া' : 'Rain Showers';
  return isBn ? 'স্বাভাবিক আবহাওয়া' : 'Mild Weather';
}

export function getCurrentSeasonSpotlight(monthIndex: number) {
  if (monthIndex >= 10 || monthIndex <= 1) {
    return {
      key: 'winter',
      titleEn: 'Winter Peak Season (Nov – Feb)',
      titleBn: 'শীতকালীন ভ্রমণের সেরা সময় (নভেম্বর – ফেব্রুয়ারি)',
      subtitleEn: 'Calm Bay waters, crisp mountain mornings, and ideal wildlife safari weather.',
      subtitleBn: 'শান্ত সমুদ্র, পাহাড়ে কুয়াশাচ্ছন্ন ভোর এবং সুন্দরবন ও দ্বীপ ভ্রমণের আদর্শ সময়।',
      categories: ['Beach', 'Adventure', 'Historical', 'Hills']
    };
  }
  if (monthIndex >= 5 && monthIndex <= 8) {
    return {
      key: 'monsoon',
      titleEn: 'Monsoon Haor & Waterfall Season (Jun – Sep)',
      titleBn: 'বর্ষাকাল: হাওর, জলপ্রপাত ও ভাসমান বাজার (জুন – সেপ্টেম্বর)',
      subtitleEn: 'Houseboats across Tanguar Haor, submerged Ratargul swamp forest & Bhimruli guava markets.',
      subtitleBn: 'টাঙ্গুয়ার হাওরে হাউসবোট, রাতারগুলের জলমগ্ন বন ও ভিমরুলী ভাসমান পেয়ারা বাজার।',
      categories: ['Natural', 'Cultural', 'Hills']
    };
  }
  if (monthIndex >= 2 && monthIndex <= 4) {
    return {
      key: 'spring',
      titleEn: 'Spring & Early Summer Escapes (Mar – May)',
      titleBn: 'বসন্ত ও গ্রীষ্মের সবুজ ভ্রমণ (মার্চ – মে)',
      subtitleEn: 'Lush tea gardens in Sreemangal, Shimul blossoms, and ancient cultural landmarks.',
      subtitleBn: 'শ্রীমঙ্গলের সতেজ চা বাগান, শিমুল বাগান এবং ঐতিহাসিক নিদর্শন অন্বেষণ।',
      categories: ['Natural', 'Historical', 'Cultural']
    };
  }
  return {
    key: 'autumn',
    titleEn: 'Autumn Cloud & Kanchenjunga Season (Oct)',
    titleBn: 'শরৎকাল: মেঘের উপত্যকা ও কাঞ্চনজঙ্ঘা (অক্টোবর)',
    subtitleEn: 'Crystal-clear skies in Tetulia, floating clouds in Sajek, and refreshing greenery.',
    subtitleBn: 'তেঁতুলিয়া থেকে কাঞ্চনজঙ্ঘার দৃশ্য এবং সাজেকে শুভ্র মেঘের ভেলা।',
    categories: ['Hills', 'Natural', 'Beach']
  };
}
