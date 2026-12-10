import { Spin } from 'antd'
import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useGetMeQuery } from '../api/authApi'
import { canSee } from '../menu'
import { selectToken, selectUser } from '../store/authSlice'

// No token -> login. With a token but no user yet (page reload), load /me first.
export function ProtectedRoute() {
  const token = useSelector(selectToken)
  const user = useSelector(selectUser)
  const location = useLocation()
  useGetMeQuery(undefined, { skip: !token })

  if (!token) return <Navigate to="/login" state={{ from: location }} replace />
  if (!user) return <Spin fullscreen />
  return <Outlet />
}

// Pages that need a permission (or a team) redirect to 403 without it.
export function RequireAccess({ page, children }) {
  const user = useSelector(selectUser)
  return canSee(page, user) ? children : <Navigate to="/403" replace />
}
