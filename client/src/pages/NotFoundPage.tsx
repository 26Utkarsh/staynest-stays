import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';
import { Navbar } from '../components/Navbar';

export function NotFoundPage() {
  return (
    <div className="min-h-[100dvh] bg-white dark:bg-black text-neutral-900 dark:text-[#EDEDED] transition-colors flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="max-w-md w-full text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-brand/10 dark:bg-[#006EFE]/20 text-brand dark:text-[#006EFE] flex items-center justify-center">
            <Compass className="w-8 h-8" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand dark:text-[#006EFE]">
              404 · Page Not Found
            </p>
            <h1 className="text-2xl font-bold mt-2 text-neutral-900 dark:text-[#EDEDED]">
              This route seems off the map
            </h1>
            <p className="text-sm text-neutral-500 dark:text-[#9CA3AF] mt-2">
              The stay or page you are looking for may have moved or no longer exists.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-brand dark:bg-[#006EFE] hover:bg-brand-dark dark:hover:bg-[#0057CC] text-white text-sm font-semibold transition shadow-sm min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Explore Stays
          </Link>
        </div>
      </main>
    </div>
  );
}
