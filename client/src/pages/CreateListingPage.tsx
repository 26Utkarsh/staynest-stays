import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { Navbar } from '../components/Navbar';
import { ListingForm } from '../components/ListingForm';
import { ListingFormData } from '../types';

export function CreateListingPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleCreate(formData: ListingFormData) {
    setSubmitting(true);
    setError('');
    try {
      const res = await apiRequest<{ listing: { _id: string } }>('/api/listings', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      navigate(`/listings/${res.listing._id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to publish listing');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-neutral-50 dark:bg-black text-neutral-900 dark:text-[#EDEDED] pb-20 transition-colors">
      <Navbar />
      <div className="px-4 pt-10">
        <ListingForm
          mode="create"
          onSubmit={handleCreate}
          isSubmitting={submitting}
          error={error}
        />
      </div>
    </div>
  );
}
