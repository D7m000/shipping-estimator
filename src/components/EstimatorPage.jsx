import React, { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { SERVICE_INFO, PACKAGE_TYPES } from '../data/carriers.js'
import { calcDimWeight, generateTrackingNumber } from '../utils/calculator.js'
import { useEstimator } from '../utils/useEstimator.js'
import { useNotifications } from '../context/NotificationsContext.jsx'
import { readFile } from '../utils/fileParser.js'

function Icon({ name, size=20, color, fill=0 }) {
  return <span className="material-symbols-outlined" style={{ fontSize:size, color:color||'inherit', flexShrink:0, fontVariationSettings:`'FILL' ${fill}` }}>{name}</span>
}
function Inp({ error, value, onChange, ...rest }) {
  const [f,setF]=useState(false)
  return <input value={value} onChange={onChange} onFocus={()=>setF(true)} onBlur={()=>setF(false)}
    style={{ width:'100%',padding:'12px 14px',background: f?'#e2e2e4':'#e8e8ea',border:0,borderBottom:`2px solid ${error?'#ba1a1a':f?'#000666':'transparent'}`,borderRadius:'8px 8px 0 0',fontSize:14,fontWeight:500,color:'var(--txt)',fontFamily:'inherit',outline:'none',transition:'all 0.15s' }} {...rest}/>
}
function Sel({ value, onChange, children }) {
  const [f,setF]=useState(false)
  return <select value={value} onChange={onChange} onFocus={()=>setF(true)} onBlur={()=>setF(false)}
    style={{ width:'100%',padding:'12px 14px',background: f?'#e2e2e4':'#e8e8ea',border:0,borderBottom:`2px solid ${f?'#000666':'transparent'}`,borderRadius:'8px 8px 0 0',fontSize:14,fontWeight:500,color:'var(--txt)',fontFamily:'inherit',outline:'none',appearance:'none',cursor:'pointer' }}>{children}</select>
}
function FieldRow({ en, ar, error, children }) {
  return (
    <div>
      <div style={{ display:'flex',justifyContent:'space-between',marginBottom:6 }}>
        <label style={{ fontSize:10,fontWeight:700,textTransform:'uppercase',letterSpacing:'1.5px',color:'var(--txt2)' }}>{en}</label>
        {ar && <span style={{ fontSize:10,color:'#c6c5d4',fontFamily:"'Readex Pro',sans-serif" }}>{ar}</span>}
      </div>
      {children}
      {error && <span style={{ fontSize:11,color:'var(--error)',marginTop:4,display:'flex',alignItems:'center',gap:3 }}><Icon name="warning" size={13} color="#ba1a1a"/>{error}</span>}
    </div>
  )
}
function Alert({ type='info', children }) {
  const c={info:{bg:'#e8f0fe',color:'#0c447c',icon:'info'},warn:{bg:'#fff8e1',color:'#5d4000',icon:'warning'},error:{bg:'#ffdad6',color:'#5a0010',icon:'error'}}[type]||{bg:'#e8f0fe',color:'#0c447c',icon:'info'}
  return <div style={{ display:'flex',gap:8,padding:'10px 14px',borderRadius:8,background:c.bg,color:c.color,fontSize:12,alignItems:'flex-start',marginBottom:8 }}><Icon name={c.icon} size={15} color={c.color}/><span>{children}</span></div>
}
function Card({ children, style={} }) {
  return <div style={{ background:'white',borderRadius:12,padding:'1.5rem',boxShadow:'var(--shadow-md)',marginBottom:'1rem',...style }}>{children}</div>
}

/* ── ESTIMATOR FORM ──────────────────────── */
function EstimatorForm({ onResults }) {
  const { t } = useTranslation()
  const { form, errors, fileState, loading, setField, calculate, handleFile } = useEstimator()
  const [tab, setTab] = useState('manual')
  const [drag, setDrag] = useState(false)
  const fileRef = useRef()
  const dimW = calcDimWeight(form.length, form.width, form.height)
  const hasDims = form.length && form.width && form.height
  const dimApply = dimW > parseFloat(form.weight||0) && dimW > 0

  const onDrop = useCallback(e => { e.preventDefault(); setDrag(false); const f=e.dataTransfer.files[0]; if(f) handleFile(f) }, [handleFile])

  const doCalculate = async () => {
    const res = await calculate()
    if (res) onResults(res)
  }

  return (
    <div>
      <div style={{ marginBottom:'1.75rem' }}>
        <div style={{ display:'flex',alignItems:'center',gap:8,marginBottom:6 }}>
          <span style={{ display:'inline-block',width:24,height:2,background:'#fdc003',borderRadius:2 }}/>
          <span style={{ fontSize:10,fontWeight:700,letterSpacing:'2px',textTransform:'uppercase',color:'#785900' }}>{t('estimator.eyebrow')}</span>
        </div>
        <h1 style={{ fontSize:'clamp(26px,4vw,38px)',fontWeight:800,color:'#000666',letterSpacing:'-0.5px',marginBottom:6 }}>{t('estimator.title')}</h1>
        <p style={{ fontSize:14,color:'#454652' }}>{t('estimator.subtitle')}</p>
      </div>

      {/* Tabs */}
      <div className="responsive-tabs" style={{ display:'flex',gap:4,background:'#e8e8ea',padding:4,borderRadius:10,marginBottom:'1.25rem' }}>
        {[['manual',t('estimator.manualTab')],['upload',t('estimator.uploadTab')+(fileState&&!fileState.error?' ✓':'')]].map(([id,label])=>(
          <button key={id} onClick={()=>setTab(id)} style={{ flex:1,padding:'9px 10px',border:'none',borderRadius:8,fontSize:12,fontWeight:700,cursor:'pointer',fontFamily:'inherit',textTransform:'uppercase',letterSpacing:'0.8px',background:tab===id?'white':'transparent',color:tab===id?'#000666':(id==='upload'&&fileState&&!fileState.error)?'#1a6b3c':'#767683',boxShadow:tab===id?'0 2px 8px rgba(0,6,102,0.08)':'none',transition:'all 0.2s' }}>{label}</button>
        ))}
      </div>

      {tab==='manual' ? (
        <>
          <Card>
            <div className="estimator-form-grid" style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1.25rem 1.5rem' }}>
              <FieldRow en={t('estimator.origin')} ar="نقطة الانطلاق" error={errors.origin}>
                <Inp placeholder="City or Country" value={form.origin} error={errors.origin} onChange={e=>setField('origin',e.target.value)}/>
              </FieldRow>
              <FieldRow en={t('estimator.destination')} ar="وجهة الشحن" error={errors.destination}>
                <Inp placeholder="City or Country" value={form.destination} error={errors.destination} onChange={e=>setField('destination',e.target.value)}/>
              </FieldRow>
              <FieldRow en={t('estimator.weight')} ar="الوزن الإجمالي" error={errors.weight}>
                <Inp type="number" placeholder="0.00" min="0.1" step="0.1" value={form.weight} error={errors.weight} onChange={e=>setField('weight',e.target.value)}/>
              </FieldRow>
              <FieldRow en={t('estimator.packageType')} ar="نوع الشحنة">
                <Sel value={form.packageType} onChange={e=>setField('packageType',e.target.value)}>
                  {PACKAGE_TYPES.map(p=><option key={p.value} value={p.value}>{t(`estimator.${p.value}`)}</option>)}
                </Sel>
              </FieldRow>
            </div>
            <div style={{ marginTop:'1.25rem' }}>
              <FieldRow en={t('estimator.dimensions')} ar="الأبعاد بالسنتيمتر">
                <div className="estimator-dim-grid" style={{ display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:10,marginTop:2 }}>
                  {[['length','Length'],['width','Width'],['height','Height']].map(([k,ph])=>(
                    <Inp key={k} type="number" placeholder={ph} min="0" value={form[k]} onChange={e=>setField(k,e.target.value)}/>
                  ))}
                </div>
              </FieldRow>
              {hasDims && <p style={{ fontSize:12,color:'#767683',marginTop:7 }}>Dim weight: <strong style={{ color:'#000666' }}>{dimW.toFixed(2)} kg</strong>{dimApply&&<span style={{ color:'#785900',fontWeight:700 }}> — DIM applies</span>}</p>}
            </div>
          </Card>
          <Card>
            <label style={{ fontSize:10,fontWeight:700,textTransform:'uppercase',letterSpacing:'1.5px',color:'#454652',display:'block',marginBottom:12 }}>{t('estimator.serviceType')} — نوع الخدمة</label>
            <div className="estimator-service-grid" style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10 }}>
              {Object.entries(SERVICE_INFO).map(([key,info])=>(
                <label key={key} style={{ cursor:'pointer' }}>
                  <input type="radio" name="service" value={key} checked={form.service===key} onChange={()=>setField('service',key)} style={{ position:'absolute',opacity:0,pointerEvents:'none' }}/>
                  <div style={{ display:'flex',flexDirection:'column',alignItems:'center',gap:5,padding:'13px 8px',borderRadius:10,textAlign:'center',border:`2px solid ${form.service===key?'#000666':'#e8e8ea'}`,background:form.service===key?'#f3f3f5':'white',transition:'all 0.2s' }}>
                    <Icon name={info.icon} size={22} color={form.service===key?'#000666':'#767683'}/>
                    <span style={{ fontSize:11,fontWeight:700,color:'#000666',textTransform:'uppercase',letterSpacing:'0.8px' }}>{t(`service.${key}`)}</span>
                    <span style={{ fontSize:10,color:'#767683' }}>{info.days}</span>
                  </div>
                </label>
              ))}
            </div>
          </Card>
        </>
      ) : (
        <Card>
          <div onClick={()=>fileRef.current.click()} onDrop={onDrop} onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)}
            style={{ border:`2px dashed ${drag?'#000666':(fileState&&!fileState.error)?'#1a6b3c':'#c6c5d4'}`,borderRadius:12,padding:'2.5rem 1.5rem',textAlign:'center',cursor:'pointer',background:drag?'#f0f0ff':(fileState&&!fileState.error)?'#d6f0e3':'#f3f3f5',transition:'all 0.2s' }}>
            <input type="file" ref={fileRef} accept=".csv,.json,.txt" onChange={e=>{handleFile(e.target.files[0]);e.target.value=''}} style={{ display:'none' }}/>
            {fileState&&!fileState.error ? (
              <><div style={{ fontSize:32,marginBottom:10 }}>✅</div><div style={{ fontSize:15,fontWeight:700,color:'#1a6b3c',marginBottom:4 }}>{fileState.name}</div><div style={{ fontSize:12,color:'#454652' }}>{fileState.rowCount} rows · {fileState.size} KB — auto-filled from row 1</div></>
            ) : (
              <><div style={{ fontSize:32,marginBottom:10 }}>📁</div><div style={{ fontSize:14,fontWeight:700,color:'#000666',marginBottom:6 }}>Drop CSV or JSON here</div><div style={{ fontSize:12,color:'#454652' }}>First row auto-fills the form</div></>
            )}
          </div>
          {fileState?.error && <Alert type="error">{fileState.error}</Alert>}
          {fileState&&!fileState.error&&fileState.data?.length>0&&(
            <div style={{ overflowX:'auto',borderRadius:8,border:'1px solid #e8e8ea',marginTop:14 }}>
              <table style={{ width:'100%',borderCollapse:'collapse',fontSize:12 }}>
                <thead><tr>{fileState.headers.map(h=><th key={h} style={{ background:'#f3f3f5',padding:'8px 12px',textAlign:'left',fontSize:10,fontWeight:700,letterSpacing:'1.2px',textTransform:'uppercase',color:'#454652',whiteSpace:'nowrap' }}>{h}</th>)}</tr></thead>
                <tbody>{fileState.data.slice(0,5).map((row,i)=><tr key={i} style={{ borderTop:'1px solid #e8e8ea' }}>{fileState.headers.map(h=><td key={h} style={{ padding:'8px 12px',color:'#1a1c1d',fontWeight:500 }}>{row[h]||'—'}</td>)}</tr>)}</tbody>
              </table>
            </div>
          )}
          <p style={{ fontSize:11,color:'#767683',marginTop:12,lineHeight:1.7 }}><strong>Expected columns:</strong> origin, destination, weight, length, width, height</p>
        </Card>
      )}

      <button onClick={doCalculate} disabled={loading} style={{ width:'100%',padding:'15px',background:loading?'#1a237e':'#000666',color:'white',border:'none',borderRadius:10,fontSize:15,fontWeight:700,cursor:loading?'not-allowed':'pointer',fontFamily:'inherit',display:'flex',alignItems:'center',justifyContent:'center',gap:10,boxShadow:'0 8px 20px rgba(0,6,102,0.25)',transition:'all 0.2s',marginTop:'0.5rem' }}>
        {loading?<><span style={{ width:18,height:18,border:'2.5px solid rgba(255,255,255,0.3)',borderTopColor:'white',borderRadius:'50%',animation:'spin 0.7s linear infinite' }}/>{t('estimator.calculating')}</>:`→  ${t('estimator.calculate')}`}
      </button>
      {Object.values(errors).some(Boolean)&&<Alert type="error" style={{ marginTop:10 }}>Please fix the errors above.</Alert>}
    </div>
  )
}

