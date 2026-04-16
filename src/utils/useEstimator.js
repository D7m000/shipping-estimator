import { useState, useCallback } from 'react'
import { runEstimation } from './calculator.js'
import { readFile } from './fileParser.js'

const INIT = { origin:'', destination:'', weight:'', length:'', width:'', height:'', service:'standard', packageType:'box' }

export function useEstimator() {
  const [form,      setFormState] = useState(INIT)
  const [errors,    setErrors]    = useState({})
  const [fileState, setFileState] = useState(null)
  const [results,   setResults]   = useState(null)
  const [loading,   setLoading]   = useState(false)

  const setField = useCallback((key, value) => {
    setFormState(f => ({ ...f, [key]: value }))
    setErrors(e => ({ ...e, [key]: undefined }))
  }, [])

  const validate = useCallback((f) => {
    const e = {}
    if (!f.origin.trim())       e.origin      = 'Origin is required'
    if (!f.destination.trim())  e.destination = 'Destination is required'
    if (!f.weight || parseFloat(f.weight)<=0) e.weight = 'Valid weight required'
    else if (parseFloat(f.weight)>2000)       e.weight = 'Max 2,000 kg per shipment'
    setErrors(e); return Object.keys(e).length === 0
  }, [])

  const calculate = useCallback(() => {
    if (!validate(form)) return null
    setLoading(true)
    return new Promise(resolve => {
      setTimeout(() => {
        const { results: calcs, warnings } = runEstimation(form)
        const res = { calcs, warnings, params: { ...form }, timestamp: new Date() }
        setResults(res)
        setLoading(false)
        // حفظ في السجل المحلي
        try {
          const history = JSON.parse(localStorage.getItem('le_history') || '[]')
          history.unshift({ id: Date.now(), ...form, timestamp: new Date().toISOString(), bestPrice: calcs[0]?.result.price })
          localStorage.setItem('le_history', JSON.stringify(history.slice(0, 50)))
        } catch {}
        resolve(res)
      }, 700)
    })
  }, [form, validate])

  const handleFile = useCallback(async (file) => {
    if (!file) return
    setFileState({ loading: true })
    try {
      const parsed = await readFile(file)
      setFileState(parsed)
      if (parsed.autoFill) {
        setFormState(f => ({ ...f, ...Object.fromEntries(Object.entries(parsed.autoFill).filter(([,v])=>v!=='')) }))
      }
    } catch (err) { setFileState({ error: err.message }) }
  }, [])

  const reset = useCallback(() => {
    setFormState(INIT); setErrors({}); setFileState(null); setResults(null)
  }, [])

  return { form, errors, fileState, results, loading, setField, calculate, handleFile, reset }
}
