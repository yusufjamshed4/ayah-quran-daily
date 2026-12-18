import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Icon } from './ui';
import AudioPlayer from './AudioPlayer';

const nav = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/quran', label: 'Quran', icon: 'book' },
  { to: '/daily', label: 'Daily Ayah', icon: 'calendar' },
  { to: '/bookmarks', label: 'Bookmarks', icon: 'bookmark' },
  { to: '/about', label: 'About', icon: 'user' },
];

export default function Layout({ children }) {
  const { user, profile, signOut } = useAuth();
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col pb-24 md:pb-20">
      <header className="sticky top-0 z-40 bg-bg/90 backdrop-blur border-b border-border">
        <div className="container-x h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-charcoal text-white grid place-items-center text-xs font-semibold tracking-widest">AY</span>
            <span className="font-semibold tracking-[0.2em] text-sm">AYAH</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {nav.map(n => (
              <NavLink key={n.to} to={n.to}
                className={({ isActive }) => `px-4 py-2 text-sm rounded-full transition ${isActive ? 'bg-charcoal text-white' : 'text-darkgrey hover:bg-border/50'}`}>
                {n.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <>
                <Link to="/profile" className="hidden sm:flex items-center gap-2 text-sm">
                  <span className="w-8 h-8 rounded-full bg-warm grid place-items-center text-charcoal font-medium">
                    {(profile?.full_name || user.email || 'U')[0].toUpperCase()}
                  </span>
                  <span className="max-w-[100px] truncate">{profile?.full_name || 'Profile'}</span>
                </Link>
                <button onClick={signOut} className="text-xs text-muted hover:text-charcoal">Sign out</button>
              </>
            ) : (
              <Link to="/signin" className="text-sm font-medium border border-border rounded-full px-4 py-1.5 hover:border-charcoal transition">Sign in</Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border mt-16">
        <div className="container-x py-10 grid gap-8 sm:grid-cols-3 text-sm">
          <div>
            <p className="font-semibold tracking-[0.2em]">AYAH</p>
            <p className="text-muted mt-2">Quran Daily — Read. Listen. Reflect.</p>
            <p className="text-muted mt-4 text-xs">Created by Yusuf Jamshed</p>
          </div>
          <div className="flex flex-col gap-2">
            <Link to="/" className="text-darkgrey hover:text-charcoal">Home</Link>
            <Link to="/quran" className="text-darkgrey hover:text-charcoal">Quran</Link>
            <Link to="/daily" className="text-darkgrey hover:text-charcoal">Daily Ayah</Link>
            <Link to="/about" className="text-darkgrey hover:text-charcoal">About</Link>
          </div>
          <div className="flex flex-col gap-2">
            <Link to="/privacy" className="text-darkgrey hover:text-charcoal">Privacy Policy</Link>
            <Link to="/terms" className="text-darkgrey hover:text-charcoal">Terms of Use</Link>
            <Link to="/contact" className="text-darkgrey hover:text-charcoal">Contact</Link>
            <Link to="/create-video" className="text-darkgrey hover:text-charcoal">Create Quran Video</Link>
          </div>
        </div>
      </footer>

      <AudioPlayer />

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-surface border-t border-border safe-bottom">
        <div className="grid grid-cols-5">
          {nav.filter(n => n.to !== '/about').map(n => (
            <NavLink key={n.to} to={n.to}
              className={({ isActive }) => `flex flex-col items-center gap-1 py-2.5 text-[10px] ${isActive ? 'text-charcoal' : 'text-muted'}`}>
              <Icon name={n.icon} className="w-5 h-5" />
              {n.label === 'Daily Ayah' ? 'Daily' : n.label}
            </NavLink>
          ))}
          <NavLink to="/profile" className={({ isActive }) => `flex flex-col items-center gap-1 py-2.5 text-[10px] ${isActive ? 'text-charcoal' : 'text-muted'}`}>
            <Icon name="user" className="w-5 h-5" /> Profile
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
