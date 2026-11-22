import mongoose, { Document, Schema } from 'mongoose';

export const LISTING_CATEGORIES = [
  'Beachfront',
  'Cabins',
  'Modern',
  'Countryside',
  'Luxury',
  'City Lofts',
  'Heritage',
] as const;

export type ListingCategory = (typeof LISTING_CATEGORIES)[number];

export interface IListing extends Document {
  _id: mongoose.Types.ObjectId;
  host: mongoose.Types.ObjectId;
  title: string;
  description: string;
  category: ListingCategory;
  city: string;
  state: string;
  country: string;
  pricePerNight: number;
  minOfferPrice?: number;
  cleaningFee: number;
  maxGuests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  amenities: string[];
  images: string[];
  rating: number;
  reviewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const listingSchema = new Schema<IListing>(
  {
    host: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, enum: LISTING_CATEGORIES, required: true, index: true },
    city: { type: String, required: true, trim: true, index: true },
    state: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    pricePerNight: { type: Number, required: true, min: 500 },
    minOfferPrice: { type: Number, min: 500 },
    cleaningFee: { type: Number, default: 800, min: 0 },
    maxGuests: { type: Number, required: true, min: 1 },
    bedrooms: { type: Number, required: true, min: 1 },
    beds: { type: Number, required: true, min: 1 },
    bathrooms: { type: Number, required: true, min: 1 },
    amenities: [{ type: String }],
    images: {
      type: [String],
      validate: [(val: string[]) => val.length >= 1, 'At least one image is required'],
    },
    rating: { type: Number, default: 4.9 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

listingSchema.index({ city: 'text', state: 'text', country: 'text', title: 'text' });

export const Listing = mongoose.model<IListing>('Listing', listingSchema);
