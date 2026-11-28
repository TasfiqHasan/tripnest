export type Role = 'traveler' | 'admin';
export type Language = 'en' | 'bn';

export interface User {
  _id?: string;
  user_id: number | string;
  name: string;
  email: string;
  password?: string;
  role: Role;
  preferred_language: Language;
  created_at?: string;
}

export interface District {
  _id?: string;
  district_id: number;
  district_name: string;
  district_name_bn: string;
  division: string;
  division_bn: string;
  description: string;
  description_bn: string;
  lat: number;
  lng: number;
  image?: string;
}

export interface Destination {
  _id?: string;
  destination_id: number;
  district_id: number;
  district_name?: string;
  destination_name: string;
  destination_name_bn: string;
  category: 'Natural' | 'Historical' | 'Beach' | 'Hills' | 'Cultural' | 'Adventure' | 'Religious';
  description: string;
  description_bn: string;
  location: string;
  image: string;
  lat: number;
  lng: number;
  avg_rating: number;
  rating_count: number;
  estimated_cost_per_day?: number;
}

export interface Review {
  _id?: string;
  review_id: number;
  user_id: number | string;
  user_name?: string;
  destination_id: number;
  destination_name?: string;
  rating: number; // 1-5
  comment: string;
  review_date: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface TripDestination {
  _id?: string;
  trip_destination_id: number;
  trip_id: number | string;
  destination_id: number;
  destination?: Destination;
  visit_order: number;
  notes?: string;
}

export interface Trip {
  _id?: string;
  trip_id: number;
  user_id: number | string;
  trip_name: string;
  start_date: string;
  end_date: string;
  budget: number;
  number_of_travelers: number;
  destinations?: TripDestination[];
  estimated_expenses?: {
    accommodation: number;
    transport: number;
    food: number;
    activities: number;
    total: number;
  };
  created_at?: string;
}

export interface AITrip {
  _id?: string;
  ai_trip_id: number;
  user_id: number | string;
  budget: number;
  travel_days: number;
  interests: string;
  destination_preference?: string;
  generated_itinerary: string | {
    summary: string;
    total_estimated_budget: number;
    days: Array<{
      day: number;
      title: string;
      activities: string[];
      meals: string;
      stay: string;
      estimated_cost: number;
    }>;
    travel_tips: string[];
  };
  created_at?: string;
}

export interface Favorite {
  _id?: string;
  favorite_id: number;
  user_id: number | string;
  destination_id: number;
  destination?: Destination;
  created_at?: string;
}
