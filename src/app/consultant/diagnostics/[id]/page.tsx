"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, ArrowRight, Save, CheckCircle, FileText } from "lucide-react";
import Link from "next/link";
import RecommendationEngine from "@/lib/recommendation-engine";

interface Question {
  id: string;
  question_text: string;
  question_type: "multiple_choice" | "scale" | "text" | "boolean";
  weight: number;
  order_index: number;
  options?: { value: string; label: string; score: number }[];
  max_score?: number;
}

interface Axis {
  id: string;
  title: string;
  description: string;
  weight: number;
  order_index: number;
  questions: Question[];
}

interface Assessment {
  id: string;
  client_name: string;
  status: string;
  progress: number;
  questionnaire: {
    title: string;
    description: string;
  };
}

interface Response {
  question_id: string;
  value: string;
  score: number;
  text_response?: string;
}

export default function DiagnosticAssessmentPage() {
  const params = useParams();
  const router = useRouter();
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [axes, setAxes] = useState<Axis[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<{ [key: string]: Response }>({});
  const [currentResponse, setCurrentResponse] = useState("");
  const [textResponse, setTextResponse] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [completed, setCompleted] = useState(false);
  const supabase = createClient();

  // Aplatir toutes les questions pour navigation séquentielle
  const allQuestions: (Question & { axisTitle: string; axisId: string })[] = [];
  axes.forEach(axis => {
    axis.questions.forEach(question => {
      allQuestions.push({
        ...question,
        axisTitle: axis.title,
        axisId: axis.id
      });
    });
  });

  const currentQuestion = allQuestions[currentQuestionIndex];
  const progress = allQuestions.length > 0 ? ((currentQuestionIndex + 1) / allQuestions.length) * 100 : 0;

  useEffect(() => {
    loadAssessment();
  }, [params.id]);

  const loadAssessment = async () => {
    try {
      // Charger l'assessment
      const { data: assessmentData, error: assessmentError } = await supabase
        .from("assessments")
        .select(`
          *,
          questionnaires:questionnaire_id (title, description)
        `)
        .eq("id", params.id)
        .single();

      if (assessmentError) throw assessmentError;

      setAssessment({
        ...assessmentData,
        questionnaire: assessmentData.questionnaires
      });

      // Charger les axes et questions
      const { data: axesData, error: axesError } = await supabase
        .from("axes")
        .select(`
          *,
          questions (*)
        `)
        .eq("questionnaire_id", assessmentData.questionnaire_id)
        .order("order_index");

      if (axesError) throw axesError;

      const formattedAxes = axesData.map(axis => ({
        ...axis,
        questions: axis.questions.sort((a: any, b: any) => a.order_index - b.order_index)
      }));

      setAxes(formattedAxes);

      // Charger les réponses existantes
      const { data: responsesData } = await supabase
        .from("responses")
        .select("*")
        .eq("assessment_id", params.id);

      if (responsesData) {
        const responsesMap: { [key: string]: Response } = {};
        responsesData.forEach(response => {
          responsesMap[response.question_id] = {
            question_id: response.question_id,
            value: response.value,
            score: response.score,
            text_response: response.text_response
          };
        });
        setResponses(responsesMap);

        // Trouver la première question non répondue
        const answeredQuestions = Object.keys(responsesMap);
        const firstUnanswered = formattedAxes
          .flatMap(axis => axis.questions)
          .findIndex(q => !answeredQuestions.includes(q.id));
        
        if (firstUnanswered > 0) {
          setCurrentQuestionIndex(firstUnanswered);
        }
      }

    } catch (error) {
      console.error("Erreur lors du chargement:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleResponse = (value: string, score: number = 0) => {
    setCurrentResponse(value);
    
    if (currentQuestion) {
      const response: Response = {
        question_id: currentQuestion.id,
        value,
        score,
        text_response: textResponse || undefined
      };
      
      setResponses(prev => ({
        ...prev,
        [currentQuestion.id]: response
      }));
    }
  };

  const saveResponse = async () => {
    if (!currentQuestion || !currentResponse) return;

    setSaving(true);
    try {
      const response = responses[currentQuestion.id];
      
      const { error } = await supabase
        .from("responses")
        .upsert({
          assessment_id: params.id as string,
          question_id: currentQuestion.id,
          axis_id: currentQuestion.axisId,
          value: response.value,
          score: response.score,
          text_response: response.text_response
        });

      if (error) throw error;

      // Mettre à jour le progrès
      const answeredCount = Object.keys(responses).length;
      const progressPercent = Math.round((answeredCount / allQuestions.length) * 100);
      
      await supabase
        .from("assessments")
        .update({ progress: progressPercent })
        .eq("id", params.id);

    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error);
    } finally {
      setSaving(false);
    }
  };

  const nextQuestion = async () => {
    if (currentResponse) {
      await saveResponse();
    }

    if (currentQuestionIndex < allQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setCurrentResponse("");
      setTextResponse("");
      
      // Pré-remplir si réponse existante
      const nextQuestion = allQuestions[currentQuestionIndex + 1];
      if (nextQuestion && responses[nextQuestion.id]) {
        setCurrentResponse(responses[nextQuestion.id].value);
        setTextResponse(responses[nextQuestion.id].text_response || "");
      }
    } else {
      // Diagnostic terminé
      await completeAssessment();
    }
  };

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      
      // Pré-remplir la réponse existante
      const prevQuestion = allQuestions[currentQuestionIndex - 1];
      if (prevQuestion && responses[prevQuestion.id]) {
        setCurrentResponse(responses[prevQuestion.id].value);
        setTextResponse(responses[prevQuestion.id].text_response || "");
      }
    }
  };

  const completeAssessment = async () => {
    try {
      // Calculer les scores
      const axisScores: { [key: string]: number } = {};
      let totalScore = 0;
      let maxScore = 0;

      axes.forEach(axis => {
        let axisScore = 0;
        let axisMaxScore = 0;
        
        axis.questions.forEach(question => {
          const response = responses[question.id];
          if (response) {
            axisScore += response.score * question.weight;
            axisMaxScore += (question.max_score || 5) * question.weight;
          }
        });
        
        axisScores[axis.title] = axisMaxScore > 0 ? (axisScore / axisMaxScore) * 100 : 0;
        totalScore += axisScore * axis.weight;
        maxScore += axisMaxScore * axis.weight;
      });

      const finalScore = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;

      // Générer les recommandations
      const recommendations = RecommendationEngine.generateRecommendations(
        assessment?.questionnaire.title || "Général",
        finalScore,
        axisScores
      );

      // Sauvegarder les scores
      for (const [axisTitle, score] of Object.entries(axisScores)) {
        const axis = axes.find(a => a.title === axisTitle);
        if (axis) {
          await supabase
            .from("scores")
            .upsert({
              assessment_id: params.id as string,
              axis_id: axis.id,
              score: score,
              max_score: 100
            });
        }
      }

      // Sauvegarder les recommandations
      for (const action of recommendations.priority_actions) {
        await supabase
          .from("recommendations")
          .upsert({
            assessment_id: params.id as string,
            category: action.category,
            title: action.title,
            description: action.description,
            priority: action.priority,
            impact: action.impact,
            effort: action.effort,
            timeline: action.timeline,
            action_items: action.actions
          });
      }

      // Marquer comme terminé
      await supabase
        .from("assessments")
        .update({
          status: "completed",
          progress: 100,
          total_score: finalScore,
          max_score: 100,
          completed_at: new Date().toISOString()
        })
        .eq("id", params.id);

      setCompleted(true);

    } catch (error) {
      console.error("Erreur lors de la finalisation:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Chargement du diagnostic...</p>
        </div>
      </div>
    );
  }

  if (completed) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Card>
          <CardContent className="text-center py-12">
            <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Diagnostic terminé !
            </h2>
            <p className="text-gray-600 mb-6">
              Le diagnostic de {assessment?.client_name} a été complété avec succès.
              Les recommandations personnalisées ont été générées.
            </p>
            <div className="flex justify-center space-x-4">
              <Link href={`/consultant/diagnostics/${params.id}/report`}>
                <Button>
                  <FileText className="h-4 w-4 mr-2" />
                  Voir le rapport complet
                </Button>
              </Link>
              <Link href="/consultant/diagnostics">
                <Button variant="outline">
                  Retour aux diagnostics
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Aucune question disponible</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/consultant/diagnostics">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Diagnostic - {assessment?.client_name}
            </h1>
            <p className="text-gray-600">{assessment?.questionnaire.title}</p>
          </div>
        </div>
        <Badge variant="outline">
          {currentQuestionIndex + 1} / {allQuestions.length}
        </Badge>
      </div>

      {/* Progress */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Progression</span>
            <span className="text-sm text-gray-500">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </CardContent>
      </Card>

      {/* Question actuelle */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <Badge variant="outline">{currentQuestion.axisTitle}</Badge>
            <span className="text-sm text-gray-500">
              Poids: {currentQuestion.weight}
            </span>
          </div>
          <CardTitle className="text-lg">{currentQuestion.question_text}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {currentQuestion.question_type === "multiple_choice" && (
            <RadioGroup
              value={currentResponse}
              onValueChange={(value) => {
                const option = currentQuestion.options?.find(o => o.value === value);
                if (option) {
                  handleResponse(value, option.score);
                }
              }}
            >
              {currentQuestion.options?.map((option) => (
                <div key={option.value} className="flex items-center space-x-2">
                  <RadioGroupItem value={option.value} id={option.value} />
                  <Label htmlFor={option.value} className="flex-1 cursor-pointer">
                    {option.label}
                  </Label>
                  <Badge variant="secondary">{option.score} pts</Badge>
                </div>
              ))}
            </RadioGroup>
          )}

          {currentQuestion.question_type === "text" && (
            <div className="space-y-2">
              <Label htmlFor="text-response">Votre réponse</Label>
              <Textarea
                id="text-response"
                value={textResponse}
                onChange={(e) => {
                  setTextResponse(e.target.value);
                  handleResponse("text", 0);
                }}
                placeholder="Décrivez en détail..."
                rows={4}
              />
            </div>
          )}

          {currentQuestion.question_type === "boolean" && (
            <RadioGroup
              value={currentResponse}
              onValueChange={(value) => handleResponse(value, value === "true" ? 5 : 1)}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="true" id="yes" />
                <Label htmlFor="yes">Oui</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="false" id="no" />
                <Label htmlFor="no">Non</Label>
              </div>
            </RadioGroup>
          )}

          {/* Actions */}
          <div className="flex justify-between pt-6">
            <Button
              variant="outline"
              onClick={previousQuestion}
              disabled={currentQuestionIndex === 0}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Précédent
            </Button>

            <div className="flex space-x-2">
              <Button
                variant="outline"
                onClick={saveResponse}
                disabled={!currentResponse || saving}
              >
                <Save className="h-4 w-4 mr-2" />
                {saving ? "Sauvegarde..." : "Sauvegarder"}
              </Button>
              
              <Button
                onClick={nextQuestion}
                disabled={!currentResponse}
              >
                {currentQuestionIndex === allQuestions.length - 1 ? "Terminer" : "Suivant"}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Aide */}
      <Card>
        <CardContent className="p-4">
          <p className="text-sm text-gray-600">
            💡 <strong>Conseil :</strong> Prenez le temps de bien comprendre chaque question. 
            Vous pouvez revenir en arrière pour modifier vos réponses avant de finaliser le diagnostic.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
