import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface PhotoLightboxProps {
  images: string[];
  title: string;
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export function PhotoLightbox({
  images,
  title,
  activeIndex,
  onClose,
  onChangeIndex,
}: PhotoLightboxProps) {
  const isOpen = activeIndex !== null && images.length > 0;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        onChangeIndex(((activeIndex ?? 0) + 1) % images.length);
      } else if (e.key === 'ArrowLeft') {
        onChangeIndex(((activeIndex ?? 0) - 1 + images.length) % images.length);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, activeIndex, images.length, onClose, onChangeIndex]);

  if (!isOpen || activeIndex === null) return null;

  const currentSrc = images[activeIndex] || images[0];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 animate-modal-3d"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} photo gallery`}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between text-white">
        <div className="min-w-0 pr-4">
          <p className="text-sm font-semibold truncate">{title}</p>
          <p className="text-xs text-neutral-400">
            Photo {activeIndex + 1} of {images.length}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close photo gallery"
          className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Image Stage */}
      <div className="relative flex-1 flex items-center justify-center my-4 min-h-0">
        <button
          type="button"
          onClick={() => onChangeIndex((activeIndex - 1 + images.length) % images.length)}
          aria-label="Previous photo"
          className="absolute left-1 sm:left-4 z-10 w-11 h-11 rounded-full bg-black/60 hover:bg-black/85 border border-white/20 text-white flex items-center justify-center transition cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <img
          src={currentSrc}
          alt={`${title} photo ${activeIndex + 1}`}
          className="max-h-full max-w-full object-contain rounded-xl select-none shadow-2xl"
        />

        <button
          type="button"
          onClick={() => onChangeIndex((activeIndex + 1) % images.length)}
          aria-label="Next photo"
          className="absolute right-1 sm:right-4 z-10 w-11 h-11 rounded-full bg-black/60 hover:bg-black/85 border border-white/20 text-white flex items-center justify-center transition cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Bottom Thumbnail Strip */}
      <div className="flex items-center justify-center gap-2 overflow-x-auto no-scrollbar py-1">
        {images.map((src, idx) => (
          <button
            key={`${src}-${idx}`}
            type="button"
            onClick={() => onChangeIndex(idx)}
            aria-label={`View photo ${idx + 1}`}
            className={`w-16 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition cursor-pointer ${
              idx === activeIndex
                ? 'border-white opacity-100 scale-105'
                : 'border-transparent opacity-50 hover:opacity-85'
            }`}
          >
            <img src={src} alt="" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
