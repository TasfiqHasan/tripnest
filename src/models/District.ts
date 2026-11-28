import mongoose, { Schema, Document } from 'mongoose';

export interface IDistrict extends Document {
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

const DistrictSchema = new Schema<IDistrict>({
  district_id: { type: Number, required: true, unique: true },
  district_name: { type: String, required: true },
  district_name_bn: { type: String, default: '' },
  division: { type: String, required: true },
  division_bn: { type: String, default: '' },
  description: { type: String, required: true },
  description_bn: { type: String, default: '' },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  image: { type: String, default: '' }
});

export default mongoose.models.District || mongoose.model<IDistrict>('District', DistrictSchema);