/* ── RESULTS VIEW ────────────────────────── */
function ResultsView({ results, onBack, onBook }) {
  const { t } = useTranslation()
  const { calcs, warnings, params } = results
  const svc = SERVICE_INFO[params.service]

  return (                              
    <div className="fade-up">
      <button onClick={onBack} style={{ display:'flex',alignItems:'center',gap:8,padding:'8px 14px',background:'var(--bg-low)',border:'none',borderRadius:8,fontSize:13,fontWeight:600,color:'var(--primary)',cursor:'pointer',fontFamily:'inherit',marginBottom:'1.5rem' }}>
        <Icon name="arrow_back" size={16} color="#000666"/> {t('results.back')}
      </button>
      <div style={{ marginBottom:'1.25rem' }}>
        <div style={{ display:'flex',alignItems:'center',gap:8,marginBottom:6 }}>
          <span style={{ display:'inline-block',width:24,height:2,background:'#fdc003',borderRadius:2 }}/>
          <span style={{ fontSize:10,fontWeight:700,letterSpacing:'2px',textTransform:'uppercase',color:'var(--warn)' }}>{t('results.eyebrow')}</span>
        </div>
        <h1 style={{ fontSize:'clamp(24px,4vw,34px)',fontWeight:800,color:'var(--primary)',letterSpacing:'-0.5px',marginBottom:4 }}>{t('results.title')}</h1>
        <p style={{ fontSize:14,color:'var(--txt2)' }}><strong style={{ color:'var(--primary)' }}>{params.origin} → {params.destination}</strong> · {params.weight} kg · {svc?.label}</p>
      </div>
      {/* Summary strip */}
      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(110px,1fr))',gap:'0.75rem',background:'#000666',borderRadius:12,padding:'1.25rem 1.5rem',marginBottom:'1.25rem' }}>
        {[['Chargeable',`${calcs[0]?.result.chargeable??'—'} kg`],['DIM Weight',calcs[0]?.result.dimWeight>0?`${calcs[0].result.dimWeight} kg`:'N/A'],['Service',svc?.label],['Best Price',`$${calcs[0]?.result.price?.toFixed(2)??'—'}`,true],['Carriers',calcs.length]].map(([label,val,gold])=>(
          <div key={label}><span style={{ display:'block',fontSize:10,fontWeight:600,letterSpacing:'1.2px',textTransform:'uppercase',color:'rgba(255,255,255,0.55)',marginBottom:2 }}>{label}</span><span style={{ fontSize:15,fontWeight:700,color:gold?'#fdc003':'white' }}>{val}</span></div>
        ))}
      </div>
      {warnings.length>0&&<div style={{ marginBottom:'1rem' }}>{warnings.map((w,i)=><Alert key={i} type={w.type==='error'?'error':w.type==='warn'?'warn':'info'}>{w.msg}</Alert>)}</div>}
      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:'1rem' }}>
        {calcs.map((item,i)=>(
          <div key={item.carrier.id} className="fade-up" style={{ background:'var(--bg-card)',borderRadius:12,padding:'1.5rem',boxShadow:i===0?'0 8px 28px rgba(253,192,3,0.18)':'0 4px 16px rgba(26,35,126,0.06)',borderBottom:`3px solid ${i===0?'#fdc003':'transparent'}`,position:'relative',animationDelay:`${i*80}ms`,transition:'transform 0.2s,box-shadow 0.2s' }}
            onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-3px)';e.currentTarget.style.boxShadow='0 16px 36px rgba(26,35,126,0.12)'}}
            onMouseLeave={e=>{e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.boxShadow=i===0?'0 8px 28px rgba(253,192,3,0.18)':'0 4px 16px rgba(26,35,126,0.06)'}}>
            {i===0&&<div style={{ position:'absolute',top:12,right:12,background:'#fdc003',color:'#6c5000',fontSize:9,fontWeight:800,letterSpacing:'1.2px',textTransform:'uppercase',padding:'3px 8px',borderRadius:9999 }}>{t('results.bestBadge')}</div>}
            <div style={{ display:'flex',alignItems:'center',gap:10,marginBottom:'1rem' }}>
              <div style={{ width:40,height:40,borderRadius:10,background:item.carrier.color,color:'var(--txt-inv)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:800,flexShrink:0 }}>{item.carrier.short}</div>
              <div>
                <div style={{ fontSize:14,fontWeight:700,color:'var(--primary)' }}>{item.carrier.name}</div>
                <div style={{ fontSize:10,fontWeight:600,color:'var(--txt3)',textTransform:'uppercase',letterSpacing:'1px' }}>{t(`service.${params.service}`)}</div>
              </div>
            </div>
            <div style={{ display:'flex',alignItems:'baseline',gap:4,margin:'6px 0 1rem' }}>
              <span style={{ fontSize:30,fontWeight:900,color:'var(--primary)',letterSpacing:'-1px',lineHeight:1 }}>${item.result.price.toFixed(2)}</span>
              <span style={{ fontSize:12,color:'var(--txt3)',fontWeight:500 }}>USD</span>
              {item.result.isSurge&&<span style={{ fontSize:10,fontWeight:700,padding:'2px 7px',borderRadius:9999,background:'#fff3cd',color:'#856404',marginLeft:4 }}>⚡ {t('results.surge')}</span>}
            </div>
            <div style={{ display:'flex',flexDirection:'column',gap:7,marginBottom:'1rem' }}>
              {[['calendar_today',`${t('results.delivery')}: ${item.result.delivStr}`,true],['schedule',`${item.result.days} ${t('common.days')} transit`,false],['scale',`Chargeable: ${item.result.chargeable} kg${item.result.isDimApplied?' (DIM)':''}`,false]].map(([icon,label,bold])=>(
                <div key={icon} style={{ display:'flex',alignItems:'center',gap:8,fontSize:12 }}><Icon name={icon} size={14} color="#767683"/><span style={{ color:'var(--txt2)',fontWeight:bold?600:400 }}>{label}</span></div>
              ))}
            </div>
            <div style={{ display:'flex',flexWrap:'wrap',gap:4,marginBottom:'1rem' }}>
              {item.carrier.features.map(f=><span key={f} style={{ fontSize:10,fontWeight:600,padding:'2px 7px',borderRadius:9999,background:'var(--bg-low)',color:'var(--txt2)' }}>{f}</span>)}
            </div>
            <div style={{ borderTop:'1px solid #e8e8ea',paddingTop:'1rem' }}>
              <div style={{ display:'flex',alignItems:'center',gap:8,marginBottom:6 }}><span style={{ fontSize:10,fontWeight:700,textTransform:'uppercase',letterSpacing:'1px',color:'var(--txt3)',flex:1 }}>{t('results.accuracy')}</span><span style={{ fontSize:12,fontWeight:700,color:'var(--success)' }}>{item.carrier.accuracy}%</span></div>
              <div style={{ height:4,background:'var(--bg-high)',borderRadius:9999,overflow:'hidden' }}><div style={{ height:'100%',width:`${item.carrier.accuracy}%`,background:'#1a6b3c',borderRadius:9999 }}/></div>
            </div>
            <button onClick={()=>onBook({ carrier:item.carrier, result:item.result, params })}
              style={{ width:'100%',marginTop:'1rem',padding:'10px',background:i===0?'#000666':'transparent',color:i===0?'white':'#000666',border:'2px solid #000666',borderRadius:8,fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:'inherit',transition:'all 0.2s' }}
              onMouseEnter={e=>{if(i!==0){e.currentTarget.style.background='#000666';e.currentTarget.style.color='white'}}}
              onMouseLeave={e=>{if(i!==0){e.currentTarget.style.background='transparent';e.currentTarget.style.color='#000666'}}}>
              {t('results.book')} {item.carrier.name} →
            </button>
          </div>
        ))}
      </div>
      <div style={{ background:'var(--bg-low)',borderRadius:12,padding:'1.25rem 1.5rem',marginTop:'1.5rem',display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:12 }}>
        <p style={{ fontSize:12,color:'var(--txt2)',lineHeight:1.7,maxWidth:480 }}>Estimates subject to final weighing. Prices exclude regional duties and hazmat fees.</p>
        <button onClick={onBack} style={{ padding:'9px 16px',background:'var(--bg-card)',border:'none',borderRadius:8,fontSize:13,fontWeight:600,color:'var(--primary)',cursor:'pointer',fontFamily:'inherit',boxShadow:'0 2px 8px rgba(26,35,126,0.08)' }}>🔄 {t('results.newEstimate')}</button>
      </div>
    </div>
  )
}

