import { CARRIERS, REGION_MAP, DISTANCE_MATRIX, SERVICE_MULTIPLIERS } from '../data/carriers.js'

export function getRegion(loc) {
  if (!loc) return 'other'
  const l = loc.toLowerCase().trim()
  for (const [k,v] of Object.entries(REGION_MAP)) { if (l.includes(k)) return v }
  return 'other'
}

export function getDistanceFactor(origin, dest) {
  const r1 = getRegion(origin), r2 = getRegion(dest)
  return DISTANCE_MATRIX[`${r1}_${r2}`] || DISTANCE_MATRIX[`${r2}_${r1}`] || 1.5
}

export function calcDimWeight(l, w, h) {
  const fl=parseFloat(l)||0, fw=parseFloat(w)||0, fh=parseFloat(h)||0
  if (!fl||!fw||!fh) return 0
  return (fl*fw*fh)/5000
}

export function calcShipping(carrier, params) {
  const { origin, destination, weight, length, width, height, service } = params
  const actual    = parseFloat(weight)||0
  const dimW      = calcDimWeight(length, width, height)
  const chargeable= Math.max(actual, dimW)
  const distFactor= getDistanceFactor(origin, destination)
  const svcMult   = SERVICE_MULTIPLIERS[service]||1
  const raw       = (carrier.baseRate + chargeable*carrier.perKg) * svcMult * distFactor * carrier.surgeMultiplier
  const price     = Math.round(raw*100)/100
  const days      = carrier.transitDays[service]||5
  const delivery  = new Date()
  delivery.setDate(delivery.getDate()+days+1)
  const delivStr  = delivery.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'})
  const surgeAmt  = Math.round((raw - raw/carrier.surgeMultiplier)*100)/100
  return {
    price, chargeable:Math.round(chargeable*10)/10,
    dimWeight:Math.round(dimW*10)/10, actualWeight:Math.round(actual*10)/10,
    days, delivStr, distFactor:Math.round(distFactor*100)/100,
    isSurge:carrier.surgeMultiplier>1.1, surgeAmt,
    isDimApplied:dimW>actual&&dimW>0, isOverweight:actual>carrier.maxWeight,
    regionKnown:getRegion(origin)!=='other'&&getRegion(destination)!=='other',
  }
}

export function runEstimation(params) {
  const results = CARRIERS
    .map(c => ({ carrier:c, result:calcShipping(c,params) }))
    .filter(x => !x.result.isOverweight)
    .sort((a,b) => a.result.price-b.result.price)
  const warnings = []
  const hasDims = params.length&&params.width&&params.height
  if (!hasDims)          warnings.push({type:'info', msg:'Dimensions not provided — actual weight used.'})
  if ((parseFloat(params.weight)||0)>500) warnings.push({type:'warn', msg:'Heavy shipment (>500 kg). Extra handling fees may apply.'})
  if (!results[0]?.result.regionKnown)    warnings.push({type:'warn', msg:'Route not fully recognized — using average distance factor.'})
  if (results.some(r=>r.result.isSurge))  warnings.push({type:'info', msg:'Peak season surcharge active on some carriers.'})
  if (!results.length)   warnings.push({type:'error',msg:'No carriers available for this weight.'})
  return { results, warnings }
}

export function generateTrackingNumber() {
  const prefixes = ['LX','GL','EX','PX']
  const prefix = prefixes[Math.floor(Math.random()*prefixes.length)]
  const num = Math.floor(1000+Math.random()*9000)
  const suffixes = ['NY','DXB','LHR','FRA','SIN','CAI','RUH']
  const suffix = suffixes[Math.floor(Math.random()*suffixes.length)]
  return `${prefix}-${num}-${suffix}`
}
