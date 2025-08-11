'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useDevMode } from '@/hooks/useDevMode'

interface DevModeWrapperProps {
  children: React.ReactNode
}

export function DevModeWrapper({ children }: DevModeWrapperProps) {
  const router = useRouter()
  
  useEffect(() => {
    // Vérifier si on est sur une route protégée et en mode dev
    const isDevMode = localStorage.getItem('conseilIA-dev-mode') === 'true'
    const currentPath = window.location.pathname
    const isProtectedRoute = ['/dashboard', '/consultant', '/admin'].some(path => 
      currentPath.startsWith(path)
    )
    
    // Si on est en mode dev et sur une route protégée sans être passé par l'auth,
    // on peut continuer normalement
    if (isDevMode && isProtectedRoute) {
      // Mode dev actif, on laisse passer
      console.log('🔧 Mode développement actif - Authentification contournée')
    }
  }, [router])

  return <>{children}</>
}
