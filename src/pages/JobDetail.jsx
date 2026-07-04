import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../lib/AuthContext'
import StarRating from '../components/StarRating'

export default function JobDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { session, profile } = useAuth()

  const [job, setJob] = useState(null)
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [applyMessage, setApplyMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [myApplication, setMyApplication] = useState(null) // worker's own application
  const [reviewGiven, setReviewGiven] = useState(false)
  const [existingReviews, setExistingReviews] = useState([])
  const [applyError, setApplyError] = useState('')

  // For review form
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewComment, setReviewComment] = useState('')

  useEffect(() => {
    fetchJob()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  useEffect(() => {
    if (job && session) {
      if (job.client_id === session.user.id) {
        // I am the client → fetch all applications
        fetchApplications()
      } else if (profile?.role === 'worker') {
        // I am a worker → check if I already applied
        checkMyApplication()
      }
      // Always fetch existing reviews once job is loaded
      fetchReviews()
    }
  }, [job, session])

  const fetchJob = async () => {
    const { data, error } = await supabase
      .from('jobs')
      .select('*, client:profiles!client_id(full_name, avatar_url)')
      .eq('id', id)
      .single()

    if (!error) setJob(data)
    setLoading(false)
  }

  const fetchApplications = async () => {
    console.log('Fetching applications for job', id)
    try {
      const { data, error } = await supabase
        .from('applications')
        .select('*, worker:profiles!worker_id(full_name, avatar_url)')
        .eq('job_id', id)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching applications:', error.message)
        return
      }

      console.log('Applications fetched:', data)   // debug
      setApplications(data)
    } catch (err) {
      console.error('Unexpected error:', err)
    }
  }

  const checkMyApplication = async () => {
    const { data } = await supabase
      .from('applications')
      .select('*')
      .eq('job_id', id)
      .eq('worker_id', session.user.id)
      .maybeSingle()

    if (data) setMyApplication(data)
  }

  const fetchReviews = async () => {
    const { data } = await supabase
      .from('reviews')
      .select('*, reviewer:profiles!reviewer_id(full_name)')
      .eq('job_id', id)
      .order('created_at', { ascending: false })

    if (data) {
      setExistingReviews(data)
      // If current user has already submitted a review for this job, disable form
      const userReview = data.find((r) => r.reviewer_id === session?.user?.id)
      if (userReview) setReviewGiven(true)
    }
  }

  const handleApply = async () => {
    if (!session) {
      navigate('/login')
      return
    }
    setApplyError('')
    setSubmitting(true)

    const { error } = await supabase
      .from('applications')
      .insert({
        job_id: job.id,
        worker_id: session.user.id,
        message: applyMessage,
      })

    if (error) {
      setApplyError(error.message)
      setSubmitting(false)
    } else {
      // Success – simulate a local application so UI updates instantly
      setMyApplication({
        id: 'local',            // placeholder, enough for display
        job_id: job.id,
        worker_id: session.user.id,
        message: applyMessage,
        status: 'pending',
      })
      setApplyMessage('')
      setSubmitting(false)
    }
  }

  const handleAccept = async (application) => {
    // Update application status → accepted, job status → in_progress
    const { error } = await supabase
      .from('applications')
      .update({ status: 'accepted' })
      .eq('id', application.id)

    if (error) return alert(error.message)

    const { error: jobError } = await supabase
      .from('jobs')
      .update({ status: 'in_progress' })
      .eq('id', job.id)

    if (jobError) return alert(jobError.message)

    // Refresh job and applications
    fetchJob()
    fetchApplications()
  }

  const handleReject = async (application) => {
    const { error } = await supabase
      .from('applications')
      .update({ status: 'rejected' })
      .eq('id', application.id)

    if (error) return alert(error.message)
    fetchApplications()
  }

  const handleComplete = async () => {
    const { error } = await supabase
      .from('jobs')
      .update({ status: 'completed' })
      .eq('id', job.id)

    if (error) return alert(error.message)
    fetchJob() // will trigger review form visibility
  }

  const handleSubmitReview = async (e) => {
    e.preventDefault()
    if (!reviewRating) return

    // Determine who to review (the other party)
    let revieweeId
    if (job.client_id === session.user.id) {
      // Client reviewing worker → find the accepted application
      const acceptedApp = applications.find((app) => app.status === 'accepted')
      if (!acceptedApp) return alert('No accepted worker found.')
      revieweeId = acceptedApp.worker_id
    } else {
      // Worker reviewing client
      revieweeId = job.client_id
    }

    const { error } = await supabase
      .from('reviews')
      .insert({
        job_id: job.id,
        reviewer_id: session.user.id,
        reviewee_id: revieweeId,
        rating: reviewRating,
        comment: reviewComment,
      })

    if (error) return alert(error.message)

    setShowReviewForm(false)
    setReviewGiven(true)
    fetchReviews() // reload reviews
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="text-center py-20 text-gray-500">Job not found</div>
    )
  }

  const isOwner = session?.user?.id === job.client_id
  const isWorker = profile?.role === 'worker'
  const canApply = !isOwner && isWorker && job.status === 'open' && !myApplication
  const hasApplied = myApplication && myApplication.status === 'pending'
  const acceptedWorker = applications.find((app) => app.status === 'accepted')
  const jobCompleted = job.status === 'completed'

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="text-primary-500 hover:underline text-sm mb-4">
        ← Back
      </button>

      {/* ── Job Details Card ── */}
      <div className="bg-white rounded-2xl shadow-card p-6 border border-gray-100">
        <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
        {isOwner && job.status === 'open' && (
            <Link
              to={`/jobs/${job.id}/edit`}
              className="text-primary-500 hover:underline text-sm ml-2"
            >
              Edit
            </Link>
          )}
        </div>
        <div className="flex items-center gap-2 mt-2 text-gray-500 text-sm">
          <span>Posted by{' '}
          <Link to={`/user/${job.client_id}`} className="text-primary-500 hover:underline">
            {job.client?.full_name || 'Client'}
          </Link>
        </span>
          <span>•</span>
          <span>{new Date(job.created_at).toLocaleDateString()}</span>
        </div>
        {job.budget && <p className="mt-3 text-primary-500 font-semibold">{job.budget}</p>}
        <p className="mt-4 text-gray-700 whitespace-pre-wrap">{job.description}</p>
        {job.location && <p className="mt-3 text-sm text-gray-500">📍 {job.location}</p>}

        {/* Status badge */}
        <span className={`inline-block mt-4 text-xs font-medium px-3 py-1 rounded-full ${
          job.status === 'open' ? 'bg-green-100 text-green-700' :
          job.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
          'bg-gray-100 text-gray-700'
        }`}>
          {job.status === 'open' ? 'Open' : job.status === 'in_progress' ? 'In Progress' : 'Completed'}
        </span>

        {/* ── Apply Section (Worker only) ── */}
        {canApply && (
          <form
            onSubmit={(e) => {
              e.preventDefault();        // stop any native submission
              e.stopPropagation();      // extra safety
              handleApply();            // our async logic
            }}
            className="mt-6 border-t pt-4 space-y-3"
            action="#"                 // explicitly prevents navigation
            method="post"
            noValidate
          >
            <textarea
              rows={3}
              value={applyMessage}
              onChange={(e) => setApplyMessage(e.target.value)}
              placeholder="Introduce yourself..."
              className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              required
            />
            {applyError && (
              <div className="text-red-500 text-sm">{applyError}</div>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2 rounded-xl font-medium transition disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Apply Now'}
            </button>
          </form>
        )}

        {hasApplied && (
          <div className="mt-6 border-t pt-4 text-sm text-primary-600 font-medium">
            Application sent – waiting for response
          </div>
        )}

        {/* ── Client: Applicants List ── */}
        {isOwner && job.status === 'open' && applications.length > 0 && (
          <div className="mt-6 border-t pt-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Applicants ({applications.length})</h3>
            <div className="space-y-3">
              {applications.map((app) => (
                <div key={app.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-3">
                   <div className="flex items-center gap-3">
                      <Link to={`/worker/${app.worker_id}`}>
                        <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-bold">
                          {app.worker?.full_name?.[0]?.toUpperCase() || '?'}
                        </div>
                      </Link>
                      <div>
                        <Link to={`/worker/${app.worker_id}`} className="text-sm font-medium text-primary-500 hover:underline">
                          {app.worker?.full_name || 'Worker'}
                        </Link>
                        <p className="text-xs text-gray-500">{app.message}</p>
                      </div>
                    </div>
                  </div>
                  {app.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAccept(app)}
                        className="bg-primary-500 hover:bg-primary-600 text-white text-xs px-3 py-1.5 rounded-lg transition"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleReject(app)}
                        className="bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs px-3 py-1.5 rounded-lg transition"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                  {app.status === 'accepted' && (
                    <span className="text-xs font-medium text-green-600">Accepted</span>
                  )}
                  {app.status === 'rejected' && (
                    <span className="text-xs font-medium text-red-400">Rejected</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Client: Mark as Completed ── */}
        {isOwner && job.status === 'in_progress' && (
          <div className="mt-6 border-t pt-4">
            <button
              onClick={handleComplete}
              className="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2 rounded-xl font-medium transition"
            >
              Mark as Completed
            </button>
          </div>
        )}



        {/* ── Reviews Section ── */}
        {jobCompleted && (
          <div className="mt-6 border-t pt-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Reviews</h3>
            {existingReviews.length > 0 ? (
              <div className="space-y-3">
                {existingReviews.map((rev) => (
                  <div key={rev.id} className="p-3 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{rev.reviewer?.full_name || 'User'}</span>
                      <StarRating rating={rev.rating} interactive={false} />
                    </div>
                    {rev.comment && <p className="text-sm text-gray-600 mt-1">{rev.comment}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No reviews yet.</p>
            )}

            {/* Show review form if user hasn't reviewed yet */}
            {!reviewGiven && session && (
              <div className="mt-4">
                {!showReviewForm ? (
                  <button
                    onClick={() => setShowReviewForm(true)}
                    className="text-primary-500 hover:underline text-sm font-medium"
                  >
                    Leave a review
                  </button>
                ) : (
                  <form onSubmit={handleSubmitReview} className="space-y-3 mt-3">
                    <label className="block text-sm font-medium text-gray-700">Your rating</label>
                    <StarRating rating={reviewRating} setRating={setReviewRating} />
                    <textarea
                      rows={3}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share your experience..."
                      className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!reviewRating}
                      className="bg-primary-500 hover:bg-primary-600 text-white px-5 py-2 rounded-xl text-sm font-medium transition disabled:opacity-50"
                    >
                      Submit Review
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}