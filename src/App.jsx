import { useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import SurahList from './pages/SurahList';
import Reader from './pages/Reader';
import DailyAyah from './pages/DailyAyah';
import Bookmarks from './pages/Bookmarks';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import About from './pages/About';
import StaticPage from './pages/StaticPage';
import CreateVideo from './pages/CreateVideo';

import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

function AuthCallback() {
  const nav = useNavigate();
  useEffect(() => { nav('/profile', { replace: true }); }, [nav]);
  return (
    <div className="container-x py-16">
      <p className="text-sm text-muted">Completing sign in…</p>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout><Home /></Layout>} />
      <Route path="/quran" element={<Layout><SurahList /></Layout>} />
      <Route path="/quran/:surahNumber" element={<Layout><Reader /></Layout>} />
      <Route path="/daily" element={<Layout><DailyAyah /></Layout>} />
      <Route path="/bookmarks" element={<Layout><Bookmarks /></Layout>} />
      <Route path="/settings" element={<Layout><Settings /></Layout>} />
      <Route path="/about" element={<Layout><About /></Layout>} />
      <Route path="/create-video" element={<Layout><CreateVideo /></Layout>} />

      <Route path="/privacy" element={<Layout><StaticPage title="Privacy Policy" /></Layout>} />
      <Route path="/terms" element={<Layout><StaticPage title="Terms of Use" /></Layout>} />
      <Route path="/contact" element={<Layout><StaticPage title="Contact" /></Layout>} />

      <Route path="/signin" element={<Layout><SignIn /></Layout>} />
      <Route path="/signup" element={<Layout><SignUp /></Layout>} />
      <Route path="/forgot-password" element={<Layout><ForgotPassword /></Layout>} />
      <Route path="/reset-password" element={<Layout><ResetPassword /></Layout>} />
      <Route path="/auth/callback" element={<Layout><AuthCallback /></Layout>} />

      <Route path="/profile" element={
        <ProtectedRoute>
          <Layout><Profile /></Layout>
        </ProtectedRoute>
      } />
    </Routes>
  );
}
