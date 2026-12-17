import { connectToDatabase } from './mongodb';
import DistrictModel from '../models/District';
import DestinationModel from '../models/Destination';
import UserModel from '../models/User';
import ReviewModel from '../models/Review';
import FavoriteModel from '../models/Favorite';
import TripModel from '../models/Trip';
import AITripModel from '../models/AITrip';

import { BANGLADESH_DISTRICTS } from '../data/bangladeshDistricts';
import { INITIAL_DESTINATIONS } from '../data/destinationsData';
import { INITIAL_USERS, INITIAL_REVIEWS, INITIAL_FAVORITES, INITIAL_TRIPS } from '../data/mockData';
import { District, Destination, User, Review, Favorite, Trip, AITrip } from '../types';

// In-memory fallback stores (allows the app to function immediately even before user installs/starts MongoDB)
let memDistricts: District[] = [...BANGLADESH_DISTRICTS];
let memDestinations: Destination[] = [...INITIAL_DESTINATIONS];
let memUsers: User[] = [...INITIAL_USERS];
let memReviews: Review[] = [...INITIAL_REVIEWS];
let memFavorites: Favorite[] = [...INITIAL_FAVORITES];
let memTrips: Trip[] = [...INITIAL_TRIPS];
let memAITrips: AITrip[] = [];

let hasSeededMongo = false;

export async function ensureDataSeeded() {
  const { isConnected } = await connectToDatabase();
  if (!isConnected || hasSeededMongo) return;

  try {
    const districtCount = await DistrictModel.countDocuments();
    if (districtCount === 0) {
      await DistrictModel.insertMany(BANGLADESH_DISTRICTS);
      console.log('Seeded 64 Bangladesh districts into MongoDB.');
    }

    const destinationCount = await DestinationModel.countDocuments();
    if (destinationCount === 0) {
      await DestinationModel.insertMany(INITIAL_DESTINATIONS);
      console.log('Seeded initial destinations into MongoDB.');
    }

    const userCount = await UserModel.countDocuments();
    if (userCount === 0) {
      await UserModel.insertMany(INITIAL_USERS);
      console.log('Seeded default admin and traveler users into MongoDB.');
    }

    const reviewCount = await ReviewModel.countDocuments();
    if (reviewCount === 0) {
      await ReviewModel.insertMany(INITIAL_REVIEWS);
    }

    hasSeededMongo = true;
  } catch (err) {
    console.error('Seeding MongoDB error (falling back to memory):', err);
  }
}

// =================== DISTRICTS ===================
export async function getDistricts(): Promise<District[]> {
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      await ensureDataSeeded();
      const docs = await DistrictModel.find().lean();
      if (docs.length > 0) return docs as unknown as District[];
    } catch {
      // fallback
    }
  }
  return memDistricts;
}

export async function getDistrictById(id: number): Promise<District | null> {
  const districts = await getDistricts();
  return districts.find(d => d.district_id === id) || null;
}

// =================== DESTINATIONS ===================
export async function getDestinations(filters?: {
  district_id?: number;
  category?: string;
  search?: string;
  division?: string;
}): Promise<Destination[]> {
  const { isConnected } = await connectToDatabase();
  let list = memDestinations;

  if (isConnected) {
    try {
      await ensureDataSeeded();
      const docs = await DestinationModel.find().lean();
      if (docs.length > 0) list = docs as unknown as Destination[];
    } catch {
      // fallback
    }
  }

  return list.filter(dest => {
    if (filters?.district_id && dest.district_id !== Number(filters.district_id)) {
      return false;
    }
    if (filters?.category && filters.category !== 'All' && dest.category !== filters.category) {
      return false;
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      const match =
        dest.destination_name.toLowerCase().includes(q) ||
        (dest.destination_name_bn && dest.destination_name_bn.includes(q)) ||
        (dest.district_name && dest.district_name.toLowerCase().includes(q)) ||
        dest.description.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });
}

export async function getDestinationById(id: number): Promise<Destination | null> {
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      const doc = await DestinationModel.findOne({ destination_id: id }).lean();
      if (doc) return doc as unknown as Destination;
    } catch {
      // fallback
    }
  }
  return memDestinations.find(d => d.destination_id === id) || null;
}

