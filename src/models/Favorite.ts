import mongoose, { Schema, Document } from 'mongoose';

export interface IFavorite extends Document {
  favorite_id: number;
  user_id: number | string;
  destination_id: number;
  created_at: Date;
}

const FavoriteSchema = new Schema<IFavorite>({
  favorite_id: { type: Number, required: true, unique: true },
  user_id: { type: Schema.Types.Mixed, required: true, ref: 'User' },
  destination_id: { type: Number, required: true, ref: 'Destination' },
  created_at: { type: Date, default: Date.now }
});

export default mongoose.models.Favorite || mongoose.model<IFavorite>('Favorite', FavoriteSchema);
