export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  avatar: string;
  bio?: string;
  wishlist?: string[];
}

export type ListingCategory =
  | 'Beachfront'
  | 'Cabins'
  | 'Modern'
  | 'Countryside'
  | 'Luxury'
  | 'City Lofts'
  | 'Heritage';

export interface Listing {
  _id: string;
  host: {
    _id: string;
    name: string;
    avatar: string;
    bio?: string;
    email?: string;
    createdAt?: string;
  };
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
  createdAt: string;
}

export interface Review {
  _id: string;
  author: {
    _id: string;
    name: string;
    avatar: string;
  };
  rating: number;
  comment: string;
  createdAt: string;
}

export interface SplitShare {
  shareToken: string;
  label: string;
  amount: number;
  status: 'PENDING' | 'PAID';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  paidAt?: string;
}

export interface Booking {
  _id: string;
  listing: Listing;
  guest: User;
  checkIn: string;
  checkOut: string;
  guestsCount: number;
  nights: number;
  nightlyRate: number;
  cleaningFee: number;
  serviceFee: number;
  totalAmount: number;
  status: 'PENDING_PAYMENT' | 'PENDING_SPLIT' | 'CONFIRMED' | 'CANCELLED';
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  isSplitBooking?: boolean;
  splitShares?: SplitShare[];
  expiresAt?: string;
  createdAt: string;
}

export interface ListingFormData {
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
}

export type OfferStatus = 'PENDING' | 'COUNTERED' | 'ACCEPTED' | 'DECLINED' | 'BOOKED';

export interface Offer {
  _id: string;
  listing: {
    _id: string;
    title: string;
    city: string;
    state?: string;
    images: string[];
    pricePerNight: number;
    cleaningFee?: number;
    host?: {
      _id: string;
      name: string;
      avatar: string;
      email?: string;
    };
  };
  guest: {
    _id: string;
    name: string;
    avatar: string;
    email?: string;
  };
  host: string | { _id: string; name: string };
  checkIn: string;
  checkOut: string;
  guestsCount: number;
  nights: number;
  listedNightlyRate: number;
  offeredNightlyRate: number;
  counterNightlyRate?: number;
  message?: string;
  status: OfferStatus;
  checkoutToken?: string;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type SortOption = 'recommended' | 'price_asc' | 'price_desc' | 'rating_desc';

export interface SearchFilters {
  category: string;
  location: string;
  guests: number;
  checkIn: string;
  checkOut: string;
  maxPrice: string;
  sort?: SortOption;
}