export async function createDestination(destData: Partial<Destination>): Promise<Destination> {
  const newId = Date.now();
  const newDest: Destination = {
    destination_id: newId,
    district_id: Number(destData.district_id) || 1,
    district_name: destData.district_name || 'Dhaka',
    destination_name: destData.destination_name || 'New Destination',
    destination_name_bn: destData.destination_name_bn || '',
    category: (destData.category as any) || 'Natural',
    description: destData.description || '',
    description_bn: destData.description_bn || '',
    location: destData.location || '',
    image: destData.image || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    lat: Number(destData.lat) || 23.8103,
    lng: Number(destData.lng) || 90.4125,
    avg_rating: 5.0,
    rating_count: 1,
    estimated_cost_per_day: Number(destData.estimated_cost_per_day) || 2500
  };

  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      const doc = await DestinationModel.create(newDest);
      return doc.toObject() as Destination;
    } catch {
      // fallback
    }
  }

  memDestinations.unshift(newDest);
  return newDest;
}

export async function deleteDestination(id: number): Promise<boolean> {
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      await DestinationModel.deleteOne({ destination_id: id });
    } catch {}
  }
  memDestinations = memDestinations.filter(d => d.destination_id !== id);
  return true;
}

// =================== USERS & AUTH ===================
export async function findUserByEmail(email: string): Promise<User | null> {
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      const doc = await UserModel.findOne({ email: email.toLowerCase() }).lean();
      if (doc) return doc as unknown as User;
    } catch {}
  }
  return memUsers.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
}

export async function createUser(userData: {
  name: string;
  email: string;
  password?: string;
  role?: 'traveler' | 'admin';
  preferred_language?: 'en' | 'bn';
}): Promise<User> {
  const newUser: User = {
    user_id: Date.now(),
    name: userData.name,
    email: userData.email.toLowerCase(),
    password: userData.password,
    role: userData.role || 'traveler',
    preferred_language: userData.preferred_language || 'en',
    created_at: new Date().toISOString()
  };

  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      const doc = await UserModel.create(newUser);
      return doc.toObject() as User;
    } catch {}
  }

  memUsers.push(newUser);
  return newUser;
}

export async function getAllUsers(): Promise<User[]> {
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      const docs = await UserModel.find().select('-password').lean();
      if (docs.length > 0) return docs as unknown as User[];
    } catch {}
  }
  return memUsers.map(({ password, ...rest }) => rest as User);
}

// =================== REVIEWS ===================
export async function getReviews(destinationId?: number): Promise<Review[]> {
  const { isConnected } = await connectToDatabase();
  let list = memReviews;

  if (isConnected) {
    try {
      const query = destinationId ? { destination_id: destinationId } : {};
      const docs = await ReviewModel.find(query).lean();
      if (docs.length > 0) list = docs as unknown as Review[];
    } catch {}
  }

  if (destinationId) {
    return list.filter(r => r.destination_id === Number(destinationId));
  }
  return list;
}

export async function createReview(reviewData: {
  user_id: number | string;
  user_name?: string;
  destination_id: number;
  destination_name?: string;
  rating: number;
  comment: string;
}): Promise<Review> {
  const newReview: Review = {
    review_id: Date.now(),
    user_id: reviewData.user_id,
    user_name: reviewData.user_name || 'Traveler',
    destination_id: Number(reviewData.destination_id),
    destination_name: reviewData.destination_name || '',
    rating: Number(reviewData.rating),
    comment: reviewData.comment,
    review_date: new Date().toISOString().split('T')[0],
    status: 'approved'
  };

  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      const doc = await ReviewModel.create(newReview);
      return doc.toObject() as Review;
    } catch {}
  }

  memReviews.unshift(newReview);
  const dest = memDestinations.find(d => d.destination_id === newReview.destination_id);
  if (dest) {
    const newCount = dest.rating_count + 1;
    dest.avg_rating = Number((((dest.avg_rating * dest.rating_count) + newReview.rating) / newCount).toFixed(1));
    dest.rating_count = newCount;
  }
  return newReview;
}

export async function updateReviewStatus(reviewId: number, status: 'pending' | 'approved' | 'rejected'): Promise<boolean> {
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      await ReviewModel.updateOne({ review_id: reviewId }, { $set: { status } });
    } catch {}
  }
  const found = memReviews.find(r => r.review_id === reviewId);
  if (found) found.status = status;
  return true;
}

// =================== FAVORITES ===================
export async function getFavorites(userId: number | string): Promise<Destination[]> {
  const { isConnected } = await connectToDatabase();
  let userFavs = memFavorites.filter(f => String(f.user_id) === String(userId));

  if (isConnected) {
    try {
      const docs = await FavoriteModel.find({ user_id: userId }).lean();
      if (docs.length > 0) userFavs = docs as unknown as Favorite[];
    } catch {}
  }

  const destIds = userFavs.map(f => f.destination_id);
  const allDestinations = await getDestinations();
  return allDestinations.filter(d => destIds.includes(d.destination_id));
}

