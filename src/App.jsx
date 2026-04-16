import React from 'react'
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider }          from './context/AuthContext.jsx'
import { NotificationsProvider } from './context/NotificationsContext.jsx'
import { PrivateRoute }          from './components/PrivateRoute.jsx'
import { AppLayout }             from './components/AppLayout.jsx'
import { LoginPage }             from './components/LoginPage.jsx'
import { RegisterPage }          from './components/RegisterPage.jsx'
import { EstimatorPage }         from './components/EstimatorPage.jsx'
import { TrackPage }             from './components/TrackPage.jsx'
import { HistoryPage }           from './components/HistoryPage.jsx'
import { NewShipmentPage }       from './components/NewShipmentPage.jsx'
import { NotFoundPage }          from './components/NotFoundPage.jsx'
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";

function LayoutWrapper() {
  return <AppLayout><Outlet /></AppLayout>
}

export default function App() {
  const { i18n } = useTranslation();

  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationsProvider>

          <AnimatePresence mode="wait">
            <motion.div
              key={i18n.language}
              initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
              transition={{ duration: 0.35 }}
              style={{ minHeight: "100vh" }}
            >
              <Routes>
                {/* Public */}
                <Route path="/login"    element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Protected */}
                <Route element={<PrivateRoute />}>
                  <Route element={<LayoutWrapper />}>
                    <Route index          element={<EstimatorPage />} />
                    <Route path="track"   element={<TrackPage />} />
                    <Route path="history" element={<HistoryPage />} />
                    <Route path="new"     element={<NewShipmentPage />} />
                    <Route path="*"       element={<NotFoundPage />} />
                  </Route>
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/login" replace />} />
              </Routes>
            </motion.div>
          </AnimatePresence>

        </NotificationsProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}