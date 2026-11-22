import mongoose, { Document, Schema } from 'mongoose';

export type OfferStatus = 'PENDING' | 'COUNTERED' | 'ACCEPTED' | 'DECLINED' | 'BOOKED';

export interface IOffer extends Document {
  _id: mongoose.Types.ObjectId;
  listing: mongoose.Types.ObjectId;
  guest: mongoose.Types.ObjectId;
  host: mongoose.Types.ObjectId;
  checkIn: Date;
  checkOut: Date;
  guestsCount: number;
  nights: number;
  listedNightlyRate: number;
  offeredNightlyRate: number;
  counterNightlyRate?: number;
  message?: string;
  status: OfferStatus;
  checkoutToken?: string;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const offerSchema = new Schema<IOffer>(
  {
    listing: { type: Schema.Types.ObjectId, ref: 'Listing', required: true, index: true },
    guest: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    host: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    guestsCount: { type: Number, required: true, min: 1 },
    nights: { type: Number, required: true, min: 1 },
    listedNightlyRate: { type: Number, required: true },
    offeredNightlyRate: { type: Number, required: true },
    counterNightlyRate: { type: Number },
    message: { type: String, trim: true, maxlength: 500 },
    status: {
      type: String,
      enum: ['PENDING', 'COUNTERED', 'ACCEPTED', 'DECLINED', 'BOOKED'],
      default: 'PENDING',
      index: true,
    },
    checkoutToken: { type: String, index: true },
    expiresAt: { type: Date },
  },
  { timestamps: true }
);

offerSchema.index({ guest: 1, createdAt: -1 });
offerSchema.index({ host: 1, createdAt: -1 });

export const Offer = mongoose.model<IOffer>('Offer', offerSchema);
