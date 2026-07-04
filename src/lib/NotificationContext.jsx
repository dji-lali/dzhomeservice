import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabaseClient'

const NotificationContext = createContext()

export function NotificationProvider({ children }) {
  const [count, setCount] = useState(0)
  const [role, setRole] = useState(null)

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setRole(null)
        setCount(0)
        return
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      const userRole = profile?.role || null
      setRole(userRole)

      if (userRole === 'client') {
        const { data: jobs } = await supabase
          .from('jobs')
          .select('id')
          .eq('client_id', user.id)

        if (jobs?.length) {
          const jobIds = jobs.map((j) => j.id)
          const { count: pendingCount } = await supabase
            .from('applications')
            .select('*', { count: 'exact', head: true })
            .in('job_id', jobIds)
            .eq('status', 'pending')
          setCount(pendingCount || 0)
        } else {
          setCount(0)
        }
      } else if (userRole === 'worker') {
        const { count: acceptedCount } = await supabase
          .from('applications')
          .select('*', { count: 'exact', head: true })
          .eq('worker_id', user.id)
          .eq('status', 'accepted')
        setCount(acceptedCount || 0)
      } else {
        setCount(0)
      }
    }

    getUser()
  }, [])

  const resetCount = () => setCount(0)

  return (
    <NotificationContext.Provider value={{ count, resetCount }}>
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  return useContext(NotificationContext)
}