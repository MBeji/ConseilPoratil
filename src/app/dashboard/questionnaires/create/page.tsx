'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { 
  Plus, 
  X, 
  Save, 
  ArrowLeft, 
  GripVertical,
  Edit,
  Trash2
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Sector, QuestionType, QuestionOption } from '@/types/database'
import { useUser } from '@/hooks/useUser'
import { toast } from 'sonner'

interface QuestionData {
  id?: string
  title: string
  description: string
  type: QuestionType
  options: QuestionOption[]
  weight: number
  is_required: boolean
  order_index: number
}

interface AxisData {
  id?: string
  name: string
  description: string
  weight: number
  order_index: number
  questions: QuestionData[]
}

interface QuestionnaireData {
  title: string
  description: string
  sector_id: string | null
  version: string
  axes: AxisData[]
}

export default function CreateQuestionnairePage() {
  const router = useRouter()
  const { user } = useUser()
  const [sectors, setSectors] = useState<Sector[]>([])
  const [loading, setLoading] = useState(false)
  const [questionnaire, setQuestionnaire] = useState<QuestionnaireData>({
    title: '',
    description: '',
    sector_id: null,
    version: '1.0',
    axes: []
  })
  
  const supabase = createClient()

  useEffect(() => {
    loadSectors()
  }, [])

  const loadSectors = async () => {
    try {
      const { data, error } = await supabase
        .from('sectors')
        .select('*')
        .eq('is_active', true)
        .order('name')

      if (error) throw error
      setSectors(data || [])
    } catch (error) {
      console.error('Erreur lors du chargement des secteurs:', error)
      toast.error('Erreur lors du chargement des secteurs')
    }
  }

  const addAxis = () => {
    const newAxis: AxisData = {
      name: '',
      description: '',
      weight: 1,
      order_index: questionnaire.axes.length,
      questions: []
    }
    setQuestionnaire(prev => ({
      ...prev,
      axes: [...prev.axes, newAxis]
    }))
  }

  const updateAxis = (axisIndex: number, field: keyof AxisData, value: any) => {
    setQuestionnaire(prev => ({
      ...prev,
      axes: prev.axes.map((axis, index) => 
        index === axisIndex ? { ...axis, [field]: value } : axis
      )
    }))
  }

  const removeAxis = (axisIndex: number) => {
    setQuestionnaire(prev => ({
      ...prev,
      axes: prev.axes.filter((_, index) => index !== axisIndex)
    }))
  }

  const addQuestion = (axisIndex: number) => {
    const newQuestion: QuestionData = {
      title: '',
      description: '',
      type: 'scale',
      options: [],
      weight: 1,
      is_required: true,
      order_index: questionnaire.axes[axisIndex].questions.length
    }
    
    updateAxis(axisIndex, 'questions', [
      ...questionnaire.axes[axisIndex].questions,
      newQuestion
    ])
  }

  const updateQuestion = (axisIndex: number, questionIndex: number, field: keyof QuestionData, value: any) => {
    const updatedQuestions = questionnaire.axes[axisIndex].questions.map((question, index) =>
      index === questionIndex ? { ...question, [field]: value } : question
    )
    updateAxis(axisIndex, 'questions', updatedQuestions)
  }

  const removeQuestion = (axisIndex: number, questionIndex: number) => {
    const updatedQuestions = questionnaire.axes[axisIndex].questions.filter((_, index) => index !== questionIndex)
    updateAxis(axisIndex, 'questions', updatedQuestions)
  }

  const addQuestionOption = (axisIndex: number, questionIndex: number) => {
    const question = questionnaire.axes[axisIndex].questions[questionIndex]
    const newOption: QuestionOption = {
      label: '',
      value: '',
      score: 0
    }
    updateQuestion(axisIndex, questionIndex, 'options', [...(question.options || []), newOption])
  }

  const updateQuestionOption = (axisIndex: number, questionIndex: number, optionIndex: number, field: keyof QuestionOption, value: any) => {
    const question = questionnaire.axes[axisIndex].questions[questionIndex]
    const updatedOptions = (question.options || []).map((option, index) =>
      index === optionIndex ? { ...option, [field]: value } : option
    )
    updateQuestion(axisIndex, questionIndex, 'options', updatedOptions)
  }

  const removeQuestionOption = (axisIndex: number, questionIndex: number, optionIndex: number) => {
    const question = questionnaire.axes[axisIndex].questions[questionIndex]
    const updatedOptions = (question.options || []).filter((_, index) => index !== optionIndex)
    updateQuestion(axisIndex, questionIndex, 'options', updatedOptions)
  }

  const validateQuestionnaire = (): string[] => {
    const errors: string[] = []
    
    if (!questionnaire.title.trim()) {
      errors.push('Le titre est requis')
    }
    
    if (questionnaire.axes.length === 0) {
      errors.push('Au moins un axe est requis')
    }
    
    questionnaire.axes.forEach((axis, axisIndex) => {
      if (!axis.name.trim()) {
        errors.push(`Le nom de l'axe ${axisIndex + 1} est requis`)
      }
      
      if (axis.questions.length === 0) {
        errors.push(`L'axe "${axis.name}" doit contenir au moins une question`)
      }
      
      axis.questions.forEach((question, questionIndex) => {
        if (!question.title.trim()) {
          errors.push(`Le titre de la question ${questionIndex + 1} de l'axe "${axis.name}" est requis`)
        }
        
        if (['multiple_choice', 'single_choice'].includes(question.type) && (!question.options || question.options.length === 0)) {
          errors.push(`La question "${question.title}" doit avoir au moins une option`)
        }
      })
    })
    
    return errors
  }

  const saveQuestionnaire = async () => {
    const errors = validateQuestionnaire()
    if (errors.length > 0) {
      toast.error(errors[0])
      return
    }

    if (!user) {
      toast.error('Vous devez être connecté')
      return
    }

    try {
      setLoading(true)

      // Créer le questionnaire
      const { data: questionnaireData, error: questionnaireError } = await supabase
        .from('questionnaires')
        .insert({
          title: questionnaire.title,
          description: questionnaire.description,
          sector_id: questionnaire.sector_id,
          version: questionnaire.version,
          is_active: false,
          created_by: user.id
        })
        .select()
        .single()

      if (questionnaireError) throw questionnaireError

      // Créer les axes
      for (const [axisIndex, axis] of questionnaire.axes.entries()) {
        const { data: axisData, error: axisError } = await supabase
          .from('axes')
          .insert({
            name: axis.name,
            description: axis.description,
            weight: axis.weight,
            questionnaire_id: questionnaireData.id,
            order_index: axisIndex
          })
          .select()
          .single()

        if (axisError) throw axisError

        // Créer les questions
        for (const [questionIndex, question] of axis.questions.entries()) {
          const { error: questionError } = await supabase
            .from('questions')
            .insert({
              title: question.title,
              description: question.description,
              type: question.type,
              options: question.options,
              weight: question.weight,
              axis_id: axisData.id,
              order_index: questionIndex,
              is_required: question.is_required
            })

          if (questionError) throw questionError
        }
      }

      toast.success('Questionnaire créé avec succès')
      router.push('/dashboard/questionnaires')
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error)
      toast.error('Erreur lors de la sauvegarde')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* En-tête */}
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.back()}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Retour
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Nouveau questionnaire</h1>
          <p className="text-gray-600">
            Créez un nouveau questionnaire de diagnostic
          </p>
        </div>
      </div>

      {/* Informations générales */}
      <Card>
        <CardHeader>
          <CardTitle>Informations générales</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Titre *</Label>
              <Input
                id="title"
                value={questionnaire.title}
                onChange={(e) => setQuestionnaire(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Nom du questionnaire"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="version">Version</Label>
              <Input
                id="version"
                value={questionnaire.version}
                onChange={(e) => setQuestionnaire(prev => ({ ...prev, version: e.target.value }))}
                placeholder="1.0"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={questionnaire.description}
              onChange={(e) => setQuestionnaire(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Description du questionnaire"
              rows={3}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="sector">Secteur d'activité</Label>
            <Select
              value={questionnaire.sector_id || ''}
              onValueChange={(value) => setQuestionnaire(prev => ({ 
                ...prev, 
                sector_id: value || null 
              }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner un secteur (optionnel)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Aucun secteur spécifique</SelectItem>
                {sectors.map((sector) => (
                  <SelectItem key={sector.id} value={sector.id}>
                    {sector.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Axes et questions */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Axes et questions</CardTitle>
            <Button onClick={addAxis} size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Ajouter un axe
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {questionnaire.axes.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>Aucun axe défini. Commencez par ajouter un axe.</p>
            </div>
          ) : (
            questionnaire.axes.map((axis, axisIndex) => (
              <Card key={axisIndex} className="border-l-4 border-l-blue-500">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-2">
                        <GripVertical className="w-4 h-4 text-gray-400" />
                        <Badge variant="outline">Axe {axisIndex + 1}</Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <Input
                          value={axis.name}
                          onChange={(e) => updateAxis(axisIndex, 'name', e.target.value)}
                          placeholder="Nom de l'axe"
                          className="font-medium"
                        />
                        <Input
                          type="number"
                          value={axis.weight}
                          onChange={(e) => updateAxis(axisIndex, 'weight', parseFloat(e.target.value) || 1)}
                          placeholder="Poids"
                          min="0.1"
                          step="0.1"
                        />
                      </div>
                      <Textarea
                        value={axis.description}
                        onChange={(e) => updateAxis(axisIndex, 'description', e.target.value)}
                        placeholder="Description de l'axe"
                        rows={2}
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeAxis(axisIndex)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-medium">Questions</h4>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => addQuestion(axisIndex)}
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Ajouter une question
                    </Button>
                  </div>
                  
                  {axis.questions.map((question, questionIndex) => (
                    <Card key={questionIndex} className="bg-gray-50">
                      <CardContent className="p-4 space-y-3">
                        <div className="flex justify-between items-start">
                          <Badge variant="secondary" className="text-xs">
                            Question {questionIndex + 1}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeQuestion(axisIndex, questionIndex)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <Input
                            value={question.title}
                            onChange={(e) => updateQuestion(axisIndex, questionIndex, 'title', e.target.value)}
                            placeholder="Titre de la question"
                          />
                          <div className="flex gap-2">
                            <Select
                              value={question.type}
                              onValueChange={(value: QuestionType) => 
                                updateQuestion(axisIndex, questionIndex, 'type', value)
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="scale">Échelle (1-5)</SelectItem>
                                <SelectItem value="multiple_choice">Choix multiple</SelectItem>
                                <SelectItem value="single_choice">Choix unique</SelectItem>
                                <SelectItem value="boolean">Oui/Non</SelectItem>
                                <SelectItem value="text">Texte libre</SelectItem>
                              </SelectContent>
                            </Select>
                            <Input
                              type="number"
                              value={question.weight}
                              onChange={(e) => updateQuestion(axisIndex, questionIndex, 'weight', parseFloat(e.target.value) || 1)}
                              placeholder="Poids"
                              className="w-20"
                              min="0.1"
                              step="0.1"
                            />
                          </div>
                        </div>
                        
                        <Textarea
                          value={question.description}
                          onChange={(e) => updateQuestion(axisIndex, questionIndex, 'description', e.target.value)}
                          placeholder="Description de la question (optionnel)"
                          rows={2}
                        />

                        {/* Options pour les questions à choix */}
                        {['multiple_choice', 'single_choice'].includes(question.type) && (
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <Label className="text-sm">Options</Label>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => addQuestionOption(axisIndex, questionIndex)}
                              >
                                <Plus className="w-3 h-3 mr-1" />
                                Ajouter
                              </Button>
                            </div>
                            {(question.options || []).map((option, optionIndex) => (
                              <div key={optionIndex} className="flex gap-2 items-center">
                                <Input
                                  value={option.label}
                                  onChange={(e) => updateQuestionOption(axisIndex, questionIndex, optionIndex, 'label', e.target.value)}
                                  placeholder="Libellé de l'option"
                                  className="flex-1"
                                />
                                <Input
                                  value={option.value}
                                  onChange={(e) => updateQuestionOption(axisIndex, questionIndex, optionIndex, 'value', e.target.value)}
                                  placeholder="Valeur"
                                  className="w-20"
                                />
                                <Input
                                  type="number"
                                  value={option.score || 0}
                                  onChange={(e) => updateQuestionOption(axisIndex, questionIndex, optionIndex, 'score', parseInt(e.target.value) || 0)}
                                  placeholder="Score"
                                  className="w-20"
                                />
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeQuestionOption(axisIndex, questionIndex, optionIndex)}
                                  className="text-red-600"
                                >
                                  <X className="w-3 h-3" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </CardContent>
              </Card>
            ))
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-end gap-4">
        <Button
          variant="outline"
          onClick={() => router.back()}
          disabled={loading}
        >
          Annuler
        </Button>
        <Button
          onClick={saveQuestionnaire}
          disabled={loading}
        >
          <Save className="w-4 h-4 mr-2" />
          {loading ? 'Sauvegarde...' : 'Sauvegarder'}
        </Button>
      </div>
    </div>
  )
}