/* ── BOOKING CONFIRM ─────────────────────── */
function BookingConfirm({ booking, onCancel, onConfirm }) {
  const { t } = useTranslation()
  const [loading, setLoading] = useState(false)
  const { carrier, result, params } = booking

  const doConfirm = async () => {
    setLoading(true)
    await new Promise(r => setTimeout(r, 800))
    const trackNum = generateTrackingNumber()
    setLoading(false)
    onConfirm(trackNum)
  }

  const rows = [
    [t('booking.carrier'), carrier.name],
    [t('booking.route'), `${params.origin} → ${params.destination}`],
    [t('booking.weight'), `${result.chargeable} kg (chargeable)`],
    [t('booking.service'), params.service],
    [t('booking.delivery'), result.delivStr],
  ]

  return (
    <div className="fade-up">
      <button onClick={onCancel} style={{ display:'flex',alignItems:'center',gap:8,padding:'8px 14px',background:'#f3f3f5',border:'none',borderRadius:8,fontSize:13,fontWeight:600,color:'#000666',cursor:'pointer',fontFamily:'inherit',marginBottom:'1.5rem' }}>
        <Icon name="arrow_back" size={16} color="#000666"/> {t('booking.cancel')}
      </button>
      <div style={{ marginBottom:'1.5rem' }}>
        <h1 style={{ fontSize:'clamp(24px,4vw,34px)',fontWeight:800,color:'#000666',letterSpacing:'-0.5px',marginBottom:4 }}>{t('booking.title')}</h1>
        <p style={{ fontSize:14,color:'#454652' }}>{t('booking.subtitle')}</p>
      </div>
      <Card>
        <div style={{ display:'flex',alignItems:'center',gap:14,padding:'1rem',background:'#f3f3f5',borderRadius:10,marginBottom:'1.5rem' }}>
          <div style={{ width:48,height:48,borderRadius:12,background:carrier.color,color:'white',display:'flex',alignItems:'center',justifyContent:'center',fontSize:14,fontWeight:800 }}>{carrier.short}</div>
          <div><div style={{ fontSize:16,fontWeight:700,color:'#000666' }}>{carrier.name}</div><div style={{ fontSize:12,color:'#767683' }}>{carrier.features[0]}</div></div>
        </div>
        <table style={{ width:'100%',borderCollapse:'collapse' }}>
          {rows.map(([label, val]) => (
            <tr key={label} style={{ borderBottom:'1px solid #f3f3f5' }}>
              <td style={{ padding:'12px 4px',fontSize:13,color:'#767683',width:'40%' }}>{label}</td>
              <td style={{ padding:'12px 4px',fontSize:13,fontWeight:600,color:'#1a1c1d' }}>{val}</td>
            </tr>
          ))}
        </table>
        <div style={{ marginTop:'1.25rem',padding:'1.25rem',background:'#000666',borderRadius:10,display:'flex',justifyContent:'space-between',alignItems:'center' }}>
          <div><span style={{ fontSize:12,color:'rgba(255,255,255,0.6)',display:'block',marginBottom:2 }}>{t('booking.price')}</span><span style={{ fontSize:32,fontWeight:900,color:'white',letterSpacing:'-1px' }}>${result.price.toFixed(2)}</span><span style={{ fontSize:13,color:'rgba(255,255,255,0.7)',marginLeft:6 }}>USD</span></div>
          <Icon name="verified" size={40} color="#fdc003" fill={1}/>
        </div>
      </Card>
      <p style={{ fontSize:12,color:'#767683',marginBottom:'1rem',lineHeight:1.7 }}>{t('booking.disclaimer')}</p>
      <div className="booking-actions" style={{ display:'flex',gap:10 }}>
        <button onClick={onCancel} style={{ flex:1,padding:'13px',background:'white',border:'2px solid #e8e8ea',borderRadius:10,fontSize:14,fontWeight:700,color:'#454652',cursor:'pointer',fontFamily:'inherit' }}>{t('booking.cancel')}</button>
        <button onClick={doConfirm} disabled={loading} style={{ flex:2,padding:'13px',background:loading?'#1a237e':'#000666',color:'white',border:'none',borderRadius:10,fontSize:14,fontWeight:700,cursor:loading?'not-allowed':'pointer',fontFamily:'inherit',display:'flex',alignItems:'center',justifyContent:'center',gap:10,boxShadow:'0 8px 20px rgba(0,6,102,0.25)',transition:'all 0.2s' }}>
          {loading?<><span style={{ width:16,height:16,border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'white',borderRadius:'50%',animation:'spin 0.7s linear infinite' }}/> Processing...</>:<>{t('booking.confirm')} <Icon name="arrow_forward" size={16} color="white"/></>}
        </button>
      </div>
    </div>
  )
}

