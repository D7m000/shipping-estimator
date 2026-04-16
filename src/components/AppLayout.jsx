import React, { useState, useRef, useEffect } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext.jsx'
import { useNotifications } from '../context/NotificationsContext.jsx'

function Icon({ name, size = 20, color, fill = 0 }) {
  return (
    <span
      className="material-symbols-outlined"
      style={{ fontSize: size, color: color || 'inherit', flexShrink: 0, fontVariationSettings: `'FILL' ${fill}` }}
    >
      {name}
    </span>
  )
}

function NotifPanel() {
  const { t } = useTranslation()
  const { notifs, markAllRead, markRead, unreadCount } = useNotifications()
  const icons = { delay: 'warning', delivered: 'check_circle', new: 'add_circle' }
  const colors = { delay: '#ba1a1a', delivered: '#1a6b3c', new: '#000666' }

  return (
    <div
      className="scale-in notif-panel"
      role="dialog"
      aria-label={t('notifications.title')}
      style={{
        position: 'absolute',
        top: 'calc(100% + 8px)',
        insetInlineEnd: 0,
        width: 320,
        background: 'white',
        borderRadius: 12,
        boxShadow: '0 16px 48px rgba(26,35,126,0.16)',
        border: '1px solid rgba(198,197,212,0.45)',
        zIndex: 200,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          padding: '14px 16px',
          borderBottom: '1px solid #f3f3f5',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span style={{ fontSize: 14, fontWeight: 700, color: '#000666' }}>{t('notifications.title')}</span>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            style={{ fontSize: 11, color: '#000666', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
          >
            {t('notifications.markAll')}
          </button>
        )}
      </div>
      {notifs.length === 0 ? (
        <p style={{ padding: '1.5rem', textAlign: 'center', fontSize: 13, color: '#767683' }}>{t('notifications.empty')}</p>
      ) : (
        notifs.map((n) => (
          <div
            key={n.id}
            onClick={() => markRead(n.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && markRead(n.id)}
            style={{
              padding: '12px 16px',
              display: 'flex',
              gap: 12,
              alignItems: 'flex-start',
              cursor: 'pointer',
              background: n.read ? 'white' : '#f3f3f5',
              borderBottom: '1px solid #f9f9fb',
              transition: 'background 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#f3f3f5')}
            onMouseLeave={(e) => (e.currentTarget.style.background = n.read ? 'white' : '#f3f3f5')}
          >
            <Icon name={icons[n.type]} size={18} color={colors[n.type]} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 13, fontWeight: n.read ? 400 : 600, color: '#1a1c1d', overflowWrap: 'anywhere' }}>
                {t(`notifications.${n.type}`)}: {n.shipment}
              </p>
              <p style={{ fontSize: 11, color: '#767683', marginTop: 2 }}>{n.time}</p>
            </div>
            {!n.read && <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#fdc003', flexShrink: 0, marginTop: 4 }} />}
          </div>
        ))
      )}
    </div>
  )
}

export function AppLayout({ children }) {
  const { t, i18n } = useTranslation()
  const { user, logout } = useAuth()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()
  const location = useLocation()

  const [showNotif, setShowNotif] = useState(false)
  const [showUser, setShowUser] = useState(false)
  const [showMobileNav, setShowMobileNav] = useState(false)
  const notifRef = useRef()
  const userRef = useRef()

  const toggleLang = () => {
    const next = i18n.language === 'en' ? 'ar' : 'en'
    i18n.changeLanguage(next)
  }

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  useEffect(() => {
    const h = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false)
      if (userRef.current && !userRef.current.contains(e.target)) setShowUser(false)
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  useEffect(() => {
    setShowMobileNav(false)
    setShowNotif(false)
    setShowUser(false)
  }, [location.pathname])

  const navItems = [
    { to: '/', icon: 'calculate', label: t('nav.estimate') },
    { to: '/track', icon: 'local_shipping', label: t('nav.track') },
    { to: '/history', icon: 'history', label: t('nav.history') },
  ]

  const linkStyle = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '11px 14px',
    borderRadius: 10,
    textDecoration: 'none',
    marginBottom: 2,
    background: isActive ? 'white' : 'transparent',
    color: isActive ? '#000666' : '#454652',
    fontWeight: isActive ? 700 : 500,
    fontSize: 14,
    boxShadow: isActive ? '0 2px 8px rgba(26,35,126,0.07)' : 'none',
    transition: 'all 0.18s',
  })

  return (
    <div className="app-shell" style={{ minHeight: '100vh', background: '#f9f9fb' }}>
      <header
        className="app-header"
        style={{
          position: 'fixed',
          top: 0,
          insetInlineStart: 0,
          insetInlineEnd: 0,
          zIndex: 100,
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          background: 'rgba(249,249,251,0.9)',
          backdropFilter: 'blur(20px)',
          boxShadow: '0 1px 0 rgba(198,197,212,0.45)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
          <button
            type="button"
            className="mobile-nav-toggle"
            onClick={() => setShowMobileNav((v) => !v)}
            aria-label={showMobileNav ? 'Close navigation' : 'Open navigation'}
            aria-expanded={showMobileNav}
            style={{ padding: 8, marginInlineEnd: 10, background: 'none', border: 'none', cursor: 'pointer', borderRadius: 8 }}
          >
            <Icon name={showMobileNav ? 'close' : 'menu'} size={22} color="#000666" />
          </button>

          <div style={{ display: 'flex', flexDirection: 'column', cursor: 'pointer' }} onClick={() => navigate('/')}>
            <span style={{ fontSize: 18, fontWeight: 800, color: '#000666', letterSpacing: '-0.5px' }}>{t('brand')}</span>
            <div style={{ height: 3, width: 28, background: '#fdc003', marginTop: 3, borderRadius: 2 }} />
          </div>

          <nav className="app-top-nav" style={{ display: 'flex', gap: 4, marginInlineStart: 32 }}>
            {[{ to: '/', label: t('nav.estimate') }, { to: '/track', label: t('nav.track') }, { to: '/history', label: t('nav.history') }].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                style={({ isActive }) => ({
                  padding: '6px 14px',
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: isActive ? 700 : 500,
                  textDecoration: 'none',
                  color: isActive ? '#000666' : '#454652',
                  background: isActive ? '#f3f3f5' : 'transparent',
                  transition: 'all 0.18s',
                })}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="app-header-actions" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            onClick={toggleLang}
            aria-label="Switch language"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              background: '#f3f3f5',
              border: '1px solid #e2e2e4',
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 600,
              color: '#454652',
              cursor: 'pointer',
              fontFamily: 'inherit',
              transition: 'all 0.18s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#e8e8ea')}
            onMouseLeave={(e) => (e.currentTarget.style.background = '#f3f3f5')}
          >
            <Icon name="language" size={16} />
            {i18n.language === 'en' ? 'العربية' : 'English'}
          </button>

          <div style={{ position: 'relative' }} ref={notifRef}>
            <button
              onClick={() => {
                setShowNotif((v) => !v)
                setShowUser(false)
              }}
              aria-label={`${t('notifications.title')} (${unreadCount})`}
              aria-expanded={showNotif}
              style={{ padding: 8, background: 'none', border: 'none', cursor: 'pointer', position: 'relative', borderRadius: 8, transition: 'background 0.18s' }}
              onMouseEnter={(e) => (e.currentTarget.style.background = '#f3f3f5')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
            >
              <Icon name="notifications" size={20} color="#454652" />
              {unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: 6,
                    right: 6,
                    minWidth: 16,
                    height: 16,
                    borderRadius: '50%',
                    background: '#fdc003',
                    color: '#6c5000',
                    fontSize: 9,
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 3px',
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </button>
            {showNotif && <NotifPanel />}
          </div>

          <div style={{ position: 'relative' }} ref={userRef}>
            <button
              onClick={() => {
                setShowUser((v) => !v)
                setShowNotif(false)
              }}
              aria-expanded={showUser}
              style={{ padding: '6px 10px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, borderRadius: 8, transition: 'background 0.18s' }}
              onMouseEnter={(e) => (e.currentTarget.style.background = '#f3f3f5')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
            >
              <Icon name="account_circle" size={22} color="#000666" />
              <span className="app-user-name" style={{ fontSize: 13, fontWeight: 600, color: '#000666' }}>{user?.name}</span>
            </button>
            {showUser && (
              <div
                className="scale-in"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  insetInlineEnd: 0,
                  width: 185,
                  background: 'white',
                  borderRadius: 10,
                  boxShadow: '0 12px 32px rgba(26,35,126,0.15)',
                  border: '1px solid #e2e2e4',
                  zIndex: 200,
                  overflow: 'hidden',
                }}
              >
                <div style={{ padding: '12px 14px', borderBottom: '1px solid #f3f3f5' }}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#000666', overflowWrap: 'anywhere' }}>{user?.name}</p>
                  <p style={{ fontSize: 11, color: '#767683', overflowWrap: 'anywhere' }}>{user?.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  style={{ width: '100%', padding: '11px 14px', background: 'none', border: 'none', textAlign: 'start', fontSize: 13, color: '#ba1a1a', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 8, transition: 'background 0.15s' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#f3f3f5')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
                >
                  <Icon name="logout" size={16} color="#ba1a1a" /> Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {showMobileNav && <button className="app-overlay" aria-label="Close navigation" onClick={() => setShowMobileNav(false)} />}

      <aside
        className={`app-sidebar ${showMobileNav ? 'is-open' : ''}`}
        style={{
          position: 'fixed',
          insetInlineStart: 0,
          top: 64,
          bottom: 0,
          width: 256,
          background: '#f3f3f5',
          display: 'flex',
          flexDirection: 'column',
          padding: '20px 12px',
          overflowY: 'auto',
          zIndex: 50,
          borderInlineEnd: '1px solid rgba(198,197,212,0.35)',
        }}
      >
        <div style={{ padding: '0 4px', marginBottom: 20 }}>
          <div style={{ fontSize: 15, fontWeight: 900, color: '#000666', textTransform: 'uppercase', letterSpacing: '-0.3px' }}>
            {t('sidebar.commandCenter')}
          </div>
          <div style={{ fontSize: 10, color: '#767683', textTransform: 'uppercase', letterSpacing: '2px', marginTop: 2 }}>
            {t('sidebar.pulse')}
          </div>
        </div>

        <nav>
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} style={linkStyle}>
              {({ isActive }) => (
                <>
                  <Icon name={item.icon} size={20} color={isActive ? '#000666' : '#767683'} />
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <NavLink
          to="/new"
          style={({ isActive }) => ({
            marginTop: 16,
            padding: '12px 16px',
            background: isActive ? '#1a237e' : '#000666',
            color: 'white',
            border: 'none',
            borderRadius: 10,
            fontWeight: 700,
            fontSize: 14,
            cursor: 'pointer',
            fontFamily: 'inherit',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            boxShadow: '0 8px 20px rgba(0,6,102,0.22)',
            textDecoration: 'none',
            transition: 'all 0.18s',
          })}
          onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-1px)')}
          onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
        >
          <Icon name="add" size={18} color="white" />
          {t('nav.newShipment')}
        </NavLink>

        <div style={{ marginTop: 'auto', paddingTop: 20 }}>
          {[['stats.inTransit', '12', '#000666'], ['stats.urgentDelay', '03', '#785900']].map(([key, val, color]) => (
            <div
              key={key}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 12px',
                background: 'white',
                borderRadius: 8,
                marginBottom: 6,
                border: '1px solid rgba(198,197,212,0.3)',
              }}
            >
              <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: '#767683' }}>{t(key)}</span>
              <span style={{ fontSize: 22, fontWeight: 900, color }}>{val}</span>
            </div>
          ))}
        </div>
      </aside>

      <main className="app-main" style={{ marginInlineStart: 256, paddingTop: 64, minHeight: '100vh' }}>
        <div className="app-main-inner" style={{ maxWidth: 900, margin: '0 auto', padding: '32px 32px 80px' }}>
          {children}
        </div>
      </main>

      <footer
        className="app-footer"
        style={{
          marginInlineStart: 256,
          padding: '20px 32px',
          background: '#f9f9fb',
          borderTop: '1px solid rgba(198,197,212,0.3)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <p style={{ fontSize: 10, fontWeight: 600, letterSpacing: '2px', textTransform: 'uppercase', color: '#767683' }}>{t('footer.copy')}</p>
        <nav aria-label="Footer" style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
          {['support', 'api', 'terms', 'compliance'].map((k) => (
            <a
              key={k}
              href="#"
              style={{ fontSize: 10, fontWeight: 600, letterSpacing: '1.5px', textTransform: 'uppercase', color: '#767683', textDecoration: 'none', transition: 'color 0.18s' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#fdc003')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#767683')}
            >
              {t(`footer.${k}`)}
            </a>
          ))}
        </nav>
      </footer>
    </div>
  )
}
