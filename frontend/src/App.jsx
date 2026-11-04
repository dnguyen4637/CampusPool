import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './auth.jsx'
import { Layout } from './components/Layout.jsx'
import { ApartmentDetail } from './pages/ApartmentDetail.jsx'
import { Apartments } from './pages/Apartments.jsx'
import { GroupDetail } from './pages/GroupDetail.jsx'
import { JoinConfirmation } from './pages/JoinConfirmation.jsx'
import { JoinGroup } from './pages/JoinGroup.jsx'
import { Login } from './pages/Login.jsx'
import { NotFound } from './pages/NotFound.jsx'
import { Profile } from './pages/Profile.jsx'
import { SignUp } from './pages/SignUp.jsx'

function RequireLogin() {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  return <Layout />
}

function LoggedOutOnly() {
  const { user } = useAuth()
  const location = useLocation()
  if (user) return <Navigate to={location.state?.from ?? '/profile'} replace />
  return <Outlet />
}

export function App() {
  return (
    <Routes>
      <Route element={<LoggedOutOnly />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
      </Route>
      <Route element={<RequireLogin />}>
        <Route path="/" element={<Navigate to="/profile" replace />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/apartments" element={<Apartments />} />
        <Route path="/apartments/:apartmentId" element={<ApartmentDetail />} />
        <Route path="/groups/:groupId" element={<GroupDetail />} />
        <Route path="/groups/:groupId/join" element={<JoinGroup />} />
        <Route path="/groups/:groupId/confirmation" element={<JoinConfirmation />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
