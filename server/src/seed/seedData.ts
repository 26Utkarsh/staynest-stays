import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Listing, ListingCategory } from '../models/Listing.js';
import { Booking } from '../models/Booking.js';
import { Review } from '../models/Review.js';
import { computeBookingQuote, normalizeUtcDate } from '../utils/dateOverlap.js';

interface SeedProperty {
  title: string;
  description: string;
  category: ListingCategory;
  city: string;
  state: string;
  country: string;
  pricePerNight: number;
  cleaningFee: number;
  maxGuests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  amenities: string[];
  images: string[];
  rating: number;
}

const PROPERTIES: SeedProperty[] = [
  {
    title: 'Cliffside Infinity Villa Overlooking Vagator',
    description:
      'Wake up to uninterrupted Arabian Sea horizons from a private basalt infinity pool. Designed with breathable laterite stone, teak louvers, and an open-air sunset deck just minutes from Vagator coves.',
    category: 'Beachfront',
    city: 'Vagator',
    state: 'Goa',
    country: 'India',
    pricePerNight: 14500,
    cleaningFee: 1800,
    maxGuests: 6,
    bedrooms: 3,
    beds: 3,
    bathrooms: 3,
    amenities: ['Infinity Pool', 'Ocean View', 'High-Speed Wi-Fi', 'Chef Kitchen', 'Air Conditioning', 'Private Parking'],
    images: [
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=80',
    ],
    rating: 4.96,
  },
  {
    title: 'Cedar & Glass A-Frame in Old Manali Pines',
    description:
      'Tucked high above the Manalsu river amid ancient deodar cedars, this warm timber A-frame features a wood-burning hearth, heated floors, and a cantilevered balcony facing snow-dusted peaks.',
    category: 'Cabins',
    city: 'Manali',
    state: 'Himachal Pradesh',
    country: 'India',
    pricePerNight: 7200,
    cleaningFee: 900,
    maxGuests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 2,
    amenities: ['Mountain View', 'Indoor Fireplace', 'High-Speed Wi-Fi', 'Heated Floors', 'Coffee Bar', 'Dedicated Workspace'],
    images: [
      'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1542718610-a1d656d1884c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=900&q=80',
    ],
    rating: 4.93,
  },
  {
    title: 'Minimalist Concrete & Courtyard Residence',
    description:
      'An architect-owned sanctuary in Indiranagar centered around a lush rain-harvesting courtyard and frangipani trees. Floor-to-ceiling sliding glass dissolves the boundary between living room and garden.',
    category: 'Modern',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    pricePerNight: 8400,
    cleaningFee: 1000,
    maxGuests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 2.5,
    amenities: ['Private Courtyard', 'Gigabit Wi-Fi', 'Espresso Machine', 'Air Conditioning', 'EV Charger', 'Washer & Dryer'],
    images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80',
    ],
    rating: 4.91,
  },
  {
    title: 'Restored 18th-Century Lakefront Haveli Suite',
    description:
      'Hand-carved sandstone jharokhas frame Lake Pichola from this restored heritage residence. Enjoy morning chai on your private terrace watching boats glide toward Jag Mandir.',
    category: 'Heritage',
    city: 'Udaipur',
    state: 'Rajasthan',
    country: 'India',
    pricePerNight: 11800,
    cleaningFee: 1200,
    maxGuests: 3,
    bedrooms: 1,
    beds: 2,
    bathrooms: 1,
    amenities: ['Lake View', 'Rooftop Terrace', 'Breakfast Included', 'Air Conditioning', 'High-Speed Wi-Fi', 'Heritage Architecture'],
    images: [
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=900&q=80',
    ],
    rating: 4.98,
  },
  {
    title: 'Misty Cardamom Estate Bungalow in Munnar',
    description:
      'Set inside a working 40-acre organic spice and tea plantation at 5,200 feet. Includes guided morning estate walks, farm-to-table Kerala dinners on request, and panoramic valley mist.',
    category: 'Countryside',
    city: 'Munnar',
    state: 'Kerala',
    country: 'India',
    pricePerNight: 6800,
    cleaningFee: 750,
    maxGuests: 5,
    bedrooms: 2,
    beds: 3,
    bathrooms: 2,
    amenities: ['Valley View', 'Estate Trails', 'Outdoor Firepit', 'High-Speed Wi-Fi', 'Chef Available', 'Free Parking'],
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=900&q=80',
    ],
    rating: 4.89,
  },
  {
    title: 'Skyline Penthouse Loft in Bandra West',
    description:
      'Double-height industrial windows look out across the Arabian Sea and Bandra-Worli Sea Link. Styled with mid-century teak furniture, curated art books, and a private wraparound deck.',
    category: 'City Lofts',
    city: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    pricePerNight: 13200,
    cleaningFee: 1500,
    maxGuests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 2,
    amenities: ['Sea View', 'Private Terrace', 'Gigabit Wi-Fi', 'Air Conditioning', 'Elevator', 'Smart TV'],
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
    ],
    rating: 4.94,
  },
  {
    title: 'Glass Pavilion Estate with Heated Lap Pool',
    description:
      'Tucked in the rolling hills of Alibaug just 20 minutes from the Mandwa jetty. Four en-suite pavilions surround a 60-foot lap pool, outdoor pizza oven, and manicured mango orchard.',
    category: 'Luxury',
    city: 'Alibaug',
    state: 'Maharashtra',
    country: 'India',
    pricePerNight: 24500,
    cleaningFee: 2500,
    maxGuests: 8,
    bedrooms: 4,
    beds: 4,
    bathrooms: 4.5,
    amenities: ['Private Lap Pool', 'Full Staff', 'Outdoor Kitchen', 'Air Conditioning', 'High-Speed Wi-Fi', 'Gated Estate'],
    images: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600573472550-8090b5e0745e?auto=format&fit=crop&w=900&q=80',
    ],
    rating: 4.99,
  },
  {
    title: 'Whitewashed Beach Shack & Palm Grove Studio',
    description:
      'Step directly onto quiet powdery sand at Agonda Beach. Crafted with lime-plastered walls, breezy linen canopies, and an outdoor rain shower shaded by coconut palms.',
    category: 'Beachfront',
    city: 'Agonda',
    state: 'Goa',
    country: 'India',
    pricePerNight: 5900,
    cleaningFee: 600,
    maxGuests: 2,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    amenities: ['Beach Access', 'Outdoor Shower', 'High-Speed Wi-Fi', 'Air Conditioning', 'Hammock Deck', 'Surfboard Rack'],
    images: [
      'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=80',
    ],
    rating: 4.88,
  },
  {
    title: 'Himalayan Stone Cottage in Landour',
    description:
      'Perched along the quiet Lal Tibba ridge in Mussoorie, this 1920s stone cottage offers a sunlit conservatory, vintage library, and sweeping views of the Garhwal snowline.',
    category: 'Cabins',
    city: 'Mussoorie',
    state: 'Uttarakhand',
    country: 'India',
    pricePerNight: 8900,
    cleaningFee: 950,
    maxGuests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 2,
    amenities: ['Mountain Panorama', 'Sunroom', 'Fireplace', 'High-Speed Wi-Fi', 'Garden Patio', 'Library'],
    images: [
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1501183638710-841dd1904471?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=900&q=80',
    ],
    rating: 4.95,
  },
  {
    title: 'Hauz Khas Village Designer Duplex Loft',
    description:
      'Overlooking medieval domes and the deer park canopy in South Delhi, this sunlit duplex blends exposed brick, brass accents, and an acoustic studio corner for remote creatives.',
    category: 'City Lofts',
    city: 'New Delhi',
    state: 'Delhi',
    country: 'India',
    pricePerNight: 7600,
    cleaningFee: 850,
    maxGuests: 3,
    bedrooms: 1,
    beds: 2,
    bathrooms: 1.5,
    amenities: ['Park View', 'Gigabit Wi-Fi', 'Dedicated Workspace', 'Air Conditioning', 'Balcony', 'Kitchenette'],
    images: [
      'https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=900&q=80',
    ],
    rating: 4.87,
  },
];

