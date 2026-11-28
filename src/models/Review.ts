import mongoose, { Schema, Document } from 'mongoose';

export interface IReview extends Document {
  review_id: number;
  user_id: number | string;
  user_name?: string;
  destination_id: number;
  destination_name?: string;
  rating: number;
  comment: string;
  review_date: string;
  status: 'pending' | 'approved' | 'rejected';
}

const ReviewSchema = new Schema<IReview>({
  review_id: { type: Number, required: true, unique: true },
  user_id: { type: Schema.Types.Mixed, required: true, ref: 'User' },
  user_name: { type: String, default: 'Traveler' },
  destination_id: { type: Number, required: true, ref: 'Destination' },
  destination_name: { type: String, default: '' },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  review_date: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'approved' }
});

export default mongoose.models.Review || mongoose.model<IReview>('Review', ReviewSchema);
