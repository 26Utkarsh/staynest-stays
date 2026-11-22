import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Listing, ListingFormData } from '../types';
import { apiRequest } from '../api/client';
import { Navbar } from '../components/Navbar';
import { ListingForm } from '../components/ListingForm';
import { useAuth } from '../context/AuthContext';

export function EditListingPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    apiRequest<{ listing: Listing }>(`/api/listings/${id}`)
      .then((res) => {
        const item = res.listing;
        const currentUserId = user?.id || user?._id;
        if (currentUserId && item.host._id && item.host._id !== currentUserId) {
          navigate('/host/dashboard');
          return;
        }
        setListing(item);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load listing');
      })
      .finally(() => setLoading(false));
  }, [id, user, navigate]);

  async function handleUpdate(formData: ListingFormData) {
    if (!id) return;
    setSubmitting(true);
    setError('');
    try {
      await apiRequest(`/api/listings/${id}`, {
        method: 'PUT',
        body: JSON.stringify(formData),
      });
      navigate('/host/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update listing');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-neutral-50 dark:bg-black text-neutral-900 dark:text-[#EDEDED] pb-20 transition-colors">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 pt-8">
        <Link
          to="/host/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 dark:text-[#9CA3AF] hover:text-neutral-900 dark:hover:text-[#EDEDED] transition mb-6 min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Host Dashboard
        </Link>

        {loading ? (
          <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] p-12 text-center">
            <div className="animate-spin w-6 h-6 border-2 border-brand dark:border-[#006EFE] border-t-transparent rounded-full mx-auto mb-2" />
            <p className="text-xs text-neutral-500 dark:text-[#9CA3AF] font-medium">Loading property details...</p>
          </div>
        ) : listing ? (
          <ListingForm
            mode="edit"
            initialData={{
              title: listing.title,
              description: listing.description,
              category: listing.category,
              city: listing.city,
              state: listing.state,
              country: listing.country,
              maxGuests: listing.maxGuests,
              bedrooms: listing.bedrooms,
              beds: listing.beds,
              bathrooms: listing.bathrooms,
              pricePerNight: listing.pricePerNight,
              minOfferPrice: listing.minOfferPrice,
              cleaningFee: listing.cleaningFee,
              amenities: listing.amenities,
              images: listing.images,
            }}
            onSubmit={handleUpdate}
            isSubmitting={submitting}
            error={error}
          />
        ) : (
          <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] p-8 text-center">
            <p className="text-sm text-neutral-600 dark:text-[#9CA3AF]">Property not found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
