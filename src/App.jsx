import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './lib/AuthContext'
import { NotificationProvider } from './lib/NotificationContext'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import Home from './pages/Home'
import JobDetail from './pages/JobDetail'
import PostJob from './pages/PostJob'
import Profile from './pages/Profile'
import EditJob from './pages/EditJob'
import MyJobs from './pages/MyJobs'
import MyApplications from './pages/MyApplications'
import EditProfile from './pages/EditProfile'
import WorkerProfile from './pages/WorkerProfile'
import UserProfile from './pages/UserProfile'
function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  )
}

function AppContent() {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  return (
    <NotificationProvider>
      <div className="min-h-screen bg-surface">
        <Navbar />
        <main className="pb-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={!session ? <Login /> : <Navigate to="/" />} />
            <Route path="/signup" element={!session ? <SignUp /> : <Navigate to="/" />} />
            <Route path="/jobs/:id" element={<JobDetail />} />
            <Route path="/post-job" element={session ? <PostJob /> : <Navigate to="/login" />} />
            <Route path="/profile" element={session ? <Profile /> : <Navigate to="/login" />} />
            <Route path="/jobs/:id/edit" element={session ? <EditJob /> : <Navigate to="/login" />} />
            <Route path="/my-jobs" element={session ? <MyJobs /> : <Navigate to="/login" />} />
            <Route path="/my-applications" element={session ? <MyApplications /> : <Navigate to="/login" />} />
            <Route path="/edit-profile" element={session ? <EditProfile /> : <Navigate to="/login" />} />
            <Route path="/worker/:id" element={<WorkerProfile />} />
            <Route path="/user/:id" element={<UserProfile />} />
          </Routes>
        </main>
      </div>
    </NotificationProvider>
  )
}

export default App