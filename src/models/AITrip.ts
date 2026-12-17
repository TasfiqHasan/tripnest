import mongoose, { Schema, Document } from 'mongoose';

export interface IAITrip extends Document {
  ai_trip_id: number;
  user_id: number | string;
  budget: number;
  travel_days: number;
  interests: string;
  destination_preference?: string;
  language?: 'en' | 'bn';
  generated_itinerary: any;
  created_at: Date;
}

const AITripSchema = new Schema<IAITrip>({
  ai_trip_id: { type: Number, required: true, unique: true },
  user_id: { type: Schema.Types.Mixed, required: true, ref: 'User' },
  budget: { type: Number, required: true },
  travel_days: { type: Number, required: true },
  interests: { type: String, required: true },
  destination_preference: { type: String, default: '' },
  language: { type: String, enum: ['en', 'bn'], default: 'en' },
  generated_itinerary: { type: Schema.Types.Mixed, required: true },
  created_at: { type: Date, default: Date.now }
});

export default mongoose.models.AITrip || mongoose.model<IAITrip>('AITrip', AITripSchema);
