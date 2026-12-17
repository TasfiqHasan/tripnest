import mongoose, { Schema, Document } from 'mongoose';

export interface IDestination extends Document {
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
  estimated_cost_per_day: number;
  best_season?: string;
  best_season_bn?: string;
  how_to_get_there?: any[];
  local_food?: string[];
  local_food_bn?: string[];
  emergency_contact?: string;
}

const DestinationSchema = new Schema<IDestination>({
  destination_id: { type: Number, required: true, unique: true },
  district_id: { type: Number, required: true, ref: 'District' },
  district_name: { type: String },
  destination_name: { type: String, required: true },
  destination_name_bn: { type: String, default: '' },
  category: {
    type: String,
    enum: ['Natural', 'Historical', 'Beach', 'Hills', 'Cultural', 'Adventure', 'Religious'],
    required: true
  },
  description: { type: String, required: true },
  description_bn: { type: String, default: '' },
  location: { type: String, required: true },
  image: { type: String, default: '' },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  avg_rating: { type: Number, default: 0 },
  rating_count: { type: Number, default: 0 },
  estimated_cost_per_day: { type: Number, default: 2500 },
  best_season: { type: String, default: '' },
  best_season_bn: { type: String, default: '' },
  how_to_get_there: { type: [Schema.Types.Mixed], default: [] },
  local_food: { type: [String], default: [] },
  local_food_bn: { type: [String], default: [] },
  emergency_contact: { type: String, default: '' }
});

export default mongoose.models.Destination || mongoose.model<IDestination>('Destination', DestinationSchema);
