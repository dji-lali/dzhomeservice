import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../lib/AuthContext'

// Icons as simple SVGs
const CategoryIcon = ({ children }) => (
  <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-500 flex items-center justify-center text-2xl">
    {children}
  </div>
)

const categories = [
  { icon: '🔧', label: 'Plumbing' },
  { icon: '⚡', label: 'Electrical' },
  { icon: '🧹', label: 'Cleaning' },
  { icon: '🌿', label: 'Gardening' },
  { icon: '🎨', label: 'Painting' },
  { icon: '📦', label: 'Moving' },
]

export default function Home() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const { session } = useAuth()

  useEffect(() => {
    fetchJobs()
  }, [])

  const fetchJobs = async () => {
    const { data, error } = await supabase
      .from('jobs')
      .select(`
        *,
        client:profiles!client_id(full_name, avatar_url)
      `)
      .eq('status', 'open')
      .order('created_at', { ascending: false })
      .limit(5) // only show recent 5 on homepage

    if (!error) setJobs(data)
    setLoading(false)
  }

  return (
    <div className="bg-surface">
      {/* ───── Hero Section ───── */}
      <section className="bg-gradient-to-br from-primary-500 to-primary-700 text-white">
        <div className="max-w-4xl mx-auto px-4 py-16 md:py-24 text-center">
          <h1 className="text-4xl md:text-5xl font-bold leading-tight">
            The simplest way to get home services done
          </h1>
          <p className="mt-4 text-lg text-primary-100 max-w-2xl mx-auto">
            Post a job in seconds. Skilled workers apply. Choose the best.
          </p>
          {session ? (
            <Link
              to="/post-job"
              className="mt-8 inline-block bg-white text-primary-700 font-semibold px-8 py-3 rounded-xl shadow-lg hover:bg-gray-100 transition"
            >
              Post a job
            </Link>
          ) : (
            <Link
              to="/signup"
              className="mt-8 inline-block bg-white text-primary-700 font-semibold px-8 py-3 rounded-xl shadow-lg hover:bg-gray-100 transition"
            >
              Get started – it’s free
            </Link>
          )}
        </div>
      </section>

      {/* ───── Categories Section ───── */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
          What service do you need?
        </h2>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <button
              key={cat.label}
              className="flex flex-col items-center gap-2 p-4 bg-white rounded-2xl shadow-card border border-gray-100 hover:shadow-card-hover transition group"
              onClick={() => {
                // later we can filter jobs by category
                alert(`Category "${cat.label}" clicked – filtering coming soon.`)
              }}
            >
              <CategoryIcon>{cat.icon}</CategoryIcon>
              <span className="text-sm font-medium text-gray-700 group-hover:text-primary-600">
                {cat.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ───── How It Works ───── */}
      <section className="max-w-4xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">
          How it works
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              step: '1',
              title: 'Post your job',
              desc: 'Describe what you need – it only takes a minute.',
            },
            {
              step: '2',
              title: 'Workers apply',
              desc: 'Qualified workers send their applications.',
            },
            {
              step: '3',
              title: 'Hire & review',
              desc: 'Choose the right person, pay, and leave a review.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white rounded-2xl p-6 shadow-card border border-gray-100 text-center"
            >
              <div className="w-10 h-10 mx-auto rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-lg">
                {item.step}
              </div>
              <h3 className="mt-4 font-semibold text-gray-800">{item.title}</h3>
              <p className="mt-2 text-sm text-gray-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ───── Recent Jobs (visible to all) ───── */}
      <section className="max-w-3xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
          Recent job offers
        </h2>
        {loading ? (
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No jobs posted yet.</p>
            {!session && (
              <p className="mt-1">
                <Link to="/signup" className="text-primary-500 hover:underline">
                  Sign up
                </Link>{' '}
                to post the first one.
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map((job) => (
              <Link
                key={job.id}
                to={`/jobs/${job.id}`}
                className="block bg-white rounded-2xl shadow-card border border-gray-100 p-5 transition hover:shadow-card-hover"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">{job.title}</h3>
                    <p className="text-gray-500 text-sm mt-1 line-clamp-2">
                      {job.description}
                    </p>
                    {job.budget && (
                      <span className="inline-block mt-2 bg-primary-50 text-primary-700 text-xs font-medium px-2.5 py-0.5 rounded-full">
                        {job.budget}
                      </span>
                    )}
                  </div>
                  <div className="text-right text-xs text-gray-400 shrink-0 ml-2">
                    {new Date(job.created_at).toLocaleDateString()}
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">
                  <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium">
                    {job.client?.full_name?.[0]?.toUpperCase() || '?'}
                  </div>
                  <Link to={`/user/${job.client_id}`} className="text-primary-500 hover:underline">
                    {job.client?.full_name || 'Client'}
                  </Link>
                </div>
              </Link>
            ))}
            <div className="text-center mt-4">
              <Link
                to="/jobs" // we'll create a full jobs page later, or keep using home for now
                className="text-primary-500 hover:underline text-sm font-medium"
              >
                View all jobs →
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* ───── Footer CTA ───── */}
      {!session && (
        <section className="bg-gray-50 py-12 text-center">
          <h2 className="text-xl font-semibold text-gray-900">Ready to get started?</h2>
          <p className="text-gray-500 mt-1">Join thousands of happy homeowners.</p>
          <Link
            to="/signup"
            className="mt-4 inline-block bg-primary-500 hover:bg-primary-600 text-white font-medium px-8 py-3 rounded-xl transition"
          >
            Create free account
          </Link>
        </section>
      )}
    </div>
  )
}