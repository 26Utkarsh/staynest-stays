import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  UserCircle2,
  PlusCircle,
  LayoutDashboard,
  Briefcase,
  LogOut,
  Heart,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  onOpenSearch?: () => void;
  activeLocation?: string;
  activeGuests?: number;
}

export function Navbar({ onOpenSearch, activeLocation, activeGuests }: NavbarProps) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  async function handleLogout() {
    await logout();
    setMenuOpen(false);
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-black/95 backdrop-blur border-b border-neutral-200 dark:border-[#1F1F1F] pt-[env(safe-area-inset-top)] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-2 sm:gap-4">
        <Link to="/" className="shrink-0 flex items-center">
          <BrandLogo />
        </Link>

        {/* Compact Mobile/Tablet Search Pill (< md) */}
        {onOpenSearch && (
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex md:hidden flex-1 mx-2 items-center justify-between px-3.5 py-2.5 rounded-full border border-neutral-300 dark:border-[#262626] bg-neutral-50 dark:bg-[#141414] shadow-xs text-xs min-h-[44px] transition active:scale-[0.98]"
            aria-label="Search destinations"
          >
            <div className="flex items-center gap-2 truncate">
              <Search className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400 shrink-0" />
              <span className="font-semibold text-neutral-800 dark:text-[#EDEDED] truncate">
                {activeLocation || 'Anywhere'} · Any week
              </span>
            </div>
            {activeGuests && activeGuests > 1 && (
              <span className="text-[11px] font-semibold text-brand dark:text-[#006EFE] shrink-0 ml-1">
                {activeGuests} guests
              </span>
            )}
          </button>
        )}

        {/* Full Desktop Search Bar (md+) */}
        {onOpenSearch && (
          <button
            type="button"
            onClick={onOpenSearch}
            className="hidden md:flex items-center gap-3 pl-5 pr-2 py-2 rounded-full border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#0A0A0A] shadow-sm hover:shadow-md dark:hover:border-[#383838] transition text-sm min-h-[44px]"
          >
            <span className="font-medium text-neutral-900 dark:text-[#EDEDED]">
              {activeLocation || 'Anywhere'}
            </span>
            <span className="h-5 w-px bg-neutral-200 dark:bg-[#262626]" />
            <span className="font-medium text-neutral-700 dark:text-neutral-300">Any week</span>
            <span className="h-5 w-px bg-neutral-200 dark:bg-[#262626]" />
            <span className="text-neutral-500 dark:text-neutral-400">
              {activeGuests && activeGuests > 1 ? `${activeGuests} guests` : 'Add guests'}
            </span>
            <span className="w-8 h-8 rounded-full bg-brand dark:bg-[#006EFE] text-white flex items-center justify-center ml-1">
              <Search className="w-4 h-4" />
            </span>
          </button>
        )}

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to={user ? '/host/create' : '/auth'}
            className="hidden sm:inline-flex text-sm font-medium text-neutral-800 dark:text-[#EDEDED] hover:bg-neutral-100 dark:hover:bg-[#141414] px-4 py-2.5 rounded-full transition min-h-[44px] items-center"
          >
            List your space
          </Link>

          {/* Tactile Theme Switcher Button */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Night Mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Night Mode'}
            className="min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center border border-neutral-200 dark:border-[#262626] bg-white dark:bg-[#0A0A0A] text-neutral-700 dark:text-[#EDEDED] hover:bg-neutral-100 dark:hover:bg-[#141414] transition shadow-xs cursor-pointer active:scale-95"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400 transition-transform duration-300 hover:rotate-45" />
            ) : (
              <Moon className="w-4 h-4 text-neutral-600 transition-transform duration-300 hover:-rotate-12" />
            )}
          </button>

          {/* Account Menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center gap-2.5 pl-3 pr-2 py-1.5 rounded-full border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#0A0A0A] hover:shadow-md dark:hover:border-[#383838] transition min-h-[44px]"
              aria-label="Account menu"
            >
              <Menu className="w-4 h-4 text-neutral-700 dark:text-neutral-300" />
              {user ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <UserCircle2 className="w-8 h-8 text-neutral-500 dark:text-neutral-400" />
              )}
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-[#0A0A0A] rounded-2xl shadow-xl border border-neutral-200 dark:border-[#1F1F1F] py-2 text-sm z-50 text-neutral-800 dark:text-[#EDEDED]">
                {user ? (
                  <>
                    <div className="px-4 py-2.5 border-b border-neutral-100 dark:border-[#1F1F1F]">
                      <p className="font-semibold text-neutral-900 dark:text-[#EDEDED] truncate">{user.name}</p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/wishlists"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-neutral-50 dark:hover:bg-[#141414] font-medium min-h-[44px]"
                    >
                      <Heart className="w-4 h-4 text-neutral-500 dark:text-neutral-400" />
                      Wishlists
                    </Link>
                    <Link
                      to="/trips"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-neutral-50 dark:hover:bg-[#141414] font-medium min-h-[44px]"
                    >
                      <Briefcase className="w-4 h-4 text-neutral-500 dark:text-neutral-400" />
                      My Trips
                    </Link>
                    <Link
                      to="/host/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-neutral-50 dark:hover:bg-[#141414] font-medium min-h-[44px]"
                    >
                      <LayoutDashboard className="w-4 h-4 text-neutral-500 dark:text-neutral-400" />
                      Host Dashboard
                    </Link>
                    <Link
                      to="/host/create"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-neutral-50 dark:hover:bg-[#141414] font-medium min-h-[44px]"
                    >
                      <PlusCircle className="w-4 h-4 text-neutral-500 dark:text-neutral-400" />
                      List Your Space
                    </Link>
                    <div className="my-1 border-t border-neutral-100 dark:border-[#1F1F1F]" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-neutral-50 dark:hover:bg-[#141414] text-left text-red-600 dark:text-red-400 font-medium min-h-[44px]"
                    >
                      <LogOut className="w-4 h-4" />
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/auth"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2.5 hover:bg-neutral-50 dark:hover:bg-[#141414] font-semibold min-h-[44px] flex items-center"
                    >
                      Sign up
                    </Link>
                    <Link
                      to="/auth"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2.5 hover:bg-neutral-50 dark:hover:bg-[#141414] text-neutral-700 dark:text-neutral-300 min-h-[44px] flex items-center"
                    >
                      Log in
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
