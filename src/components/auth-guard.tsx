'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useUser } from '@/hooks/useUser'
import { Loader2 } from 'lucide-react'

interface AuthGuardProps {
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function AuthGuard({ children, fallback }: AuthGuardProps) {
  const { user, loading } = useUser()
  const router = useRouter()
  const [devMode, setDevMode] = useState(false)

  useEffect(() => {
    // Vérifier le mode dev côté client
    if (typeof window !== 'undefined') {
      const isDevMode = localStorage.getItem('conseilIA-dev-mode') === 'true'
      setDevMode(isDevMode)
      
      // En mode dev, on laisse passer
      if (isDevMode) {
        return
      }
    }
    
    // Si pas en mode dev et pas d'utilisateur après le chargement, rediriger
    if (!loading && !user && !devMode) {
      router.push('/auth/login')
    }
  }, [user, loading, router, devMode])

  // Affichage pendant le chargement
  if (loading) {
    return fallback || (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    )
  }

  // En mode dev ou avec utilisateur authentifié, afficher le contenu
  if (devMode || user) {
    return <>{children}</>
  }

  // Par défaut, afficher le fallback
  return fallback || (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-gray-600">Redirection en cours...</p>
      </div>
    </div>
  )
}
