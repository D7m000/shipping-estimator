import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

// ── Mock shipment data ────────────────────────────
const MOCK = {
  'LX-8892-NY':  {
    status:'transit',   origin:'New York',  dest:'London',
    carrier:'DHL Express',
    location:'Mid-Atlantic Distribution Center',
    delivery:'Oct 24, 2024', weight:'4.2', progress:66,
  },
  'LX-4401-DXB': {
    status:'delay',     origin:'Dubai',     dest:'Singapore',
    carrier:'Aramex',
    location:'Singapore Customs',
    delivery:'Delayed — Action Required', weight:'0.5', progress:33,
  },
  'LX-1120-BER': {
    status:'delivered', origin:'Cairo',     dest:'Berlin',
    carrier:'FedEx International',
    location:'Berlin Terminal 2',
    delivery:'Oct 18, 2024', weight:'2.1', progress:100,
  },
}

function Icon({ name, size=20, color, fill=0 }) {
  return (
    <span className="material-symbols-outlined"
      style={{ fontSize:size, color:color||'inherit', flexShrink:0, fontVariationSettings:`'FILL' ${fill}` }}>
      {name}
    </span>
  )
}

function Skeleton({ w='100%', h=16, mb=0 }) {
  return (
    <div className="skeleton"
      style={{ width:w, height:h, borderRadius:6, marginBottom:mb }} />
  )
}

