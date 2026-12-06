import { useState, useEffect, useCallback, useRef } from 'react'

export function useAsync(asyncFn) {
  const fnRef = useRef(asyncFn)

  useEffect(() => {
    fnRef.current = asyncFn
  }, [asyncFn])

  const [state, setState] = useState({ data: null, loading: true, error: null })

  const execute = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const result = await fnRef.current()
      setState({ data: result, loading: false, error: null })
    } catch (err) {
      setState({
        data: null,
        loading: false,
        error: err.message || 'Something went wrong',
      })
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.resolve()
      .then(() => fnRef.current())
      .then((result) => {
        if (active) setState({ data: result, loading: false, error: null })
      })
      .catch((err) => {
        if (active) {
          setState({
            data: null,
            loading: false,
            error: err.message || 'Something went wrong',
          })
        }
      })
    return () => {
      active = false
    }
  }, [])

  return { ...state, refetch: execute }
}

export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

export function useIntersection(callback, threshold = 0.1) {
  const ref = useRef(null)
  const cbRef = useRef(callback)

  useEffect(() => {
    cbRef.current = callback
  }, [callback])

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) cbRef.current()
      },
      { threshold },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [threshold])

  return ref
}
