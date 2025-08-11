"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart3, 
  TrendingUp, 
  Target, 
  FileText, 
  Plus,
  AlertTriangle,
  CheckCircle,
  Clock
} from "lucide-react";
import { User, Assessment } from "@/types/database";
import Link from "next/link";

interface DashboardOverviewProps {
  user: User | null;
}

export default function DashboardOverview({ user }: DashboardOverviewProps) {
  const [assessments, setAssessments] = useState<Assessment[]>([]);

  // Mock data for now - replace with real data from Supabase
  useEffect(() => {
    // Simulate loading assessments
    setTimeout(() => {
      setAssessments([
        {
          id: "1",
          consultant_id: user?.id || "",
          questionnaire_id: "1",
          client_name: "Client Exemple",
          client_email: "client@exemple.com",
          status: "completed",
          total_score: 75.5,
          max_score: 100,
          progress: 100,
          notes: "Évaluation test",
          completed_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
        }
      ]);
    }, 1000);
  }, [user]);

  const completedAssessments = assessments.filter(a => a.status === "completed");
  const lastAssessment = completedAssessments[0];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Tableau de bord
        </h1>
        <p className="text-gray-600">
          Suivez votre progression dans la transformation IA de votre entreprise
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Diagnostics</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{assessments.length}</div>
            <p className="text-xs text-muted-foreground">
              {completedAssessments.length} terminés
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Score Moyen</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {lastAssessment ? Math.round(lastAssessment.total_score || 0) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Maturité IA globale
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recommandations</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">
              3 prioritaires
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Progression</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+15%</div>
            <p className="text-xs text-muted-foreground">
              vs. mois dernier
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Assessment */}
        <Card>
          <CardHeader>
            <CardTitle>Dernier Diagnostic</CardTitle>
            <CardDescription>
              {lastAssessment 
                ? `Terminé le ${new Date(lastAssessment.completed_at!).toLocaleDateString("fr-FR")}`
                : "Aucun diagnostic effectué"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {lastAssessment ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Score global</span>
                  <span className="text-sm text-gray-500">
                    {Math.round(lastAssessment.total_score || 0)}%
                  </span>
                </div>
                <Progress value={lastAssessment.total_score || 0} className="w-full" />
                
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Gouvernance & Stratégie: 85%</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm">Processus métiers: 65%</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    <span className="text-sm">Infrastructure: 45%</span>
                  </div>
                </div>

                <div className="pt-4">
                  <Link href="/dashboard/assessments">
                    <Button variant="outline" className="w-full">
                      Voir le détail
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">
                  Commencez par effectuer votre premier diagnostic
                </p>
                <Link href="/questionnaire/new">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Nouveau diagnostic
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action Items */}
        <Card>
          <CardHeader>
            <CardTitle>Actions Prioritaires</CardTitle>
            <CardDescription>
              Recommandations basées sur votre dernier diagnostic
            </CardDescription>
          </CardHeader>
          <CardContent>
            {lastAssessment ? (
              <div className="space-y-4">
                <div className="flex items-start space-x-3 p-3 bg-red-50 rounded-lg border border-red-200">
                  <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-red-800">
                      Moderniser l'infrastructure
                    </h4>
                    <p className="text-xs text-red-600 mt-1">
                      Priorité critique - À traiter immédiatement
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <Clock className="h-5 w-5 text-yellow-500 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-yellow-800">
                      Formation équipes
                    </h4>
                    <p className="text-xs text-yellow-600 mt-1">
                      Priorité moyenne - 3 mois
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <Target className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-blue-800">
                      Définir roadmap IA
                    </h4>
                    <p className="text-xs text-blue-600 mt-1">
                      Priorité faible - 6 mois
                    </p>
                  </div>
                </div>

                <div className="pt-4">
                  <Link href="/dashboard/recommendations">
                    <Button variant="outline" className="w-full">
                      Voir toutes les recommandations
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">
                  Les recommandations apparaîtront après votre premier diagnostic
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions Rapides</CardTitle>
          <CardDescription>
            Accédez rapidement aux fonctionnalités principales
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link href="/questionnaire/new">
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                <Plus className="h-6 w-6" />
                <span>Nouveau diagnostic</span>
              </Button>
            </Link>
            
            <Link href="/dashboard/assessments">
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                <FileText className="h-6 w-6" />
                <span>Mes diagnostics</span>
              </Button>
            </Link>
            
            <Link href="/dashboard/progress">
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                <TrendingUp className="h-6 w-6" />
                <span>Ma progression</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
