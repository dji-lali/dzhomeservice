import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../lib/AuthContext'
import { useNotifications } from '../lib/NotificationContext'



export default function MyApplications() {
  const { session } = useAuth()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  // inside component:
const { resetCount } = useNotifications()

useEffect(() => {
  resetCount()
}, [])

  useEffect(() => {
    fetchApplications()
  }, [])

  const fetchApplications = async () => {
    const { data, error } = await supabase
      .from('applications')
      .select('*, job:jobs(title, status, client_id, client:profiles!client_id(full_name))')
      .eq('worker_id', session.user.id)
      .order('created_at', { ascending: false })

    if (!error && data) setApplications(data)
    setLoading(false)
  }

  if (loading) return <div className="p-8 text-center">Loading...</div>

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Applications</h1>

      {applications.length === 0 ? (
        <p className="text-gray-500">You haven’t applied to any jobs yet.</p>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <Link
              key={app.id}
              to={`/jobs/${app.job_id}`}
              className="block bg-white rounded-2xl shadow-card p-5 border border-gray-100"
            >
              <h2 className="text-lg font-semibold text-gray-800">{app.job?.title || 'Job'}</h2>
              <p className="text-sm text-gray-500 mt-1">
                Client: {app.job?.client?.full_name || 'Unknown'} · Status:
                <span
                  className={`ml-1 font-medium ${
                    app.status === 'accepted'
                      ? 'text-green-600'
                      : app.status === 'rejected'
                      ? 'text-red-500'
                      : 'text-yellow-600'
                  }`}
                >
                  {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                </span>
              </p>
              {app.message && (
                <p className="text-sm text-gray-600 mt-2 italic">“{app.message}”</p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}