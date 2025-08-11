'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  Plus, 
  Search, 
  Edit, 
  Copy, 
  Trash2, 
  Eye,
  FileText,
  Calendar,
  Users
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Questionnaire, Sector } from '@/types/database'
import Link from 'next/link'
import { toast } from 'sonner'

export default function QuestionnairesPage() {
  const [questionnaires, setQuestionnaires] = useState<(Questionnaire & { sector?: Sector })[]>([])
  const [sectors, setSectors] = useState<Sector[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const supabase = createClient()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      
      // Charger les questionnaires avec les secteurs
      const { data: questionnairesData, error: questionnairesError } = await supabase
        .from('questionnaires')
        .select(`
          *,
          sector:sectors(*)
        `)
        .order('created_at', { ascending: false })

      if (questionnairesError) throw questionnairesError

      // Charger les secteurs
      const { data: sectorsData, error: sectorsError } = await supabase
        .from('sectors')
        .select('*')
        .eq('is_active', true)
        .order('name')

      if (sectorsError) throw sectorsError

      setQuestionnaires(questionnairesData || [])
      setSectors(sectorsData || [])
    } catch (error) {
      console.error('Erreur lors du chargement:', error)
      toast.error('Erreur lors du chargement des données')
    } finally {
      setLoading(false)
    }
  }

  const duplicateQuestionnaire = async (questionnaire: Questionnaire) => {
    try {
      const { data, error } = await supabase
        .from('questionnaires')
        .insert({
          title: `${questionnaire.title} (Copie)`,
          description: questionnaire.description,
          sector_id: questionnaire.sector_id,
          version: '1.0',
          is_active: false,
          created_by: questionnaire.created_by
        })
        .select()
        .single()

      if (error) throw error

      toast.success('Questionnaire dupliqué avec succès')
      loadData()
    } catch (error) {
      console.error('Erreur lors de la duplication:', error)
      toast.error('Erreur lors de la duplication')
    }
  }

  const toggleActive = async (id: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('questionnaires')
        .update({ is_active: !isActive })
        .eq('id', id)

      if (error) throw error

      toast.success(`Questionnaire ${!isActive ? 'activé' : 'désactivé'}`)
      loadData()
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error)
      toast.error('Erreur lors de la mise à jour')
    }
  }

  const deleteQuestionnaire = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce questionnaire ?')) {
      return
    }

    try {
      const { error } = await supabase
        .from('questionnaires')
        .delete()
        .eq('id', id)

      if (error) throw error

      toast.success('Questionnaire supprimé')
      loadData()
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
      toast.error('Erreur lors de la suppression')
    }
  }

  const filteredQuestionnaires = questionnaires.filter(q =>
    q.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.sector?.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Questionnaires</h1>
        </div>
        <div className="grid gap-4">
          {[1, 2, 3].map(i => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Questionnaires</h1>
          <p className="text-gray-600">
            Gérez vos questionnaires de diagnostic
          </p>
        </div>
        <Link href="/dashboard/questionnaires/create">
          <Button className="w-full sm:w-auto">
            <Plus className="w-4 h-4 mr-2" />
            Nouveau questionnaire
          </Button>
        </Link>
      </div>

      {/* Barre de recherche */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <Input
          placeholder="Rechercher un questionnaire..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total</p>
                <p className="text-2xl font-bold">{questionnaires.length}</p>
              </div>
              <FileText className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Actifs</p>
                <p className="text-2xl font-bold text-green-600">
                  {questionnaires.filter(q => q.is_active).length}
                </p>
              </div>
              <Eye className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Secteurs</p>
                <p className="text-2xl font-bold">{sectors.length}</p>
              </div>
              <Users className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Créés ce mois</p>
                <p className="text-2xl font-bold text-blue-600">
                  {questionnaires.filter(q => {
                    const created = new Date(q.created_at)
                    const now = new Date()
                    return created.getMonth() === now.getMonth() && 
                           created.getFullYear() === now.getFullYear()
                  }).length}
                </p>
              </div>
              <Calendar className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Liste des questionnaires */}
      <div className="grid gap-4">
        {filteredQuestionnaires.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Aucun questionnaire trouvé</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm 
                  ? 'Aucun questionnaire ne correspond à votre recherche.'
                  : 'Commencez par créer votre premier questionnaire.'
                }
              </p>
              {!searchTerm && (
                <Link href="/dashboard/questionnaires/create">
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Créer un questionnaire
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          filteredQuestionnaires.map((questionnaire) => (
            <Card key={questionnaire.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                  <div className="flex-1">
                    <CardTitle className="text-lg mb-2">
                      {questionnaire.title}
                    </CardTitle>
                    {questionnaire.description && (
                      <p className="text-gray-600 text-sm">
                        {questionnaire.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={questionnaire.is_active ? "default" : "secondary"}>
                      {questionnaire.is_active ? 'Actif' : 'Inactif'}
                    </Badge>
                    {questionnaire.sector && (
                      <Badge variant="outline">
                        {questionnaire.sector.name}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="pt-0">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span>Version {questionnaire.version}</span>
                    <span>
                      Créé le {new Date(questionnaire.created_at).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Link href={`/dashboard/questionnaires/${questionnaire.id}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4 mr-1" />
                        Voir
                      </Button>
                    </Link>
                    
                    <Link href={`/dashboard/questionnaires/${questionnaire.id}/edit`}>
                      <Button variant="outline" size="sm">
                        <Edit className="w-4 h-4 mr-1" />
                        Modifier
                      </Button>
                    </Link>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => duplicateQuestionnaire(questionnaire)}
                    >
                      <Copy className="w-4 h-4 mr-1" />
                      Dupliquer
                    </Button>
                    
                    <Button
                      variant={questionnaire.is_active ? "outline" : "default"}
                      size="sm"
                      onClick={() => toggleActive(questionnaire.id, questionnaire.is_active)}
                    >
                      {questionnaire.is_active ? 'Désactiver' : 'Activer'}
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteQuestionnaire(questionnaire.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
