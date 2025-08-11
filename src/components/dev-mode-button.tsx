'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Settings, Users, LogOut, LayoutDashboard, FileText } from 'lucide-react'
import { useDevMode } from '@/hooks/useDevMode'

export function DevModeButton() {
  const { devMode, toggleDevMode } = useDevMode()

  if (typeof window === 'undefined') return null

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {devMode && (
        <div className="mb-2">
          <Badge variant="destructive" className="animate-pulse">
            MODE DEV ACTIF
          </Badge>
        </div>
      )}
      
      <div className="flex flex-col gap-2">
        <Button
          onClick={toggleDevMode}
          variant={devMode ? "destructive" : "secondary"}
          size="sm"
          className="shadow-lg"
        >
          <Settings className="h-4 w-4 mr-2" />
          {devMode ? 'Désactiver Dev' : 'Mode Dev'}
        </Button>
        
        {devMode && (
          <div className="bg-white border border-gray-200 rounded-lg p-3 shadow-lg max-w-xs">
            <div className="text-xs text-gray-600 mb-2">Mode Développement :</div>
            <div className="flex items-center gap-2 text-xs">
              <Users className="h-3 w-3" />
              <span>Connecté en tant que : <strong>Développeur Test</strong></span>
            </div>
            <div className="flex items-center gap-2 text-xs mt-1">
              <LogOut className="h-3 w-3" />
              <span>Auth Supabase : <strong>Contournée</strong></span>
            </div>
            <div className="mt-2 text-xs text-orange-600">
              ⚠️ Données de test uniquement
            </div>
            
            <div className="mt-3 pt-2 border-t border-gray-200">
              <div className="text-xs text-gray-600 mb-2">Accès direct :</div>
              <div className="flex flex-col gap-1">
                <Link href="/dashboard">
                  <Button size="sm" variant="outline" className="w-full text-xs">
                    <LayoutDashboard className="h-3 w-3 mr-1" />
                    Dashboard Admin
                  </Button>
                </Link>
                <Link href="/consultant/questionnaires">
                  <Button size="sm" variant="outline" className="w-full text-xs">
                    <FileText className="h-3 w-3 mr-1" />
                    Questionnaires
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
