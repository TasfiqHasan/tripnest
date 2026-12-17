import mongoose, { Schema, Document } from 'mongoose';

export interface ITripDestination {
  trip_destination_id: number;
  destination_id: number;
  visit_order: number;
  notes?: string;
}

export interface ITrip extends Document {
  trip_id: number;
  user_id: number | string;
  trip_name: string;
  start_date: string;
  end_date: string;
  budget: number;
  number_of_travelers: number;
  destinations: ITripDestination[];
  packing_checklist?: Array<{ id: string; item: string; checked: boolean }>;
  estimated_expenses?: {
    accommodation: number;
    transport: number;
    food: number;
    activities: number;
    total: number;
  };
  created_at: Date;
}

const TripDestinationSubSchema = new Schema({
  trip_destination_id: { type: Number, required: true },
  destination_id: { type: Number, required: true, ref: 'Destination' },
  visit_order: { type: Number, required: true },
  notes: { type: String, default: '' }
}, { _id: false });

const PackingItemSubSchema = new Schema({
  id: { type: String, required: true },
  item: { type: String, required: true },
  checked: { type: Boolean, default: false }
}, { _id: false });

const TripSchema = new Schema<ITrip>({
  trip_id: { type: Number, required: true, unique: true },
  user_id: { type: Schema.Types.Mixed, required: true, ref: 'User' },
  trip_name: { type: String, required: true },
  start_date: { type: String, required: true },
  end_date: { type: String, required: true },
  budget: { type: Number, required: true, default: 0 },
  number_of_travelers: { type: Number, required: true, default: 1 },
  destinations: [TripDestinationSubSchema],
  packing_checklist: { type: [PackingItemSubSchema], default: [] },
  estimated_expenses: {
    accommodation: { type: Number, default: 0 },
    transport: { type: Number, default: 0 },
    food: { type: Number, default: 0 },
    activities: { type: Number, default: 0 },
    total: { type: Number, default: 0 }
  },
  created_at: { type: Date, default: Date.now }
});

export default mongoose.models.Trip || mongoose.model<ITrip>('Trip', TripSchema);
