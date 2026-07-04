import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import NotificationBell from './NotificationBell'

export default function Navbar() {
  const { session, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    setMenuOpen(false)
    navigate('/')
  }

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* Logo */}
        <Link to="/" className="text-xl font-bold text-primary-500 shrink-0">
          HomeServices
        </Link>

        {/* Desktop menu (visible from 'md' breakpoint upwards) */}
        <div className="hidden md:flex items-center gap-4">
          {session ? (
            <>
              <NotificationBell />
              {profile?.role === 'client' && (
                <Link
                  to="/post-job"
                  className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition"
                >
                  + Post Job
                </Link>
              )}
              <Link
                to="/profile"
                className="text-gray-600 hover:text-gray-900 text-sm font-medium"
              >
                {profile?.full_name || 'Profile'}
              </Link>
              <button
                onClick={handleSignOut}
                className="text-gray-600 hover:text-gray-900 text-sm font-medium"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-600 hover:text-gray-900 text-sm font-medium">
                Log in
              </Link>
              <Link
                to="/signup"
                className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        {/* Mobile: Bell + Hamburger icon */}
        <div className="flex items-center gap-2 md:hidden">
          {session && <NotificationBell />}
          
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition"
            aria-label="Menu"
          >
            {/* Simple hamburger icon */}
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-b border-gray-100 px-4 pb-4 space-y-3">
          {session ? (
            <>
              {profile?.role === 'client' && (
                <Link
                  to="/post-job"
                  onClick={() => setMenuOpen(false)}
                  className="block w-full text-center bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition"
                >
                  + Post Job
                </Link>
              )}
              <Link
                to="/profile"
                onClick={() => setMenuOpen(false)}
                className="block text-gray-700 hover:text-gray-900 text-sm font-medium py-1"
              >
                👤 {profile?.full_name || 'My Profile'}
              </Link>
              <Link
                to="/my-applications"
                onClick={() => setMenuOpen(false)}
                className="block text-gray-700 hover:text-gray-900 text-sm font-medium py-1"
              >
                📋 My Applications
              </Link>
              {profile?.role === 'client' && (
                <Link
                  to="/my-jobs"
                  onClick={() => setMenuOpen(false)}
                  className="block text-gray-700 hover:text-gray-900 text-sm font-medium py-1"
                >
                  📌 My Jobs
                </Link>
              )}
              <hr className="border-gray-100" />
              <button
                onClick={handleSignOut}
                className="block w-full text-left text-gray-600 hover:text-gray-900 text-sm font-medium py-1"
              >
                🚪 Log out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="block text-center text-gray-700 hover:text-gray-900 text-sm font-medium py-2"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                onClick={() => setMenuOpen(false)}
                className="block w-full text-center bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  )
}