/* ── BOOKING SUCCESS ─────────────────────── */
function BookingSuccess({ trackingNumber, booking, onHome }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  return (
    <div className="fade-up" style={{ textAlign:'center',padding:'2rem 0' }}>
      <div style={{ width:80,height:80,borderRadius:'50%',background:'#d6f0e3',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 1.5rem' }}>
        <Icon name="check_circle" size={44} color="#1a6b3c" fill={1}/>
      </div>
      <h1 style={{ fontSize:30,fontWeight:800,color:'#000666',marginBottom:8 }}>{t('booking.successTitle')}</h1>
      <p style={{ fontSize:15,color:'#454652',marginBottom:'2rem' }}>{t('booking.successSub')}</p>
      <div style={{ background:'#000666',borderRadius:12,padding:'1.5rem',display:'inline-block',marginBottom:'2rem',minWidth:280 }}>
        <span style={{ display:'block',fontSize:10,fontWeight:700,letterSpacing:'2px',textTransform:'uppercase',color:'rgba(255,255,255,0.6)',marginBottom:8 }}>{t('booking.trackingNum')}</span>
        <span style={{ fontSize:28,fontWeight:900,color:'#fdc003',letterSpacing:2,fontFamily:'monospace' }}>{trackingNumber}</span>
      </div>
      <div style={{ display:'flex',gap:12,justifyContent:'center',flexWrap:'wrap' }}>
        <button onClick={()=>navigate('/track',{ state:{ trackingNumber }})} style={{ padding:'13px 24px',background:'#000666',color:'white',border:'none',borderRadius:10,fontSize:14,fontWeight:700,cursor:'pointer',fontFamily:'inherit',boxShadow:'0 8px 20px rgba(0,6,102,0.25)' }}>
          {t('booking.trackNow')} →
        </button>
        <button onClick={onHome} style={{ padding:'13px 24px',background:'white',border:'2px solid #e8e8ea',borderRadius:10,fontSize:14,fontWeight:700,color:'#454652',cursor:'pointer',fontFamily:'inherit' }}>
          {t('booking.backHome')}
        </button>
      </div>
    </div>
  )
}
/* ── ESTIMATOR PAGE (orchestrator) ────────── */
export function EstimatorPage() {
  const { addNotif } = useNotifications()
  const [screen, setScreen] = useState('form')   // form | results | booking | success
  const [results, setResults] = useState(null)
  const [booking, setBooking] = useState(null)
  const [trackNum, setTrackNum] = useState('')

  const handleConfirm = (tn) => {
    setTrackNum(tn)
    setScreen('success')
    addNotif({ type:'new', shipment: tn, time: new Date().toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'}) })
    // save to history
    try {
      const h = JSON.parse(localStorage.getItem('le_bookings')||'[]')
      h.unshift({ trackingNumber:tn, ...booking.params, carrier:booking.carrier.name, price:booking.result.price, timestamp:new Date().toISOString() })
      localStorage.setItem('le_bookings', JSON.stringify(h.slice(0,50)))
    } catch {}
  }

  if (screen==='success') 
    return <BookingSuccess trackingNumber={trackNum} booking={booking} onHome={()=>setScreen('form')}/>
  if (screen==='booking') 
    return <BookingConfirm booking={booking} onCancel={()=>setScreen('results')} onConfirm={handleConfirm}/>
  if (screen==='results') 
    return <ResultsView results={results} onBack={()=>setScreen('form')} onBook={(b)=>{ setBooking(b); setScreen('booking') }}/>
  return <EstimatorForm onResults={(r)=>{ setResults(r); setScreen('results') }}/>
}
