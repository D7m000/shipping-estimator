function splitCSV(line) {
  const res=[]; let cur='', inQ=false
  for (let i=0;i<line.length;i++) {
    const c=line[i]
    if (c==='"'){if(inQ&&line[i+1]==='"'){cur+='"';i++}else inQ=!inQ}
    else if(c===','&&!inQ){res.push(cur);cur=''}
    else cur+=c
  }
  res.push(cur); return res
}
export function parseCSV(text) {
  const lines=text.replace(/^\uFEFF/,'').trim().split(/\r?\n/).filter(l=>l.trim())
  if(!lines.length) return{data:[],headers:[],errors:['File is empty']}
  const headers=splitCSV(lines[0]).map(h=>h.trim())
  const data=[],errors=[]
  for(let i=1;i<lines.length;i++){
    const vals=splitCSV(lines[i])
    if(vals.length!==headers.length){errors.push(`Row ${i+1}: column mismatch`);continue}
    const row={};headers.forEach((h,j)=>{row[h]=vals[j]?.trim()??''});data.push(row)
  }
  return{data,headers,errors}
}
export function parseJSON(text) {
  try{
    const p=JSON.parse(text)
    const arr=Array.isArray(p)?p:(p.shipments||p.data)??(typeof p==='object'?[p]:[])
    const headers=arr.length?Object.keys(arr[0]):[]
    return{data:arr.map(r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,String(v??'')]))),headers,errors:[]}
  }catch(e){return{data:[],headers:[],errors:[`Invalid JSON: ${e.message}`]}}
}
function mapRow(row){
  const get=(...keys)=>{for(const k of keys){const v=row[k]||row[k.toLowerCase()]||row[k.toUpperCase()];if(v!==undefined&&v!=='')return String(v)}return''}
  return{origin:get('origin','from','Origin','From'),destination:get('destination','to','Destination','To'),weight:get('weight','Weight','gross_weight'),length:get('length','Length','l','L'),width:get('width','Width','w','W'),height:get('height','Height','h','H')}
}
function validate(data,headers){
  const warnings=[],lh=headers.map(h=>h.toLowerCase())
  const missing=['origin','destination','weight'].filter(f=>!lh.some(h=>h.includes(f)))
  if(missing.length)warnings.push(`Recommended columns missing: ${missing.join(', ')}`)
  const heavy=data.filter(r=>parseFloat(r.weight||r.Weight||0)>1000)
  if(heavy.length)warnings.push(`${heavy.length} row(s) exceed 1000 kg limit`)
  return warnings
}
export async function readFile(file){
  return new Promise((resolve,reject)=>{
    const ext=file.name.split('.').pop().toLowerCase()
    if(!['csv','json','txt'].includes(ext)){reject(new Error(`Unsupported format ".${ext}". Use CSV or JSON.`));return}
    const reader=new FileReader()
    reader.onerror=()=>reject(new Error('Failed to read file'))
    reader.onload=e=>{
      const text=e.target.result
      const parsed=ext==='json'?parseJSON(text):parseCSV(text)
      const warnings=validate(parsed.data,parsed.headers)
      const autoFill=parsed.data.length?mapRow(parsed.data[0]):{}
      resolve({...parsed,warnings,autoFill,name:file.name,size:(file.size/1024).toFixed(1),rowCount:parsed.data.length})
    }
    reader.readAsText(file)
  })
}
