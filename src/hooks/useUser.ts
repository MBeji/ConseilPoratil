import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { User } from '@/types/database'

export function useUser() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    // Vérifier si le mode dev est activé
    const isDevMode = typeof window !== 'undefined' && localStorage.getItem('conseilIA-dev-mode') === 'true'
    
    if (isDevMode) {
      // Utilisateur factice pour le mode développement
      const devUser: User = {
        id: 'dev-user-id',
        email: 'dev@conseilopra.com',
        role: 'consultant',
        full_name: 'Développeur Test',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      setUser(devUser)
      setLoading(false)
      return
    }

    // Récupérer l'utilisateur actuel
    const getCurrentUser = async () => {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser()
        
        if (authUser) {
          const { data: userData, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', authUser.id)
            .single()

          if (error) {
            console.error('Erreur lors de la récupération de l\'utilisateur:', error)
          } else {
            setUser(userData)
          }
        }
      } catch (error) {
        console.error('Erreur lors de la récupération de l\'utilisateur:', error)
      } finally {
        setLoading(false)
      }
    }

    getCurrentUser()

    // Écouter les changements d'authentification
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          const { data: userData, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', session.user.id)
            .single()

          if (!error && userData) {
            setUser(userData)
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(null)
        }
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [supabase])

  return { user, loading }
}