export async function toggleFavorite(userId: number | string, destinationId: number): Promise<{ isFavorited: boolean }> {
  const numDestId = Number(destinationId);
  const existsIndex = memFavorites.findIndex(f => String(f.user_id) === String(userId) && f.destination_id === numDestId);

  const { isConnected } = await connectToDatabase();

  if (existsIndex >= 0) {
    memFavorites.splice(existsIndex, 1);
    if (isConnected) {
      try {
        await FavoriteModel.deleteOne({ user_id: userId, destination_id: numDestId });
      } catch {}
    }
    return { isFavorited: false };
  } else {
    const newFav: Favorite = {
      favorite_id: Date.now(),
      user_id: userId,
      destination_id: numDestId,
      created_at: new Date().toISOString()
    };
    memFavorites.push(newFav);
    if (isConnected) {
      try {
        await FavoriteModel.create(newFav);
      } catch {}
    }
    return { isFavorited: true };
  }
}

// =================== TRIPS ===================
export async function getTrips(userId?: number | string): Promise<Trip[]> {
  const { isConnected } = await connectToDatabase();
  let list = memTrips;

  if (isConnected) {
    try {
      const query = userId ? { user_id: userId } : {};
      const docs = await TripModel.find(query).lean();
      if (docs.length > 0) list = docs as unknown as Trip[];
    } catch {}
  }

  if (userId) {
    return list.filter(t => String(t.user_id) === String(userId));
  }
  return list;
}

export async function createTrip(tripData: Partial<Trip>): Promise<Trip> {
  const newTrip: Trip = {
    trip_id: Date.now(),
    user_id: tripData.user_id || 2,
    trip_name: tripData.trip_name || 'My Bangladesh Vacation',
    start_date: tripData.start_date || new Date().toISOString().split('T')[0],
    end_date: tripData.end_date || new Date().toISOString().split('T')[0],
    budget: Number(tripData.budget) || 10000,
    number_of_travelers: Number(tripData.number_of_travelers) || 1,
    destinations: tripData.destinations || [],
    packing_checklist: tripData.packing_checklist || [],
    estimated_expenses: tripData.estimated_expenses || {
      accommodation: 4000,
      transport: 3000,
      food: 2000,
      activities: 1000,
      total: 10000
    },
    created_at: new Date().toISOString()
  };

  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      const doc = await TripModel.create(newTrip);
      return doc.toObject() as Trip;
    } catch {}
  }

  memTrips.unshift(newTrip);
  return newTrip;
}

export async function updateTrip(tripId: number, updates: Partial<Trip>): Promise<Trip | null> {
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      const doc = await TripModel.findOneAndUpdate(
        { trip_id: tripId },
        { $set: updates },
        { new: true }
      ).lean();
      if (doc) return doc as unknown as Trip;
    } catch {}
  }

  const idx = memTrips.findIndex(t => t.trip_id === tripId);
  if (idx >= 0) {
    memTrips[idx] = { ...memTrips[idx], ...updates };
    return memTrips[idx];
  }
  return null;
}

export async function deleteTrip(tripId: number): Promise<boolean> {
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      await TripModel.deleteOne({ trip_id: tripId });
    } catch {}
  }
  memTrips = memTrips.filter(t => t.trip_id !== tripId);
  return true;
}

// =================== AI TRIPS ===================
export async function getAITrips(userId?: number | string): Promise<AITrip[]> {
  const { isConnected } = await connectToDatabase();
  let list = memAITrips;

  if (isConnected) {
    try {
      const query = userId ? { user_id: userId } : {};
      const docs = await AITripModel.find(query).sort({ created_at: -1 }).lean();
      if (docs.length > 0) list = docs as unknown as AITrip[];
    } catch {}
  }

  if (userId) {
    return list.filter(t => String(t.user_id) === String(userId));
  }
  return list;
}

export async function saveAITrip(data: Partial<AITrip>): Promise<AITrip> {
  const record: AITrip = {
    ai_trip_id: Date.now(),
    user_id: data.user_id || 2,
    budget: Number(data.budget) || 15000,
    travel_days: Number(data.travel_days) || 3,
    interests: data.interests || 'Nature and Culture',
    destination_preference: data.destination_preference || '',
    language: data.language || 'en',
    generated_itinerary: data.generated_itinerary || '',
    created_at: new Date().toISOString()
  };

  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      const doc = await AITripModel.create(record);
      return doc.toObject() as AITrip;
    } catch {}
  }

  memAITrips.unshift(record);
  return record;
}