export function TrackPage() {
  const { t } = useTranslation()
  const location = useLocation()

  const [query,    setQuery]    = useState('')
  const [result,   setResult]   = useState(null)
  const [loading,  setLoading]  = useState(false)
  const [notFound, setNotFound] = useState(false)

  // ── FIX: keep a ref that always mirrors query state ──
  // This prevents the closure-stale-state bug where doSearch
  // captures the old value of `query` from the render it was created in.
  const queryRef = useRef('')
  const setQuerySynced = (val) => {
    setQuery(val)
    queryRef.current = val
  }

  // ── Core search function ─────────────────────────
  // Always receives an explicit value — never relies on state closure.
  const doSearch = useCallback(async (explicitValue) => {
    // Use explicit value → ref value → fall back to state (last resort)
    const raw = explicitValue !== undefined ? explicitValue : queryRef.current
    const num = raw.trim().toUpperCase()
    if (!num) return

    setLoading(true)
    setNotFound(false)
    setResult(null)

    await new Promise(r => setTimeout(r, 650))

    const found = MOCK[num]
    setLoading(false)

    if (found) setResult({ ...found, id: num })
    else       setNotFound(true)
  }, [])

  // ── Auto-search when navigated from booking success ──
  useEffect(() => {
    const incoming = location.state?.trackingNumber
    if (incoming) {
      setQuerySynced(incoming)
      doSearch(incoming)           // pass explicitly — no closure issue
    }
  }, [])  // eslint-disable-line react-hooks/exhaustive-deps

  // ── Enter key handler ────────────────────────────
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') doSearch(queryRef.current)
  }

  // ── Demo shortcut ────────────────────────────────
  const tryDemo = (num) => {
    setQuerySynced(num)
    doSearch(num)
  }

  // ── Status colours ───────────────────────────────
  const statusColor  = { delivered:'#1a6b3c', transit:'#000666', delay:'#785900' }
  const statusBorder = { delivered:'#1a6b3c', transit:'#000666', delay:'#785900' }

  const steps = [
    { label:t('track.statusOrdered'),   icon:'check_circle',   key:'ordered'   },
    { label:t('track.statusTransit'),   icon:'local_shipping',  key:'transit'   },
    { label:t('track.statusDelivered'), icon:'inventory_2',    key:'delivered' },
  ]

  return (
    <div className="fade-up track-page">

      {/* ── Page header ── */}
      <div style={{ marginBottom:'1.75rem' }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
          <span style={{ display:'inline-block', width:24, height:2, background:'#fdc003', borderRadius:2 }} />
          <span style={{ fontSize:10, fontWeight:700, letterSpacing:'2px', textTransform:'uppercase', color:'#785900' }}>
            {t('track.eyebrow')}
          </span>
        </div>
        <h1 style={{ fontSize:'clamp(26px,4vw,38px)', fontWeight:800, color:'#000666', letterSpacing:'-0.5px', marginBottom:6 }}>
          {t('track.title')}
        </h1>
        <p style={{ fontSize:14, color:'#454652' }}>{t('track.subtitle')}</p>
      </div>

      {/* ── Search card ── */}
      <div style={{ background:'white',
                    borderRadius:12,
                    padding:'1.5rem',
                    boxShadow:'0 4px 20px rgba(26,35,126,0.06)',
                    marginBottom:'1.5rem',
                    border:'1px solid rgba(198,197,212,0.3)' 
                    }}>

        <div className="track-search-row" style={{ display:'flex', gap:10 }}>
          {/* Input */}
          <div style={{ flex:1, position:'relative' }}>
            <input
              type="text"
              aria-label={t('track.title')}
              value={query}
              placeholder={t('track.placeholder')}
              onChange={e => setQuerySynced(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{ width:'100%',
                        padding:'20px 14px 20px 42px',
                        background:'#f3f3f5',
                        border:0,
                        borderBottom:'2px solid transparent',
                        borderRadius:'8px 8px 0 0',
                        fontSize:15,
                        fontWeight:600,
                        color:'#000666',
                        fontFamily:'inherit',
                        outline:'none',
                        letterSpacing:1,
                        transition:'border-color 0.2s' 
                      }}
              onFocus={e  => e.target.style.borderBottomColor='#000666'}
              onBlur={e   => e.target.style.borderBottomColor='transparent'}
            />
          </div>

          {/* Button */}
          <button
            onClick={() => doSearch(queryRef.current)}
            disabled={loading || !query.trim()}
            aria-busy={loading}
            style={{ padding:'13px 24px', background: loading ? '#1a237e' : '#000666',
              color:'white', border:'none', borderRadius:10, fontSize:14, fontWeight:700,
              cursor: loading || !query.trim() ? 'not-allowed' : 'pointer', fontFamily:'inherit',
              display:'flex', alignItems:'center', gap:8, boxShadow:'0 8px 20px rgba(0,6,102,0.20)',
              minWidth:120, justifyContent:'center', transition:'all 0.2s',
              opacity: !query.trim() && !loading ? 0.6 : 1 }}>
            {loading
              ? <span style={{ width:16, height:16, border:'2px solid rgba(255,255,255,0.3)',
                  borderTopColor:'white', borderRadius:'50%', animation:'spin 0.7s linear infinite' }} />
              : <Icon name="search" size={18} color="white" />
            }
            {loading ? t('track.searching') : t('track.search')}
          </button>
        </div>

        {/* Demo numbers */}
        <div style={{ marginTop:14, display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
          <span style={{ fontSize:12, color:'#767683' }}>{t('track.tryDemo')}:</span>
          {Object.keys(MOCK).map(num => (
            <button key={num} onClick={() => tryDemo(num)}
              style={{ fontFamily:'monospace', fontSize:12, fontWeight:700, color:'#000666',
                background:'#f3f3f5', border:'1px solid #e2e2e4', borderRadius:6,
                padding:'4px 10px', cursor:'pointer', transition:'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.background='#000666'; e.currentTarget.style.color='white' }}
              onMouseLeave={e => { e.currentTarget.style.background='#f3f3f5'; e.currentTarget.style.color='#000666' }}>
              {num}
            </button>
          ))}
        </div>
      </div>

      {/* ── Loading skeleton ── */}
      {loading && (
        <div style={{ background:'white', borderRadius:12, padding:'1.5rem',
          boxShadow:'0 4px 20px rgba(26,35,126,0.06)', border:'1px solid rgba(198,197,212,0.3)' }}>
          <Skeleton h={22} w="45%" mb={10} />
          <Skeleton h={14} w="65%" mb={24} />
          <div style={{ display:'flex', justifyContent:'space-between', padding:'0 10%', marginBottom:24 }}>
            <Skeleton h={36} w={36} />
            <Skeleton h={36} w={36} />
            <Skeleton h={36} w={36} />
          </div>
          <Skeleton h={52} />
        </div>
      )}

      {/* ── Not found ── */}
      {notFound && !loading && (
        <div role="alert" aria-live="polite" className="scale-in"
          style={{ background:'#ffdad6', borderRadius:12, padding:'1.25rem 1.5rem',
            display:'flex', gap:14, alignItems:'flex-start',
            border:'1px solid rgba(186,26,26,0.3)' }}>
          <Icon name="search_off" size={24} color="#ba1a1a" />
          <div>
            <p style={{ fontWeight:700, color:'#ba1a1a', marginBottom:5, fontSize:15 }}>
              {t('track.notFound')}
            </p>
            <p style={{ fontSize:13, color:'#5a0010', lineHeight:1.6 }}>
              {t('track.notFoundSub')}
            </p>
          </div>
        </div>
      )}

      {/* ── Result card ── */}
      {result && !loading && (
        <div className="slide-up">
          <div style={{ background:'white', borderRadius:12, padding:'1.5rem',
            boxShadow:'0 4px 20px rgba(26,35,126,0.06)',
            borderBottom:`4px solid ${statusBorder[result.status] || '#000666'}`,
            border:'1px solid rgba(198,197,212,0.3)' }}>

            {/* Header */}
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start',
              marginBottom:'1.5rem', flexWrap:'wrap', gap:12 }}>
              <div>
                <span style={{ fontFamily:'monospace', fontSize:11, fontWeight:700, color:'#000666',
                  background:'#f3f3f5', padding:'3px 10px', borderRadius:6,
                  display:'inline-block', marginBottom:8 }}>
                  {result.id}
                </span>
                <h2 style={{ fontSize:20, fontWeight:700, color:'#1a1c1d', marginTop:4 }}>
                  {result.origin} → {result.dest}
                </h2>
                <p style={{ fontSize:12, color:'#767683', marginTop:4 }}>
                  {t('track.carrier')}: {result.carrier}
                  &nbsp;·&nbsp;
                  {t('track.weight')}: {result.weight} {t('common.kg')}
                </p>
              </div>
              <div style={{ textAlign:'end' }}>
                <span style={{ display:'block', fontSize:11, color:'#767683', marginBottom:4 }}>
                  {t('track.estDelivery')}
                </span>
                <span style={{ fontSize:16, fontWeight:700, color:statusColor[result.status] }}>
                  {result.delivery}
                </span>
              </div>
            </div>

            {/* Progress stepper */}
            <div style={{ position:'relative', padding:'8px 0', marginBottom:'1rem' }}>
              {/* Track line background */}
              <div style={{ position:'absolute', top:'22px', insetInlineStart:18, insetInlineEnd:18,
                height:3, background:'#e8e8ea', borderRadius:9999 }} />
              {/* Filled portion */}
              <div style={{ position:'absolute', top:'22px', insetInlineStart:18, height:3,
                width:`calc(${result.progress}% - 18px)`,
                background:statusBorder[result.status], borderRadius:9999,
                animation:'progressIn 1s ease both',
                transition:'width 1s ease' }} />
              {/* Steps */}
              <div className="track-steps" style={{ position:'relative', display:'flex', justifyContent:'space-between' }}>
                {steps.map((step, i) => {
                  const pct    = i===0 ? 0 : i===1 ? 50 : 100
                  const done   = result.progress > pct
                  const active = (i===1 && result.progress > 0 && result.progress < 100)
                  const isWarn = result.status === 'delay' && i === 1
                  const bg = isWarn ? '#fdc003'
                           : (done || active) ? statusBorder[result.status]
                           : '#e8e8ea'
                  const iconColor = (done || active || isWarn) ? 'white' : '#767683'

                  return (
                    <div key={step.key} className="track-step" style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:8 }}>
                      <div style={{ width:36, height:36, borderRadius:'50%', background:bg,
                        display:'flex', alignItems:'center', justifyContent:'center',
                        position:'relative', zIndex:2, flexShrink:0,
                        boxShadow:(done||active)?'0 2px 8px rgba(26,35,126,0.15)':'none',
                        transition:'all 0.4s ease' }}>
                        <Icon name={isWarn ? 'warning' : step.icon} size={18} color={iconColor} fill={done?1:0} />
                      </div>
                      <span style={{ fontSize:11, fontWeight:700, textTransform:'uppercase',
                        color:(done||active) ? statusColor[result.status] : '#767683',
                        textAlign:'center' }}>
                        {step.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Current location */}
            <div style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 14px',
              background:'#f3f3f5', borderRadius:8, marginTop:8 }}>
              <Icon name="location_on" size={18} color="#785900" />
              <span style={{ fontSize:13, color:'#454652' }}>
                {t('track.currentLocation')}:{' '}
                <strong style={{ color:'#000666' }}>{result.location}</strong>
              </span>
            </div>

            {/* Delay alert */}
            {result.status === 'delay' && (
              <div role="alert" style={{ marginTop:12, background:'#ffdad6', borderRadius:8,
                padding:'12px 14px', display:'flex', gap:10, alignItems:'flex-start',
                border:'1px solid rgba(186,26,26,0.2)' }}>
                <Icon name="info" size={18} color="#ba1a1a" />
                <div>
                  <p style={{ fontWeight:700, color:'#ba1a1a', fontSize:13 }}>{t('track.customsTitle')}</p>
                  <p style={{ fontSize:12, color:'#5a0010', marginTop:3, lineHeight:1.5 }}>
                    {t('track.customsDesc')}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`@keyframes progressIn { from{width:0} }`}</style>
    </div>
  )
}
