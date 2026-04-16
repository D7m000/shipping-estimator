import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export function NewShipmentPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const cards = [
    { icon:'calculate',      label:t('newShipment.getEstimate'),   desc:t('newShipment.getEstimateDesc'),  to:'/',        color:'#000666' },
    { icon:'upload_file',    label:t('newShipment.uploadFile'),    desc:t('newShipment.uploadFileDesc'),   to:'/',        color:'#1a237e' },
    { icon:'local_shipping', label:t('newShipment.trackExisting'), desc:t('newShipment.trackExistingDesc'),to:'/track',   color:'#785900' },
    { icon:'history',        label:t('newShipment.viewHistory'),   desc:t('newShipment.viewHistoryDesc'),  to:'/history', color:'#1a6b3c' },
  ]

  return (
    <div className="fade-up">
      <div style={{ marginBottom:'1.75rem' }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
          <span style={{ display:'inline-block', width:24, height:2, background:'#fdc003', borderRadius:2 }} />
          <span style={{ fontSize:10, fontWeight:700, letterSpacing:'2px', textTransform:'uppercase', color:'#785900' }}>
            {t('newShipment.eyebrow')}
          </span>
        </div>
        <h1 style={{ fontSize:'clamp(26px,4vw,38px)', fontWeight:800, color:'#000666', letterSpacing:'-0.5px', marginBottom:6 }}>
          {t('newShipment.title')}
        </h1>
        <p style={{ fontSize:14, color:'#454652' }}>{t('newShipment.subtitle')}</p>
      </div>

      <div className="stagger" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:'1rem', marginBottom:'2rem' }}>
        {cards.map(item => (
          <button key={item.label} onClick={() => navigate(item.to)} className="fade-up"
            style={{ background:'white', borderRadius:12, padding:'1.5rem',
              boxShadow:'0 4px 20px rgba(26,35,126,0.06)', border:'none',
              cursor:'pointer', textAlign:'start', fontFamily:'inherit',
              transition:'all 0.2s', borderBottom:`3px solid ${item.color}`,
              borderTop:'1px solid rgba(198,197,212,0.3)',
              borderLeft:'1px solid rgba(198,197,212,0.3)',
              borderRight:'1px solid rgba(198,197,212,0.3)' }}
            onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 12px 28px rgba(26,35,126,0.12)' }}
            onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)';   e.currentTarget.style.boxShadow='0 4px 20px rgba(26,35,126,0.06)' }}>
            <div style={{ width:44, height:44, borderRadius:10, background:item.color,
              display:'flex', alignItems:'center', justifyContent:'center', marginBottom:'1rem' }}>
              <span className="material-symbols-outlined" style={{ fontSize:22, color:'white' }}>{item.icon}</span>
            </div>
            <div style={{ fontSize:15, fontWeight:700, color:'#000666', marginBottom:4 }}>{item.label}</div>
            <div style={{ fontSize:12, color:'#767683', lineHeight:1.5 }}>{item.desc}</div>
          </button>
        ))}
      </div>

      <div className="new-shipment-banner" style={{ background:'#000666', borderRadius:12, padding:'2rem', color:'white' }}>
        <h3 style={{ fontSize:18, fontWeight:700, marginBottom:8 }}>{t('newShipment.quickTitle')}</h3>
        <p style={{ fontSize:13, color:'rgba(255,255,255,0.7)', marginBottom:'1.5rem' }}>{t('newShipment.quickDesc')}</p>
        <button onClick={() => navigate('/')}
          style={{ padding:'12px 24px', background:'#fdc003', color:'#6c5000',
            border:'none', borderRadius:10, fontSize:14, fontWeight:700,
            cursor:'pointer', fontFamily:'inherit', boxShadow:'0 8px 20px rgba(253,192,3,0.3)',
            transition:'all 0.2s' }}
          onMouseEnter={e => { e.currentTarget.style.filter='brightness(1.06)'; e.currentTarget.style.transform='translateY(-1px)' }}
          onMouseLeave={e => { e.currentTarget.style.filter='none'; e.currentTarget.style.transform='translateY(0)' }}>
          {t('newShipment.quickBtn')}
        </button>
      </div>
    </div>
  )
}
