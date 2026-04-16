import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext.jsx'

export function RegisterPage() {
  const { t, i18n } = useTranslation()
  const { register, loading, error, clearError } = useAuth()
  const navigate = useNavigate()

  const [name,     setName]     = useState('')
  const [company,  setCompany]  = useState('')
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [confirm,  setConfirm]  = useState('')
  const [localErr, setLocalErr] = useState('')
  const [success,  setSuccess]  = useState(false)
  const [focused,  setFocused]  = useState('')
  const [showPass, setShowPass] = useState(false)

  const toggleLang = () => {
    const next = i18n.language === 'en' ? 'ar' : 'en'
    i18n.changeLanguage(next)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLocalErr(''); clearError()
    const ok = await register({ email, password, confirmPassword: confirm, name, company })
    if (ok) {
      setSuccess(true)
      setTimeout(() => navigate('/login'), 2200)
    }
  }

  const inp = (f) => ({
    width:'100%', padding:'12px 16px 12px 44px',
    background: focused===f ? '#e2e2e4' : '#e8e8ea',
    border:0, borderBottom:`2px solid ${focused===f ? '#000666' : 'transparent'}`,
    borderRadius:'8px 8px 0 0', fontSize:14, fontWeight:500,
    color:'#1a1c1d', fontFamily:'inherit', outline:'none', transition:'all 0.2s',
  })

  const errMsg = localErr || (error ? t(error) : '')

  // ── Success state ──────────────────────────────
  if (success) {
    return (
      <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#f9f9fb' }}>
        <div className="scale-in" style={{ textAlign:'center', padding:'3rem', background:'white', borderRadius:16, boxShadow:'0 12px 40px rgba(26,35,126,0.10)', maxWidth:380, width:'90%' }}>
          <div style={{ width:72, height:72, borderRadius:'50%', background:'#d6f0e3', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 1.25rem' }}>
            <span className="material-symbols-outlined" style={{ fontSize:38, color:'#1a6b3c', fontVariationSettings:"'FILL' 1" }}>check_circle</span>
          </div>
          <h2 style={{ fontSize:22, fontWeight:700, color:'#000666', marginBottom:10 }}>
            {t('auth.successRegister').split('!')[0] + '!'}
          </h2>
          <p style={{ fontSize:14, color:'#454652', lineHeight:1.6 }}>
            {t('auth.successRegister').split('!').slice(1).join('!')}
          </p>
          <div style={{ marginTop:20, height:3, background:'#e8e8ea', borderRadius:9999, overflow:'hidden' }}>
            <div style={{ height:'100%', width:'100%', background:'#000666', animation:'progressIn 2.2s linear forwards' }} />
          </div>
          <p style={{ fontSize:12, color:'#767683', marginTop:10 }}>{t('auth.signingIn')}</p>
        </div>
        <style>{`@keyframes progressIn { from{width:0} to{width:100%} }`}</style>
      </div>
    )
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', background:'#f9f9fb' }}>

      {/* ── Left visual ── */}
      <div className="hide-sm" style={{ flex:'0 0 45%', background:'#000666', position:'relative',
        overflow:'hidden', display:'flex', flexDirection:'column', justifyContent:'flex-end', padding:'4rem' }}>
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(135deg,rgba(0,6,102,0.92),rgba(26,35,126,0.72))', zIndex:1 }} />
        <img
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBwgWqDTHoDtM64NIht4Ey6EvKvmje0KQMaozJLuh48wOIyBji2HjcTm4ps5D2IHRuGvShUtpHNTsF-jTDvoCs6ood35_XJjt3LmtNP0rgV84_kIHM3EC2rthRMdo0x4NjyRkLUJIWm4SAOnOfOY274CVhBYuF_Pd_zyU2JH55vJv7IZ4Y7OnzW4Q6z7e8AzwP7R2FSvPWnc2jeFwqf3YKHhTxfpo1--n-ayUhU9F1Tjz8_02k5wrpEjpUf0jsMirbtE5xnTiFwN7I"
          alt="Logistics"
          style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', mixBlendMode:'overlay' }}
        />
        <div style={{ position:'relative', zIndex:2 }}>
          <span style={{ display:'inline-block', padding:'4px 12px', background:'#fdc003', color:'#6c5000',
            fontSize:10, fontWeight:700, letterSpacing:'2px', textTransform:'uppercase',
            borderRadius:9999, marginBottom:20 }}>Join Us</span>
          <h1 style={{ fontSize:'clamp(30px,4vw,52px)', fontWeight:800, color:'#fff', letterSpacing:'-1px', lineHeight:1.1, marginBottom:16 }}>
            Ship Globally.<br/>Ship Smart.
          </h1>
          <p style={{ fontSize:15, color:'rgba(189,194,255,0.85)', fontWeight:300, maxWidth:380, lineHeight:1.7 }}>
            Join thousands of businesses shipping worldwide with real-time tracking and competitive carrier rates.
          </p>
          {/* Features */}
          <div style={{ marginTop:'2rem', display:'flex', flexDirection:'column', gap:12 }}>
            {['Real-time carrier quotes', 'Live shipment tracking', 'CSV/JSON batch uploads', 'Full Arabic & English support'].map(f => (
              <div key={f} style={{ display:'flex', alignItems:'center', gap:10 }}>
                <span className="material-symbols-outlined" style={{ fontSize:18, color:'#fdc003', fontVariationSettings:"'FILL' 1" }}>check_circle</span>
                <span style={{ fontSize:13, color:'rgba(255,255,255,0.85)' }}>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right form ── */}
      <div className="auth-form-shell" style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:'2rem', overflowY:'auto' }}>
        <div className="fade-up" style={{ width:'100%', maxWidth:420, paddingBlock:'1rem' }}>

          {/* Header */}
          <div className="auth-row" style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'2rem' }}>
            <div>
              <span style={{ fontSize:18, fontWeight:800, color:'#000666', letterSpacing:'-0.5px' }}>
                {t('brand')}
              </span>
              <div style={{ height:3, width:28, background:'#fdc003', marginTop:4, borderRadius:2 }} />
            </div>
            <button onClick={toggleLang}
              style={{ padding:'6px 14px', background:'#f3f3f5', border:'1px solid #e2e2e4', borderRadius:8,
                fontSize:12, fontWeight:600, cursor:'pointer', color:'#454652', fontFamily:'inherit' }}>
              {i18n.language === 'en' ? 'العربية' : 'English'}
            </button>
          </div>

          <h2 style={{ fontSize:26, fontWeight:700, color:'#000666', marginBottom:6 }}>{t('auth.registerTitle')}</h2>
          <p style={{ fontSize:14, color:'#454652', marginBottom:'1.75rem' }}>{t('auth.registerSub')}</p>

          <form onSubmit={handleSubmit} noValidate style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>

            {/* Full name */}
            <div>
              <label htmlFor="reg-name" style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'1.5px', color:'#454652', display:'block', marginBottom:6 }}>
                {t('auth.fullName')} *
              </label>
              <div style={{ position:'relative' }}>
                <span className="material-symbols-outlined" style={{ position:'absolute', insetInlineStart:14, top:'50%', transform:'translateY(-50%)', fontSize:18, pointerEvents:'none', color:focused==='name'?'#000666':'#767683', transition:'color 0.2s' }}>person</span>
                <input id="reg-name" type="text" autoComplete="name" required
                  placeholder="John Smith"
                  value={name} onChange={e => setName(e.target.value)}
                  onFocus={() => setFocused('name')} onBlur={() => setFocused('')}
                  style={inp('name')} />
              </div>
            </div>

            {/* Company */}
            <div>
              <label htmlFor="reg-company" style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'1.5px', color:'#454652', display:'block', marginBottom:6 }}>
                {t('auth.company')}
              </label>
              <div style={{ position:'relative' }}>
                <span className="material-symbols-outlined" style={{ position:'absolute', insetInlineStart:14, top:'50%', transform:'translateY(-50%)', fontSize:18, pointerEvents:'none', color:focused==='company'?'#000666':'#767683', transition:'color 0.2s' }}>business</span>
                <input id="reg-company" type="text" autoComplete="organization"
                  placeholder="Acme Corp"
                  value={company} onChange={e => setCompany(e.target.value)}
                  onFocus={() => setFocused('company')} onBlur={() => setFocused('')}
                  style={inp('company')} />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="reg-email" style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'1.5px', color:'#454652', display:'block', marginBottom:6 }}>
                {t('auth.email')} *
              </label>
              <div style={{ position:'relative' }}>
                <span className="material-symbols-outlined" style={{ position:'absolute', insetInlineStart:14, top:'50%', transform:'translateY(-50%)', fontSize:18, pointerEvents:'none', color:focused==='email'?'#000666':'#767683', transition:'color 0.2s' }}>mail</span>
                <input id="reg-email" type="email" autoComplete="email" required
                  placeholder="john@company.com"
                  value={email} onChange={e => setEmail(e.target.value)}
                  onFocus={() => setFocused('email')} onBlur={() => setFocused('')}
                  style={inp('email')} />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="reg-pw" style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'1.5px', color:'#454652', display:'block', marginBottom:6 }}>
                {t('auth.password')} *
              </label>
              <div style={{ position:'relative' }}>
                <span className="material-symbols-outlined" style={{ position:'absolute', insetInlineStart:14, top:'50%', transform:'translateY(-50%)', fontSize:18, pointerEvents:'none', color:focused==='pw'?'#000666':'#767683', transition:'color 0.2s' }}>lock</span>
                <input id="reg-pw" type={showPass?'text':'password'} autoComplete="new-password" required
                  placeholder="••••••••"
                  value={password} onChange={e => setPassword(e.target.value)}
                  onFocus={() => setFocused('pw')} onBlur={() => setFocused('')}
                  style={{ ...inp('pw'), paddingInlineEnd:44 }} />
                <button type="button" onClick={() => setShowPass(v => !v)}
                  style={{ position:'absolute', insetInlineEnd:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#767683', display:'flex', alignItems:'center' }}>
                  <span className="material-symbols-outlined" style={{ fontSize:18 }}>{showPass?'visibility_off':'visibility'}</span>
                </button>
              </div>
              <p style={{ fontSize:11, color:'#767683', marginTop:5 }}>Minimum 6 characters</p>
            </div>

            {/* Confirm password */}
            <div>
              <label htmlFor="reg-confirm" style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'1.5px', color:'#454652', display:'block', marginBottom:6 }}>
                {t('auth.confirmPassword')} *
              </label>
              <div style={{ position:'relative' }}>
                <span className="material-symbols-outlined" style={{ position:'absolute', insetInlineStart:14, top:'50%', transform:'translateY(-50%)', fontSize:18, pointerEvents:'none',
                  color: confirm && password && confirm===password ? '#1a6b3c' : focused==='confirm' ? '#000666' : '#767683', transition:'color 0.2s' }}>
                  {confirm && password && confirm===password ? 'check_circle' : 'lock'}
                </span>
                <input id="reg-confirm" type={showPass?'text':'password'} autoComplete="new-password" required
                  placeholder="••••••••"
                  value={confirm} onChange={e => setConfirm(e.target.value)}
                  onFocus={() => setFocused('confirm')} onBlur={() => setFocused('')}
                  style={{ ...inp('confirm'), borderBottomColor: focused==='confirm' ? '#000666' : confirm && password && confirm!==password ? '#ba1a1a' : 'transparent' }} />
              </div>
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
                boxShadow:'0 8px 20px rgba(0,6,102,0.25)', transition:'all 0.2s', marginTop:4 }}
              onMouseEnter={e => { if(!loading) e.currentTarget.style.transform='translateY(-1px)' }}
              onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)' }}>
              {loading
                ? <><span style={{ width:18, height:18, border:'2.5px solid rgba(255,255,255,0.3)',
                    borderTopColor:'#fff', borderRadius:'50%', animation:'spin 0.7s linear infinite' }} />
                    {t('auth.signingUp')}</>
                : <>{t('auth.signUp')}
                    <span className="material-symbols-outlined" style={{ fontSize:18 }}>person_add</span></>
              }
            </button>
          </form>

          {/* Go to login */}
          <div style={{ marginTop:'1.75rem', textAlign:'center' }}>
            <p style={{ fontSize:13, color:'#454652' }}>
              {t('auth.haveAccount')}{' '}
              <Link to="/login" style={{ color:'#000666', fontWeight:700, textDecoration:'none' }}>
                {t('auth.goLogin')}
              </Link>
            </p>
          </div>

          <div style={{ marginTop:'1.5rem', paddingTop:'1rem', borderTop:'1px solid rgba(198,197,212,0.25)', textAlign:'center' }}>
            <p style={{ fontSize:10, color:'#aaa', fontWeight:600, letterSpacing:'2px', textTransform:'uppercase' }}>
              {t('auth.copy')}
            </p>
          </div>
        </div>
      </div>

      <style>{`.hide-sm{display:flex}@media(max-width:768px){.hide-sm{display:none!important}}`}</style>
    </div>
  )
}
