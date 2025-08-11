"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft, 
  Download, 
  Target, 
  TrendingUp, 
  Clock, 
  DollarSign,
  AlertCircle,
  CheckCircle2,
  Circle,
  BarChart3
} from "lucide-react";
import Link from "next/link";

interface Assessment {
  id: string;
  client_name: string;
  client_company?: string;
  total_score: number;
  max_score: number;
  completed_at: string;
  questionnaire: {
    title: string;
    description: string;
  };
}

interface Score {
  axis: {
    title: string;
    description: string;
    weight: number;
  };
  score: number;
  max_score: number;
}

interface Recommendation {
  id: string;
  category: string;
  title: string;
  description: string;
  priority: 'CRITIQUE' | 'IMPORTANT' | 'OPTIMISATION';
  impact: 'HAUT' | 'MOYEN' | 'FAIBLE';
  effort: 'HAUT' | 'MOYEN' | 'FAIBLE';
  timeline: string;
  action_items: string[];
}

export default function DiagnosticReportPage() {
  const params = useParams();
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [scores, setScores] = useState<Score[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    loadReportData();
  }, [params.id]);

  const loadReportData = async () => {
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

      // Charger les scores par axe
      const { data: scoresData, error: scoresError } = await supabase
        .from("scores")
        .select(`
          *,
          axes:axis_id (title, description, weight)
        `)
        .eq("assessment_id", params.id);

      if (scoresError) throw scoresError;

      const formattedScores = scoresData?.map(score => ({
        axis: score.axes,
        score: score.score,
        max_score: score.max_score
      })) || [];

      setScores(formattedScores);

      // Charger les recommandations
      const { data: recommendationsData, error: recommendationsError } = await supabase
        .from("recommendations")
        .select("*")
        .eq("assessment_id", params.id)
        .order("priority");

      if (recommendationsError) throw recommendationsError;

      setRecommendations(recommendationsData || []);

    } catch (error) {
      console.error("Erreur lors du chargement:", error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    if (score >= 40) return "text-orange-600";
    return "text-red-600";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Bon";
    if (score >= 40) return "Moyen";
    return "Faible";
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'CRITIQUE': return <AlertCircle className="h-4 w-4 text-red-600" />;
      case 'IMPORTANT': return <Circle className="h-4 w-4 text-orange-600" />;
      case 'OPTIMISATION': return <CheckCircle2 className="h-4 w-4 text-blue-600" />;
      default: return <Circle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'CRITIQUE': return "bg-red-100 text-red-800";
      case 'IMPORTANT': return "bg-orange-100 text-orange-800";
      case 'OPTIMISATION': return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'HAUT': return "bg-green-100 text-green-800";
      case 'MOYEN': return "bg-yellow-100 text-yellow-800";
      case 'FAIBLE': return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Génération du rapport...</p>
        </div>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Diagnostic non trouvé</p>
      </div>
    );
  }

  const overallScore = Math.round((assessment.total_score / assessment.max_score) * 100);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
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
            <h1 className="text-3xl font-bold text-gray-900">
              Rapport de Diagnostic
            </h1>
            <p className="text-gray-600">
              {assessment.client_name} • {assessment.questionnaire.title}
            </p>
          </div>
        </div>
        <Button>
          <Download className="h-4 w-4 mr-2" />
          Exporter PDF
        </Button>
      </div>

      {/* Score global */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            Score Global
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center space-x-3">
                <span className={`text-4xl font-bold ${getScoreColor(overallScore)}`}>
                  {overallScore}%
                </span>
                <Badge className={getScoreColor(overallScore).replace('text-', 'bg-').replace('-600', '-100') + ' ' + getScoreColor(overallScore)}>
                  {getScoreLabel(overallScore)}
                </Badge>
              </div>
              <p className="text-gray-600 mt-1">
                Niveau de maturité digitale
              </p>
            </div>
            <div className="text-right text-sm text-gray-500">
              <p>Complété le {new Date(assessment.completed_at).toLocaleDateString("fr-FR")}</p>
              {assessment.client_company && (
                <p>{assessment.client_company}</p>
              )}
            </div>
          </div>
          <Progress value={overallScore} className="h-3" />
        </CardContent>
      </Card>

      <Tabs defaultValue="scores" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="scores">Scores par Axe</TabsTrigger>
          <TabsTrigger value="recommendations">Recommandations</TabsTrigger>
          <TabsTrigger value="roadmap">Plan d&apos;Action</TabsTrigger>
        </TabsList>

        {/* Scores par axe */}
        <TabsContent value="scores" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scores.map((score, index) => {
              const percentage = Math.round((score.score / score.max_score) * 100);
              return (
                <Card key={index}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">{score.axis.title}</CardTitle>
                    <CardDescription>{score.axis.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between mb-3">
                      <span className={`text-2xl font-bold ${getScoreColor(percentage)}`}>
                        {percentage}%
                      </span>
                      <Badge variant="outline">
                        Poids: {score.axis.weight}%
                      </Badge>
                    </div>
                    <Progress value={percentage} className="h-2" />
                    <div className="flex justify-between text-sm text-gray-500 mt-2">
                      <span>{score.score.toFixed(1)}</span>
                      <span>{score.max_score}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Recommandations */}
        <TabsContent value="recommendations" className="space-y-4">
          {recommendations.map((recommendation) => (
            <Card key={recommendation.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    {getPriorityIcon(recommendation.priority)}
                    <div>
                      <CardTitle className="text-lg">{recommendation.title}</CardTitle>
                      <CardDescription>{recommendation.category}</CardDescription>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Badge className={getPriorityColor(recommendation.priority)}>
                      {recommendation.priority}
                    </Badge>
                    <Badge className={getImpactColor(recommendation.impact)}>
                      Impact {recommendation.impact}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-4">{recommendation.description}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600">{recommendation.timeline}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <BarChart3 className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600">Effort {recommendation.effort}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Target className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600">Impact {recommendation.impact}</span>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Actions recommandées :</h4>
                  <ul className="space-y-1">
                    {recommendation.action_items.map((action, index) => (
                      <li key={index} className="flex items-start space-x-2 text-sm text-gray-600">
                        <span className="text-blue-600 mt-1">•</span>
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* Plan d'action */}
        <TabsContent value="roadmap" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Phase 1 - Critiques */}
            <Card>
              <CardHeader>
                <CardTitle className="text-red-600">Phase 1 - Actions Critiques</CardTitle>
                <CardDescription>0-6 mois • Priorité absolue</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recommendations.filter(r => r.priority === 'CRITIQUE').map(rec => (
                    <div key={rec.id} className="p-3 border rounded-lg">
                      <h4 className="font-medium text-sm">{rec.title}</h4>
                      <p className="text-xs text-gray-600 mt-1">{rec.timeline}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Phase 2 - Importantes */}
            <Card>
              <CardHeader>
                <CardTitle className="text-orange-600">Phase 2 - Actions Importantes</CardTitle>
                <CardDescription>6-12 mois • Développement</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recommendations.filter(r => r.priority === 'IMPORTANT').map(rec => (
                    <div key={rec.id} className="p-3 border rounded-lg">
                      <h4 className="font-medium text-sm">{rec.title}</h4>
                      <p className="text-xs text-gray-600 mt-1">{rec.timeline}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Phase 3 - Optimisations */}
            <Card>
              <CardHeader>
                <CardTitle className="text-blue-600">Phase 3 - Optimisations</CardTitle>
                <CardDescription>12+ mois • Innovation</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recommendations.filter(r => r.priority === 'OPTIMISATION').map(rec => (
                    <div key={rec.id} className="p-3 border rounded-lg">
                      <h4 className="font-medium text-sm">{rec.title}</h4>
                      <p className="text-xs text-gray-600 mt-1">{rec.timeline}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Wins */}
          <Card>
            <CardHeader>
              <CardTitle className="text-green-600">⚡ Quick Wins</CardTitle>
              <CardDescription>Actions à impact rapide et effort réduit</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recommendations
                  .filter(r => r.effort === 'FAIBLE' && (r.impact === 'MOYEN' || r.impact === 'HAUT'))
                  .map(rec => (
                    <div key={rec.id} className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <h4 className="font-medium text-green-900">{rec.title}</h4>
                      <p className="text-sm text-green-700 mt-1">{rec.timeline}</p>
                      <div className="flex space-x-2 mt-2">
                        <Badge variant="outline" className="text-green-600 border-green-300">
                          Impact {rec.impact}
                        </Badge>
                        <Badge variant="outline" className="text-green-600 border-green-300">
                          Effort {rec.effort}
                        </Badge>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
