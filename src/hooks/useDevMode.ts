import { useState, useEffect } from 'react'

export function useDevMode() {
  const [devMode, setDevMode] = useState(false)

  useEffect(() => {
    // Vérifier si le mode dev est activé dans le localStorage
    const savedDevMode = localStorage.getItem('conseilIA-dev-mode')
    setDevMode(savedDevMode === 'true')
  }, [])

  const toggleDevMode = () => {
    const newDevMode = !devMode
    setDevMode(newDevMode)
    localStorage.setItem('conseilIA-dev-mode', newDevMode.toString())
    
    // Recharger la page pour appliquer les changements
    window.location.reload()
  }

  const enableDevMode = () => {
    setDevMode(true)
    localStorage.setItem('conseilIA-dev-mode', 'true')
    window.location.reload()
  }

  const disableDevMode = () => {
    setDevMode(false)
    localStorage.setItem('conseilIA-dev-mode', 'false')
    window.location.reload()
  }

  return {
    devMode,
    toggleDevMode,
    enableDevMode,
    disableDevMode
  }
}
