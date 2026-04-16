import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext.jsx'

export function LoginPage() {
  const { t, i18n } = useTranslation()
  const { login, loading, error, clearError } = useAuth()
  const navigate = useNavigate()

  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [localErr, setLocalErr] = useState('')
  const [focused,  setFocused]  = useState('')

  const toggleLang = () => {
    const next = i18n.language === 'en' ? 'ar' : 'en'
    i18n.changeLanguage(next)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLocalErr(''); clearError()
    if (!email.trim() || !password.trim()) { setLocalErr(t('auth.errRequired')); return }
    const ok = await login(email, password)
    if (ok) navigate('/', { replace: true })
  }

  const inp = (f) => ({
    width:'100%', padding:'12px 16px 12px 44px',
    background: focused===f ? '#e2e2e4' : '#e8e8ea',
    border:0, borderBottom:`2px solid ${focused===f ? '#000666' : 'transparent'}`,
    borderRadius:'8px 8px 0 0', fontSize:14, fontWeight:500,
    color:'#1a1c1d', fontFamily:'inherit', outline:'none', transition:'all 0.2s',
  })

  const errMsg = localErr || (error ? t(error) : '')

  return (
    <div style={{ minHeight:'100vh', display:'flex', background:'#f9f9fb' }}>

      {/* ── Left visual ── */}
      <div className="hide-sm" style={{ flex:'0 0 55%', background:'#000666', position:'relative',
        overflow:'hidden', display:'flex', flexDirection:'column', justifyContent:'flex-end', padding:'4rem' }}>
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(135deg,rgba(0,6,102,0.92),rgba(26,35,126,0.72))', zIndex:1 }} />
        <img
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBwgWqDTHoDtM64NIht4Ey6EvKvmje0KQMaozJLuh48wOIyBji2HjcTm4ps5D2IHRuGvShUtpHNTsF-jTDvoCs6ood35_XJjt3LmtNP0rgV84_kIHM3EC2rthRMdo0x4NjyRkLUJIWm4SAOnOfOY274CVhBYuF_Pd_zyU2JH55vJv7IZ4Y7OnzW4Q6z7e8AzwP7R2FSvPWnc2jeFwqf3YKHhTxfpo1--n-ayUhU9F1Tjz8_02k5wrpEjpUf0jsMirbtE5xnTiFwN7I"
          alt="Global logistics"
          style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', mixBlendMode:'overlay' }}
        />
        <div style={{ position:'relative', zIndex:2 }}>
          <span style={{ display:'inline-block', padding:'4px 12px', background:'#fdc003', color:'#6c5000',
            fontSize:10, fontWeight:700, letterSpacing:'2px', textTransform:'uppercase',
            borderRadius:9999, marginBottom:20 }}>System Pulse</span>
          <h1 style={{ fontSize:'clamp(36px,5vw,58px)', fontWeight:800, color:'#fff',
            letterSpacing:'-1px', lineHeight:1.1, marginBottom:16 }}>
            Global Pulse<br/>Precision.
          </h1>
          <p style={{ fontSize:16, color:'rgba(189,194,255,0.85)', fontWeight:300, maxWidth:400, lineHeight:1.7 }}>
            The Horizon Logistics command center. Manage global supply chains with unprecedented fluidity.
          </p>
        </div>
      </div>

      {/* ── Right form ── */}
      <div className="auth-form-shell" style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:'2rem' }}>
        <div className="fade-up" style={{ width:'100%', maxWidth:400 }}>

          {/* Header row */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'2.5rem' }}>
            <div>
              <span style={{ fontSize:18, fontWeight:800, color:'#000666', letterSpacing:'-0.5px' }}>
                {t('brand')}
              </span>
              <div style={{ height:3, width:28, background:'#fdc003', marginTop:4, borderRadius:2 }} />
            </div>
            <button onClick={toggleLang}
              style={{ padding:'6px 14px', background:'#f3f3f5', border:'1px solid #e2e2e4', borderRadius:8,
                fontSize:12, fontWeight:600, cursor:'pointer', color:'#454652', fontFamily:'inherit',
                transition:'all 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.background='#e8e8ea'}
              onMouseLeave={e => e.currentTarget.style.background='#f3f3f5'}>
              {i18n.language === 'en' ? 'العربية' : 'English'}
            </button>
          </div>

          <h2 style={{ fontSize:28, fontWeight:700, color:'#000666', marginBottom:6 }}>{t('auth.loginTitle')}</h2>
          <p style={{ fontSize:14, color:'#454652', marginBottom:'2rem' }}>{t('auth.loginSub')}</p>

          {/* Demo hint */}
          <div style={{ background:'#e8f0fe', border:'1px solid #b5d4f4', borderRadius:8,
            padding:'10px 14px', fontSize:12, color:'#0c447c', marginBottom:'1.5rem',
            display:'flex', gap:8, alignItems:'center' }}>
            <span className="material-symbols-outlined" style={{ fontSize:16 }}>info</span>
            <span>{t('auth.demoHint')}</span>
          </div>

          <form onSubmit={handleSubmit} noValidate style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>

            {/* Email */}
            <div>
              <label htmlFor="login-email" style={{ fontSize:10, fontWeight:700, textTransform:'uppercase',
                letterSpacing:'1.5px', color:'#454652', display:'block', marginBottom:6 }}>
                {t('auth.email')}
              </label>
              <div style={{ position:'relative' }}>
                <span className="material-symbols-outlined" style={{ position:'absolute', insetInlineStart:14,
                  top:'50%', transform:'translateY(-50%)', fontSize:18, pointerEvents:'none',
                  color: focused==='email' ? '#000666' : '#767683', transition:'color 0.2s' }}>mail</span>
                <input id="login-email" type="email" autoComplete="email" required
                  placeholder="john@logistics.com"
                  value={email} onChange={e => setEmail(e.target.value)}
                  onFocus={() => setFocused('email')} onBlur={() => setFocused('')}
                  style={inp('email')} />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="login-pw" style={{ fontSize:10, fontWeight:700, textTransform:'uppercase',
                letterSpacing:'1.5px', color:'#454652', display:'block', marginBottom:6 }}>
                {t('auth.password')}
              </label>
              <div style={{ position:'relative' }}>
                <span className="material-symbols-outlined" style={{ position:'absolute', insetInlineStart:14,
                  top:'50%', transform:'translateY(-50%)', fontSize:18, pointerEvents:'none',
                  color: focused==='pw' ? '#000666' : '#767683', transition:'color 0.2s' }}>lock</span>
                <input id="login-pw" type="password" autoComplete="current-password" required
                  placeholder="••••••••"
                  value={password} onChange={e => setPassword(e.target.value)}
                  onFocus={() => setFocused('pw')} onBlur={() => setFocused('')}
                  style={inp('pw')} />
              </div>
            </div>

            {/* Remember + forgot */}
            <div className="auth-row" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <label style={{ display:'flex', alignItems:'center', gap:10, cursor:'pointer' }}>
                <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}
                  style={{ accentColor:'#000666', width:16, height:16 }} />
                <span style={{ fontSize:13, color:'#454652' }}>{t('auth.remember')}</span>
              </label>
              <a href="#" style={{ fontSize:13, fontWeight:600, color:'#000666', textDecoration:'none' }}>
                {t('auth.forgot')}
              </a>
            </div>

            {/* Error */}
            {errMsg && (
              <div role="alert" className="scale-in"
                style={{ background:'#ffdad6', color:'#ba1a1a', padding:'10px 14px', borderRadius:8,
                  fontSize:13, display:'flex', gap:8, alignItems:'flex-start', border:'1px solid #f5b8b2' }}>
                <span className="material-symbols-outlined" style={{ fontSize:16, flexShrink:0, marginTop:1 }}>error</span>
                <span>{errMsg}</span>
              </div>
            )}

            {/* Submit */}
            <button type="submit" disabled={loading}
              style={{ padding:'14px', background: loading ? '#1a237e' : '#000666', color:'#fff',
                border:'none', borderRadius:10, fontSize:15, fontWeight:700,
                cursor: loading ? 'not-allowed' : 'pointer', fontFamily:'inherit',
                display:'flex', alignItems:'center', justifyContent:'center', gap:10,
                boxShadow:'0 8px 20px rgba(0,6,102,0.25)', transition:'all 0.2s' }}
              onMouseEnter={e => { if(!loading) e.currentTarget.style.transform='translateY(-1px)' }}
              onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)' }}>
              {loading
                ? <><span style={{ width:18, height:18, border:'2.5px solid rgba(255,255,255,0.3)',
                    borderTopColor:'#fff', borderRadius:'50%', animation:'spin 0.7s linear infinite' }} />
                    {t('auth.signingIn')}</>
                : <>{t('auth.signIn')}
                    <span className="material-symbols-outlined" style={{ fontSize:18 }}>arrow_forward</span></>
              }
            </button>

            {/* Divider */}
            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
              <div style={{ flex:1, height:1, background:'rgba(198,197,212,0.45)' }} />
              <span style={{ fontSize:10, fontWeight:700, color:'#767683', textTransform:'uppercase', letterSpacing:'1.5px' }}>
                {t('auth.orWith')}
              </span>
              <div style={{ flex:1, height:1, background:'rgba(198,197,212,0.45)' }} />
            </div>

            {/* Google */}
            <button type="button"
              style={{ padding:'13px', background:'#f3f3f5', border:'1px solid #e2e2e4', borderRadius:10,
                fontSize:14, fontWeight:600, cursor:'pointer', fontFamily:'inherit', color:'#1a1c1d',
                display:'flex', alignItems:'center', justifyContent:'center', gap:10, transition:'all 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.background='#e8e8ea'}
              onMouseLeave={e => e.currentTarget.style.background='#f3f3f5'}>
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              {t('auth.google')}
            </button>
          </form>

          {/* Go to register */}
          <div style={{ marginTop:'2rem', textAlign:'center' }}>
            <p style={{ fontSize:13, color:'#454652' }}>
              {t('auth.noAccount')}{' '}
              <Link to="/register" style={{ color:'#000666', fontWeight:700, textDecoration:'none' }}>
                {t('auth.goRegister')}
              </Link>
            </p>
          </div>

          <div style={{ marginTop:'2rem', paddingTop:'1.5rem', borderTop:'1px solid rgba(198,197,212,0.25)', textAlign:'center' }}>
            <p style={{ fontSize:10, color:'#aaa', fontWeight:600, letterSpacing:'2px', textTransform:'uppercase' }}>
              {t('auth.copy')}
            </p>
          </div>
        </div>
      </div>

      <style>{`.hide-sm { display:flex } @media(max-width:768px){.hide-sm{display:none!important}}`}</style>
    </div>
  )
}
