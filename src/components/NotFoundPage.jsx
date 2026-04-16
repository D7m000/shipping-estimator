import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export function NotFoundPage() {
  const { t }  = useTranslation()
  const navigate = useNavigate()
  return (
    <div className="scale-in not-found-page" style={{ textAlign:'center', padding:'4rem 2rem' }}>
      <div style={{ fontSize:80, fontWeight:900, color:'#e2e2e4', letterSpacing:'-4px', marginBottom:'1rem' }}>404</div>
      <h1 style={{ fontSize:24, fontWeight:700, color:'#000666', marginBottom:8 }}>{t('common.notFound')}</h1>
      <p style={{ fontSize:14, color:'#767683', marginBottom:'2rem' }}>{t('common.notFoundSub')}</p>
      <button onClick={() => navigate('/')}
        style={{ padding:'12px 24px', background:'#000666', color:'white', border:'none',
          borderRadius:10, fontSize:14, fontWeight:700, cursor:'pointer', fontFamily:'inherit',
          boxShadow:'0 8px 20px rgba(0,6,102,0.2)', transition:'all 0.2s' }}
        onMouseEnter={e => e.currentTarget.style.transform='translateY(-1px)'}
        onMouseLeave={e => e.currentTarget.style.transform='translateY(0)'}>
        {t('common.backHome')}
      </button>
    </div>
  )
}
