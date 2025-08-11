"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, FileText, Users, TrendingUp, Calendar } from "lucide-react";
import Link from "next/link";

interface Assessment {
  id: string;
  client_name: string;
  status: "draft" | "in_progress" | "completed";
  progress: number;
  total_score: number | null;
  max_score: number | null;
  created_at: string;
  completed_at: string | null;
  questionnaire: {
    title: string;
    version: string;
    sector?: { name: string };
  };
  consultant: {
    email: string;
  };
}

export default function AssessmentsPage() {
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const supabase = createClient();

  const loadAssessments = async () => {
    try {
      const { data, error } = await supabase
        .from("assessments")
        .select(`
          *,
          questionnaires:questionnaire_id (
            title,
            version,
            sectors:sector_id (name)
          ),
          consultants:consultant_id (email)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const formattedData = data?.map(a => ({
        ...a,
        questionnaire: {
          title: a.questionnaires?.title || "",
          version: a.questionnaires?.version || "",
          sector: a.questionnaires?.sectors
        },
        consultant: {
          email: a.consultants?.email || ""
        }
      })) || [];

      setAssessments(formattedData);
    } catch (error) {
      console.error("Erreur lors du chargement:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssessments();
  }, []);

  const filteredAssessments = assessments.filter(a =>
    a.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.questionnaire.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-100 text-green-800";
      case "in_progress": return "bg-blue-100 text-blue-800";
      case "draft": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "completed": return "Terminé";
      case "in_progress": return "En cours";
      case "draft": return "Brouillon";
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Chargement des diagnostics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Diagnostics</h1>
          <p className="text-gray-600">Gérez les diagnostics de vos clients</p>
        </div>
        <Link href="/consultant/diagnostics/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Nouveau diagnostic
          </Button>
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder="Rechercher par client ou questionnaire..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900">{assessments.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Terminés</p>
                <p className="text-2xl font-bold text-gray-900">
                  {assessments.filter(a => a.status === "completed").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">En cours</p>
                <p className="text-2xl font-bold text-gray-900">
                  {assessments.filter(a => a.status === "in_progress").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Brouillons</p>
                <p className="text-2xl font-bold text-gray-900">
                  {assessments.filter(a => a.status === "draft").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Assessments List */}
      <div className="space-y-4">
        {filteredAssessments.map((assessment) => (
          <Card key={assessment.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {assessment.client_name}
                    </h3>
                    <Badge className={getStatusColor(assessment.status)}>
                      {getStatusLabel(assessment.status)}
                    </Badge>
                    {assessment.questionnaire.sector && (
                      <Badge variant="outline">
                        {assessment.questionnaire.sector.name}
                      </Badge>
                    )}
                  </div>
                  
                  <p className="text-gray-600 mb-3">
                    {assessment.questionnaire.title} v{assessment.questionnaire.version}
                  </p>
                  
                  <div className="flex items-center space-x-6 text-sm text-gray-500">
                    <span>
                      Créé le {new Date(assessment.created_at).toLocaleDateString("fr-FR")}
                    </span>
                    {assessment.completed_at && (
                      <span>
                        Terminé le {new Date(assessment.completed_at).toLocaleDateString("fr-FR")}
                      </span>
                    )}
                    <span>
                      Consultant: {assessment.consultant.email}
                    </span>
                  </div>
                </div>
                
                <div className="flex flex-col items-end space-y-2">
                  {assessment.status === "completed" && assessment.total_score !== null && (
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-600">
                        {Math.round((assessment.total_score / (assessment.max_score || 1)) * 100)}%
                      </p>
                      <p className="text-sm text-gray-500">
                        {assessment.total_score}/{assessment.max_score}
                      </p>
                    </div>
                  )}
                  
                  {assessment.status === "in_progress" && (
                    <div className="text-right">
                      <p className="text-lg font-semibold text-blue-600">
                        {assessment.progress}%
                      </p>
                      <p className="text-sm text-gray-500">Progression</p>
                    </div>
                  )}
                  
                  <div className="flex space-x-2">
                    <Link href={`/consultant/diagnostics/${assessment.id}`}>
                      <Button variant="outline" size="sm">
                        {assessment.status === "completed" ? "Voir le rapport" : "Continuer"}
                      </Button>
                    </Link>
                    {assessment.status === "completed" && (
                      <Link href={`/consultant/diagnostics/${assessment.id}/report`}>
                        <Button size="sm">
                          Rapport complet
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
              
              {assessment.status === "in_progress" && (
                <div className="mt-4">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${assessment.progress}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredAssessments.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm ? "Aucun diagnostic trouvé" : "Aucun diagnostic"}
            </h3>
            <p className="text-gray-600 mb-4">
              {searchTerm 
                ? "Essayez de modifier vos critères de recherche" 
                : "Commencez par créer votre premier diagnostic"}
            </p>
            {!searchTerm && (
              <Link href="/consultant/diagnostics/new">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Nouveau diagnostic
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
