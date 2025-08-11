"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Save, Plus, Trash2, GripVertical } from "lucide-react";
import Link from "next/link";

interface Sector {
  id: string;
  name: string;
  code: string;
}

interface Axis {
  id: string;
  title: string;
  description: string;
  weight: number;
  order_index: number;
  questions: Question[];
}

interface Question {
  id: string;
  question_text: string;
  question_type: "multiple_choice" | "scale" | "text" | "boolean";
  weight: number;
  order_index: number;
  options?: { value: string; label: string; score: number }[];
  max_score?: number;
}

export default function NewQuestionnairePage() {
  const router = useRouter();
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [sectorId, setSectorId] = useState("");
  const [version, setVersion] = useState("1.0");
  const [axes, setAxes] = useState<Axis[]>([]);
  const supabase = createClient();

  useEffect(() => {
    loadSectors();
  }, []);

  const loadSectors = async () => {
    try {
      const { data, error } = await supabase
        .from("sectors")
        .select("*")
        .order("name");

      if (error) throw error;
      setSectors(data || []);
    } catch (error) {
      console.error("Erreur lors du chargement des secteurs:", error);
    }
  };

  const addAxis = () => {
    const newAxis: Axis = {
      id: `temp-${Date.now()}`,
      title: "",
      description: "",
      weight: 1,
      order_index: axes.length,
      questions: []
    };
    setAxes([...axes, newAxis]);
  };

  const updateAxis = (axisId: string, field: keyof Axis, value: string | number) => {
    setAxes(axes.map(axis => 
      axis.id === axisId ? { ...axis, [field]: value } : axis
    ));
  };

  const removeAxis = (axisId: string) => {
    setAxes(axes.filter(axis => axis.id !== axisId));
  };

  const addQuestion = (axisId: string) => {
    const newQuestion: Question = {
      id: `temp-q-${Date.now()}`,
      question_text: "",
      question_type: "multiple_choice",
      weight: 1,
      order_index: 0,
      options: [
        { value: "1", label: "Niveau 1", score: 1 },
        { value: "2", label: "Niveau 2", score: 2 },
        { value: "3", label: "Niveau 3", score: 3 },
        { value: "4", label: "Niveau 4", score: 4 },
        { value: "5", label: "Niveau 5", score: 5 }
      ],
      max_score: 5
    };

    setAxes(axes.map(axis => {
      if (axis.id === axisId) {
        const questions = [...axis.questions, { ...newQuestion, order_index: axis.questions.length }];
        return { ...axis, questions };
      }
      return axis;
    }));
  };

  const updateQuestion = (axisId: string, questionId: string, field: keyof Question, value: string | number) => {
    setAxes(axes.map(axis => {
      if (axis.id === axisId) {
        const questions = axis.questions.map(q => 
          q.id === questionId ? { ...q, [field]: value } : q
        );
        return { ...axis, questions };
      }
      return axis;
    }));
  };

  const removeQuestion = (axisId: string, questionId: string) => {
    setAxes(axes.map(axis => {
      if (axis.id === axisId) {
        const questions = axis.questions.filter(q => q.id !== questionId);
        return { ...axis, questions };
      }
      return axis;
    }));
  };

  const saveQuestionnaire = async () => {
    if (!title.trim()) {
      alert("Le titre est requis");
      return;
    }

    if (axes.length === 0) {
      alert("Au moins un axe d'analyse est requis");
      return;
    }

    setLoading(true);
    try {
      // Créer le questionnaire
      const { data: questionnaire, error: qError } = await supabase
        .from("questionnaires")
        .insert({
          title: title.trim(),
          description: description.trim() || null,
          sector_id: sectorId || null,
          version,
          is_active: false
        })
        .select()
        .single();

      if (qError) throw qError;

      // Créer les axes
      for (const axis of axes) {
        const { data: axisData, error: axisError } = await supabase
          .from("axes")
          .insert({
            questionnaire_id: questionnaire.id,
            title: axis.title,
            description: axis.description,
            weight: axis.weight,
            order_index: axis.order_index
          })
          .select()
          .single();

        if (axisError) throw axisError;

        // Créer les questions pour cet axe
        for (const question of axis.questions) {
          const { error: questionError } = await supabase
            .from("questions")
            .insert({
              axis_id: axisData.id,
              question_text: question.question_text,
              question_type: question.question_type,
              weight: question.weight,
              order_index: question.order_index,
              options: question.options,
              max_score: question.max_score
            });

          if (questionError) throw questionError;
        }
      }

      router.push("/consultant/questionnaires");
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error);
      alert("Erreur lors de la sauvegarde du questionnaire");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link href="/consultant/questionnaires">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Nouveau questionnaire</h1>
          <p className="text-gray-600">Créez un questionnaire de diagnostic personnalisé</p>
        </div>
      </div>

      {/* Informations générales */}
      <Card>
        <CardHeader>
          <CardTitle>Informations générales</CardTitle>
          <CardDescription>
            Définissez les informations de base du questionnaire
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Titre *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Diagnostic IA - Secteur Retail"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="version">Version</Label>
              <Input
                id="version"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="1.0"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description du questionnaire..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sector">Secteur d&apos;activité</Label>
            <Select value={sectorId} onValueChange={setSectorId}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionnez un secteur (optionnel)" />
              </SelectTrigger>
              <SelectContent>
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

      {/* Axes d'analyse */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Axes d&apos;analyse</CardTitle>
              <CardDescription>
                Définissez les différents domaines d&apos;évaluation
              </CardDescription>
            </div>
            <Button onClick={addAxis}>
              <Plus className="h-4 w-4 mr-2" />
              Ajouter un axe
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {axes.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>Aucun axe d&apos;analyse défini</p>
              <p className="text-sm">Cliquez sur &quot;Ajouter un axe&quot; pour commencer</p>
            </div>
          ) : (
            <div className="space-y-6">
              {axes.map((axis, axisIndex) => (
                <div key={axis.id} className="border rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <GripVertical className="h-4 w-4 text-gray-400" />
                      <h3 className="font-medium">Axe {axisIndex + 1}</h3>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeAxis(axis.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2 space-y-2">
                      <Label>Titre de l&apos;axe *</Label>
                      <Input
                        value={axis.title}
                        onChange={(e) => updateAxis(axis.id, "title", e.target.value)}
                        placeholder="Ex: Stratégie et gouvernance IA"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Poids (%)</Label>
                      <Input
                        type="number"
                        value={axis.weight}
                        onChange={(e) => updateAxis(axis.id, "weight", Number(e.target.value))}
                        min="1"
                        max="100"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      value={axis.description}
                      onChange={(e) => updateAxis(axis.id, "description", e.target.value)}
                      placeholder="Description de l'axe d'analyse..."
                      rows={2}
                    />
                  </div>

                  {/* Questions */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-sm">Questions</h4>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addQuestion(axis.id)}
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        Question
                      </Button>
                    </div>

                    {axis.questions.map((question, questionIndex) => (
                      <div key={question.id} className="bg-gray-50 rounded p-3 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Question {questionIndex + 1}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeQuestion(axis.id, question.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>

                        <div className="space-y-2">
                          <Label>Texte de la question *</Label>
                          <Textarea
                            value={question.question_text}
                            onChange={(e) => updateQuestion(axis.id, question.id, "question_text", e.target.value)}
                            placeholder="Posez votre question..."
                            rows={2}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <Label>Type de question</Label>
                            <Select
                              value={question.question_type}
                              onValueChange={(value) => updateQuestion(axis.id, question.id, "question_type", value)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="multiple_choice">Choix multiple</SelectItem>
                                <SelectItem value="scale">Échelle</SelectItem>
                                <SelectItem value="boolean">Oui/Non</SelectItem>
                                <SelectItem value="text">Texte libre</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Poids</Label>
                            <Input
                              type="number"
                              value={question.weight}
                              onChange={(e) => updateQuestion(axis.id, question.id, "weight", Number(e.target.value))}
                              min="1"
                              max="10"
                            />
                          </div>
                        </div>
                      </div>
                    ))}

                    {axis.questions.length === 0 && (
                      <div className="text-center py-4 text-gray-500 text-sm">
                        Aucune question définie pour cet axe
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-end space-x-4">
        <Link href="/consultant/questionnaires">
          <Button variant="outline">Annuler</Button>
        </Link>
        <Button onClick={saveQuestionnaire} disabled={loading}>
          <Save className="h-4 w-4 mr-2" />
          {loading ? "Sauvegarde..." : "Sauvegarder"}
        </Button>
      </div>
    </div>
  );
}
