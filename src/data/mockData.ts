import { User, Review, Trip, Favorite, AITrip } from '../types';
import { BANGLADESH_DISTRICTS } from './bangladeshDistricts';
import { INITIAL_DESTINATIONS } from './destinationsData';

export const INITIAL_USERS: User[] = [
  {
    _id: "user_admin_001",
    user_id: 1,
    name: "Admin User",
    email: "admin@tripnest.com",
    // hashed "admin123" or plain for demo fallback
    password: "$2a$10$w8TqLz9x6bEcm0R2Yx2d7eCg3dGvh69gQ0v18H2Z27Nvh9bVp0j52", // hash of "admin123"
    role: "admin",
    preferred_language: "en",
    created_at: "2026-01-10T00:00:00Z"
  },
  {
    _id: "user_traveler_002",
    user_id: 2,
    name: "Rahim Chowdhury",
    email: "traveler@tripnest.com",
    password: "$2a$10$w8TqLz9x6bEcm0R2Yx2d7eCg3dGvh69gQ0v18H2Z27Nvh9bVp0j52", // hash of "admin123" / "traveler123"
    role: "traveler",
    preferred_language: "en",
    created_at: "2026-02-15T00:00:00Z"
  }
];

export const INITIAL_REVIEWS: Review[] = [
  {
    _id: "rev_001",
    review_id: 1,
    user_id: 2,
    user_name: "Rahim Chowdhury",
    destination_id: 102,
    destination_name: "Sajek Valley - Kingdom of Clouds",
    rating: 5,
    comment: "Standing on the helipad early in the morning and watching clouds flow beneath your feet is magical! The army escort from Dighinala was smooth.",
    review_date: "2026-03-01",
    status: "approved"
  },
  {
    _id: "rev_002",
    review_id: 2,
    user_id: 2,
    user_name: "Tanzina Karim",
    destination_id: 101,
    destination_name: "Cox's Bazar Sea Beach & Marine Drive",
    rating: 5,
    comment: "The drive along Marine Drive from Kolatoli to Inani with hills on one side and the vast Bay of Bengal on the other was unforgettable.",
    review_date: "2026-03-12",
    status: "approved"
  },
  {
    _id: "rev_003",
    review_id: 3,
    user_id: 1,
    user_name: "Admin User",
    destination_id: 107,
    destination_name: "Tanguar Haor & Shimul Bagan",
    rating: 5,
    comment: "Renting a houseboat in Tanguar Haor under a full moon was an extraordinary experience. Crystal clear Jadukata river was breathtaking.",
    review_date: "2026-03-20",
    status: "approved"
  },
  {
    _id: "rev_004",
    review_id: 4,
    user_id: 2,
    user_name: "Farhan Ahmed",
    destination_id: 104,
    destination_name: "Sundarbans Mangrove Forest",
    rating: 4,
    comment: "Saw wild spotted deer, crocodiles basking in Kotka canal, and mudskippers. Incredible silence and pure nature.",
    review_date: "2026-04-05",
    status: "approved"
  }
];

export const INITIAL_FAVORITES: Favorite[] = [
  {
    _id: "fav_001",
    favorite_id: 1,
    user_id: 2,
    destination_id: 102,
    created_at: "2026-03-05T10:00:00Z"
  },
  {
    _id: "fav_002",
    favorite_id: 2,
    user_id: 2,
    destination_id: 107,
    created_at: "2026-03-10T14:30:00Z"
  }
];

export const INITIAL_TRIPS: Trip[] = [
  {
    _id: "trip_001",
    trip_id: 1,
    user_id: 2,
    trip_name: "Monsoon Haor & Cloud Valley Expedition",
    start_date: "2026-07-10",
    end_date: "2026-07-15",
    budget: 25000,
    number_of_travelers: 2,
    destinations: [
      {
        trip_destination_id: 1,
        trip_id: 1,
        destination_id: 102, // Sajek
        visit_order: 1,
        notes: "Stay at cloud-view resort in Ruilui Para"
      },
      {
        trip_destination_id: 2,
        trip_id: 1,
        destination_id: 107, // Tanguar Haor
        visit_order: 2,
        notes: "Premium houseboat 2 nights"
      }
    ],
    estimated_expenses: {
      accommodation: 11000,
      transport: 6500,
      food: 5000,
      activities: 2500,
      total: 25000
    },
    created_at: "2026-03-01T12:00:00Z"
  }
];
