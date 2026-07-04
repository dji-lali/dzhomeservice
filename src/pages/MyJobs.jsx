import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../lib/AuthContext'
import { useNotifications } from '../lib/NotificationContext'

export default function MyJobs() {
  const { session } = useAuth()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
const { resetCount } = useNotifications()

useEffect(() => {
  resetCount()
}, [])
  useEffect(() => {
    fetchMyJobs()
  }, [])

  const fetchMyJobs = async () => {
    const { data } = await supabase
      .from('jobs')
      .select('*')
      .eq('client_id', session.user.id)
      .order('created_at', { ascending: false })

    if (data) setJobs(data)
    setLoading(false)
  }

  if (loading) return <div className="p-8 text-center">Loading...</div>

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Jobs</h1>
      {jobs.length === 0 ? (
        <p className="text-gray-500">You haven’t posted any jobs yet.</p>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <Link
              key={job.id}
              to={`/jobs/${job.id}`}
              className="block bg-white rounded-2xl shadow-card p-5 border border-gray-100"
            >
              <h2 className="font-semibold text-gray-800">{job.title}</h2>
              <p className="text-sm text-gray-500 mt-1">
                Status: {job.status.replace('_', ' ')}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}