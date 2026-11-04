import { useCallback, useEffect, useState } from 'react'
import { api } from './api.js'

// Loads an API path. Reloading keeps the old data on screen until the new data arrives.
export function useApi(path) {
  const [state, setState] = useState({ path, data: null, error: null })
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setState((current) => ({
      path,
      data: current.path === path ? current.data : null,
      error: null,
    }))
    api(path, { signal: controller.signal })
      .then((data) => setState({ path, data, error: null }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ path, data: null, error })
      })
    return () => controller.abort()
  }, [path, reloadCount])

  const reload = useCallback(() => setReloadCount((count) => count + 1), [])
  return { data: state.path === path ? state.data : null, error: state.error, reload }
}

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Campus Pool` : 'Campus Pool'
  }, [title])
}

// After a failed submit, moves focus to the first field that needs fixing.
export function useFocusFirstError(formRef, errors) {
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      formRef.current?.querySelector('[aria-invalid="true"]')?.focus()
    }
  }, [formRef, errors])
}
