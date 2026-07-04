import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import StarRating from '../components/StarRating'

export default function UserProfile() {
  const { id } = useParams()
  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState({ completedJobs: 0, postedJobs: 0 })
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUser()
  }, [id])

  const fetchUser = async () => {
    // Fetch profile
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single()

    if (profileData) setProfile(profileData)

    // Fetch stats based on role
    if (profileData?.role === 'worker') {
      // Completed jobs count
      const { data: acceptedApps } = await supabase
        .from('applications')
        .select('job_id, job:jobs(status)')
        .eq('worker_id', id)
        .eq('status', 'accepted')

      const completed = acceptedApps?.filter(app => app.job?.status === 'completed').length || 0
      setStats(prev => ({ ...prev, completedJobs: completed }))
    } else if (profileData?.role === 'client') {
      // Jobs posted count
      const { count } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .eq('client_id', id)

      setStats(prev => ({ ...prev, postedJobs: count || 0 }))
    }

    // Reviews received by this user
    const { data: reviewsData } = await supabase
      .from('reviews')
      .select('*, reviewer:profiles!reviewer_id(full_name)')
      .eq('reviewee_id', id)
      .order('created_at', { ascending: false })

    if (reviewsData) setReviews(reviewsData)
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  if (!profile) {
    return <div className="text-center py-20 text-gray-500">User not found.</div>
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link to=".." className="text-primary-500 hover:underline text-sm mb-4 inline-block">← Back</Link>

      <div className="bg-white rounded-2xl shadow-card p-6 border border-gray-100 text-center">
        <div className="w-20 h-20 mx-auto rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-2xl font-bold">
          {profile.full_name?.[0]?.toUpperCase() || '?'}
        </div>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">
          {profile.full_name || 'User'}
        </h1>
        <span className="inline-block mt-1 bg-gray-100 text-gray-700 text-xs px-2.5 py-0.5 rounded-full capitalize">
          {profile.role}
        </span>

        {profile.region && <p className="mt-2 text-gray-500">📍 {profile.region}</p>}
        {profile.skills && (
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {profile.skills.split(',').map(skill => (
              <span key={skill.trim()} className="bg-primary-50 text-primary-700 text-xs px-2.5 py-0.5 rounded-full">
                {skill.trim()}
              </span>
            ))}
          </div>
        )}
        {profile.bio && <p className="mt-4 text-gray-700">{profile.bio}</p>}

        <div className="mt-4 flex justify-center gap-6 text-sm text-gray-600">
          {profile.role === 'worker' && (
            <p>✅ {stats.completedJobs} completed jobs</p>
          )}
          {profile.role === 'client' && (
            <p>📌 {stats.postedJobs} jobs posted</p>
          )}
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Reviews</h2>
        {reviews.length === 0 ? (
          <p className="text-gray-500 text-sm">No reviews yet.</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <div key={rev.id} className="bg-white rounded-2xl shadow-card p-4 border border-gray-100">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{rev.reviewer?.full_name || 'User'}</span>
                  <StarRating rating={rev.rating} interactive={false} />
                </div>
                {rev.comment && <p className="text-gray-600 text-sm mt-1">{rev.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}