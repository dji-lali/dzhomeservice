import { Link } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'

export default function Profile() {
  const { profile, session } = useAuth()

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow-card p-6 border border-gray-100 text-center">
        <div className="w-20 h-20 mx-auto rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-2xl font-bold">
          {profile?.full_name?.[0]?.toUpperCase() || session?.user?.email?.[0]?.toUpperCase()}
        </div>
        <h2 className="mt-4 text-xl font-semibold text-gray-900">
          {profile?.full_name || 'User'}
        </h2>
        <p className="text-gray-500 text-sm">{session?.user?.email}</p>
        <span className="inline-block mt-2 bg-gray-100 text-gray-700 text-xs px-2.5 py-0.5 rounded-full">
          {profile?.role === 'worker' ? 'Worker' : 'Client'}
        </span>

        {profile?.role === 'worker' && (
          <div className="mt-4 text-sm text-gray-700 space-y-1">
            {profile.skills && <p><strong>Skills:</strong> {profile.skills}</p>}
            {profile.region && <p><strong>Region:</strong> {profile.region}</p>}
            {profile.bio && <p className="mt-2 italic">{profile.bio}</p>}
            {profile.phone && <p><strong>Phone:</strong> {profile.phone}</p>}
          </div>
        )}

        <Link
          to="/edit-profile"
          className="mt-4 inline-block bg-primary-500 hover:bg-primary-600 text-white px-5 py-2 rounded-xl text-sm font-medium transition"
        >
          Edit Profile
        </Link>
      </div>
    </div>
  )
}