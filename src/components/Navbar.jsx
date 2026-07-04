import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import NotificationBell from './NotificationBell'

export default function Navbar() {
  const { session, profile, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-primary-500">
          HomeServices
        </Link>

        <div className="flex items-center gap-3">
          {session ? (
            <>
              {profile?.role === 'client' && (
                <Link
                  to="/post-job"
                  className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition"
                >
                  + Post Job
                </Link>
              )}
              {session && (
              <div className="flex items-center gap-4">
                <NotificationBell />
              </div>
            )}
              <button
                onClick={handleSignOut}
                className="text-gray-600 hover:text-gray-900 text-sm font-medium"
              >
                Log out
              </button>
              <Link to="/profile" className="text-gray-600 hover:text-gray-900 text-sm font-medium">
                {profile?.full_name || 'Profile'}
              </Link>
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
      </div>
    </nav>
  )
}