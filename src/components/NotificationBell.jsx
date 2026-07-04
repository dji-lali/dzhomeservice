import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { useNotifications } from '../lib/NotificationContext'

export default function NotificationBell() {
  const { session, profile } = useAuth()
  const { count, resetCount } = useNotifications()
  const navigate = useNavigate()

  const handleClick = () => {
    // navigate to the relevant page
    const target = profile?.role === 'client' ? '/my-jobs' : '/my-applications'
    navigate(target)
    // reset the badge immediately
    resetCount()
  }

  if (!session) return null

  return (
    <button onClick={handleClick} className="relative inline-flex items-center">
      <span className="text-lg">🔔</span>
      {count > 0 && (
        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
          {count}
        </span>
      )}
    </button>
  )
}