export async function seedDatabase(): Promise<void> {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    return;
  }

  const passwordHash = await bcrypt.hash('password123', 10);

  const [hostUser, guestUser] = await User.create([
    {
      name: 'Aarav Mehta',
      email: 'host@demo.com',
      passwordHash,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
      bio: 'Architect & Superhost curating design-forward homes across India.',
    },
    {
      name: 'Meera Nair',
      email: 'guest@demo.com',
      passwordHash,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=250&q=80',
      bio: 'Product designer who loves slow travel, coastal sunrises, and great coffee.',
    },
  ]);

  const createdListings = await Listing.create(
    PROPERTIES.map((prop) => ({
      ...prop,
      host: hostUser._id,
      reviewCount: 2,
    }))
  );

  // Add realistic reviews to each seeded listing
  const reviewSamples = [
    'Spotless space, thoughtful lighting, and the exact serene vibe shown in the photos. Check-in was effortless.',
    'One of our favorite stays this year. Incredible views in the morning and super reliable Wi-Fi for remote work.',
  ];

  for (const listing of createdListings) {
    await Review.create([
      {
        listing: listing._id,
        author: guestUser._id,
        rating: 5,
        comment: reviewSamples[0],
      },
      {
        listing: listing._id,
        author: hostUser._id,
        rating: 5,
        comment: reviewSamples[1],
      },
    ]);
  }

  // Create one sample confirmed upcoming trip for guest@demo.com on the 3rd listing
  const sampleListing = createdListings[2];
  const checkIn = normalizeUtcDate(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000));
  const checkOut = normalizeUtcDate(new Date(Date.now() + 17 * 24 * 60 * 60 * 1000));
  const quote = computeBookingQuote(sampleListing.pricePerNight, sampleListing.cleaningFee, 3);

  await Booking.create({
    listing: sampleListing._id,
    guest: guestUser._id,
    checkIn,
    checkOut,
    guestsCount: 2,
    nights: quote.nights,
    nightlyRate: quote.nightlyRate,
    cleaningFee: quote.cleaningFee,
    serviceFee: quote.serviceFee,
    totalAmount: quote.totalAmount,
    status: 'CONFIRMED',
    razorpayOrderId: 'order_mock_seeded_001',
    razorpayPaymentId: 'pay_mock_seeded_001',
  });

  console.log('Seeded demo accounts, 10 properties, reviews, and sample booking');
}
