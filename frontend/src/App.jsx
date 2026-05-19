import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import ProfilePage from './pages/ProfilePage'
import OAuthCallback from './pages/OAuthCallback'

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth()
  if (loading) return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#0f0f0f',
    }}>
      <div style={{
        width: '40px',
        height: '40px',
        border: '3px solid #2a2a2a',
        borderTop: '3px solid #39ff14',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
  return user ? children : <Navigate to="/" replace />
}

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth()
  if (loading) return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#0f0f0f',
    }}>
      <div style={{
        width: '40px',
        height: '40px',
        border: '3px solid #2a2a2a',
        borderTop: '3px solid #39ff14',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
  return !user ? children : <Navigate to="/dashboard" replace />
}

export default function App() {
  return (
    <>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <Routes>
        <Route path="/" element={
          <PublicRoute>
            <AuthPage />
          </PublicRoute>
        } />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        } />
        <Route path="/auth/callback" element={<OAuthCallback />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

// import { Routes, Route, Navigate } from 'react-router-dom'
// import { useAuth } from './context/AuthContext'
// import AuthPage from './pages/AuthPage'
// import Dashboard from './pages/Dashboard'
// import ProfilePage from './pages/ProfilePage'

// const ProtectedRoute = ({ children }) => {
//   const { user, loading } = useAuth()
//   if (loading) return (
//     <div style={{
//       minHeight: '100vh',
//       display: 'flex',
//       alignItems: 'center',
//       justifyContent: 'center',
//       background: '#0f0f0f',
//     }}>
//       <div style={{
//         width: '40px',
//         height: '40px',
//         border: '3px solid #2a2a2a',
//         borderTop: '3px solid #39ff14',
//         borderRadius: '50%',
//         animation: 'spin 1s linear infinite',
//       }} />
//     </div>
//   )
//   return user ? children : <Navigate to="/" replace />
// }

// const PublicRoute = ({ children }) => {
//   const { user, loading } = useAuth()
//   if (loading) return (
//     <div style={{
//       minHeight: '100vh',
//       display: 'flex',
//       alignItems: 'center',
//       justifyContent: 'center',
//       background: '#0f0f0f',
//     }}>
//       <div style={{
//         width: '40px',
//         height: '40px',
//         border: '3px solid #2a2a2a',
//         borderTop: '3px solid #39ff14',
//         borderRadius: '50%',
//         animation: 'spin 1s linear infinite',
//       }} />
//     </div>
//   )
//   return !user ? children : <Navigate to="/dashboard" replace />
// }

// export default function App() {
//   return (
//     <>
//       <style>{`
//         @keyframes spin {
//           to { transform: rotate(360deg); }
//         }
//       `}</style>
//       <Routes>
//         <Route path="/" element={
//           <PublicRoute>
//             <AuthPage />
//           </PublicRoute>
//         } />
//         <Route path="/dashboard" element={
//           <ProtectedRoute>
//             <Dashboard />
//           </ProtectedRoute>
//         } />
//         <Route path="/profile" element={
//           <ProtectedRoute>
//             <ProfilePage />
//           </ProtectedRoute>
//         } />
//         <Route path="*" element={<Navigate to="/" replace />} />
//       </Routes>
//     </>
//   )
// }