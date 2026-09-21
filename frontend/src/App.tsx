import { BrowserRouter, Route, Routes } from 'react-router-dom'

import { AuthProvider } from './app/AuthProvider'
import { RequireAdmin } from './app/RequireAdmin'
import { RequireAuth } from './app/RequireAuth'
import { AppShell } from './components/AppShell'
import { AdminPage } from './pages/AdminPage'
import { AssistantPage } from './pages/AssistantPage'
import { DashboardPage } from './pages/DashboardPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { RegisterPage } from './pages/RegisterPage'
import { ReturnsPage } from './pages/ReturnsPage'
import { RiskPage } from './pages/RiskPage'
import { TaxGuidesPage } from './pages/TaxGuidesPage'
import { TransactionsPage } from './pages/TransactionsPage'
import { PropertiesPage } from './pages/PropertiesPage'
import { ListingsPage } from './pages/ListingsPage'
import { MaintenancePage } from './pages/MaintenancePage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          <Route element={<RequireAuth />}>
            <Route element={<AppShell />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/properties" element={<PropertiesPage />} />
              <Route path="/listings" element={<ListingsPage />} />
              <Route path="/maintenance" element={<MaintenancePage />} />
              <Route path="/transactions" element={<TransactionsPage />} />
              <Route path="/returns" element={<ReturnsPage />} />
              <Route path="/risk" element={<RiskPage />} />
              <Route path="/assistant" element={<AssistantPage />} />
              <Route path="/guides" element={<TaxGuidesPage />} />

              <Route element={<RequireAdmin />}>
                <Route path="/admin" element={<AdminPage />} />
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
