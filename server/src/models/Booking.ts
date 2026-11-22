import mongoose, { Document, Schema } from 'mongoose';

export type BookingStatus = 'PENDING_PAYMENT' | 'PENDING_SPLIT' | 'CONFIRMED' | 'CANCELLED';

export interface ISplitShare {
  shareToken: string;
  label: string;
  amount: number;
  status: 'PENDING' | 'PAID';
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  paidAt?: Date;
}

export interface IBooking extends Document {
  _id: mongoose.Types.ObjectId;
  listing: mongoose.Types.ObjectId;
  guest: mongoose.Types.ObjectId;
  checkIn: Date;
  checkOut: Date;
  guestsCount: number;
  nights: number;
  nightlyRate: number;
  cleaningFee: number;
  serviceFee: number;
  totalAmount: number;
  status: BookingStatus;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  isSplitBooking: boolean;
  splitShares: ISplitShare[];
  offerToken?: string;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const splitShareSchema = new Schema<ISplitShare>(
  {
    shareToken: { type: String, required: true },
    label: { type: String, required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['PENDING', 'PAID'], default: 'PENDING' },
    razorpayOrderId: { type: String, required: true },
    razorpayPaymentId: { type: String },
    paidAt: { type: Date },
  },
  { _id: false }
);

const bookingSchema = new Schema<IBooking>(
  {
    listing: { type: Schema.Types.ObjectId, ref: 'Listing', required: true, index: true },
    guest: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    guestsCount: { type: Number, required: true, min: 1 },
    nights: { type: Number, required: true, min: 1 },
    nightlyRate: { type: Number, required: true },
    cleaningFee: { type: Number, required: true },
    serviceFee: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['PENDING_PAYMENT', 'PENDING_SPLIT', 'CONFIRMED', 'CANCELLED'],
      default: 'PENDING_PAYMENT',
      index: true,
    },
    razorpayOrderId: { type: String, required: true, unique: true },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    isSplitBooking: { type: Boolean, default: false },
    splitShares: [splitShareSchema],
    offerToken: { type: String },
    expiresAt: { type: Date },
  },
  { timestamps: true }
);

bookingSchema.index({ listing: 1, status: 1, checkIn: 1, checkOut: 1 });
bookingSchema.index({ 'splitShares.shareToken': 1 });

export const Booking = mongoose.model<IBooking>('Booking', bookingSchema);
