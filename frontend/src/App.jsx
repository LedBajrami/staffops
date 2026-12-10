import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import { ProtectedRoute, RequireAccess } from './components/Guards'
import { pages } from './menu'
import LoginPage from './pages/LoginPage'
import { ComingSoonPage, ForbiddenPage, NotFoundPage } from './pages/StatusPages'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            {pages.map((page) => (
              <Route
                key={page.path}
                path={page.path}
                element={
                  <RequireAccess page={page}>
                    <ComingSoonPage title={page.label} />
                  </RequireAccess>
                }
              />
            ))}
            <Route path="/403" element={<ForbiddenPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
