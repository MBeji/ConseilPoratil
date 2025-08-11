"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Edit, Eye, Trash2, FileText } from "lucide-react";
import Link from "next/link";
import SeedQuestionnaires from "@/components/seed-questionnaires";
import { AuthGuard } from "@/components/auth-guard";

interface Questionnaire {
  id: string;
  title: string;
  description: string | null;
  sector: { name: string; code: string } | null;
  version: string;
  is_active: boolean;
  created_at: string;
  _count?: {
    axes: number;
    assessments: number;
  };
}

export default function QuestionnairesPage() {
  return (
    <AuthGuard>
      <QuestionnairesContent />
    </AuthGuard>
  )
}

function QuestionnairesContent() {
  const [questionnaires, setQuestionnaires] = useState<Questionnaire[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const supabase = createClient();

  const loadQuestionnaires = async () => {
    try {
      const { data, error } = await supabase
        .from("questionnaires")
        .select(`
          *,
          sectors:sector_id (name, code),
          axes (count),
          assessments (count)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const formattedData = data?.map(q => ({
        ...q,
        sector: q.sectors,
        _count: {
          axes: q.axes?.length || 0,
          assessments: q.assessments?.length || 0
        }
      })) || [];

      setQuestionnaires(formattedData);
    } catch (error) {
      console.error("Erreur lors du chargement:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestionnaires();
  }, []);

  const filteredQuestionnaires = questionnaires.filter(q =>
    q.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.sector?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from("questionnaires")
        .update({ is_active: !currentStatus })
        .eq("id", id);

      if (error) throw error;
      
      await loadQuestionnaires();
    } catch (error) {
      console.error("Erreur lors de la mise à jour:", error);
    }
  };

  const deleteQuestionnaire = async (id: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce questionnaire ?")) return;

    try {
      const { error } = await supabase
        .from("questionnaires")
        .delete()
        .eq("id", id);

      if (error) throw error;
      
      await loadQuestionnaires();
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Chargement des questionnaires...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Questionnaires</h1>
          <p className="text-gray-600">Gérez vos questionnaires de diagnostic</p>
        </div>
        <Link href="/consultant/questionnaires/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Nouveau questionnaire
          </Button>
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder="Rechercher un questionnaire..."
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
                <p className="text-2xl font-bold text-gray-900">{questionnaires.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                <div className="h-3 w-3 bg-green-600 rounded-full"></div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Actifs</p>
                <p className="text-2xl font-bold text-gray-900">
                  {questionnaires.filter(q => q.is_active).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <div className="h-8 w-8 bg-yellow-100 rounded-full flex items-center justify-center">
                <div className="h-3 w-3 bg-yellow-600 rounded-full"></div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Brouillons</p>
                <p className="text-2xl font-bold text-gray-900">
                  {questionnaires.filter(q => !q.is_active).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <div className="h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center">
                <div className="h-3 w-3 bg-purple-600 rounded-full"></div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Diagnostics</p>
                <p className="text-2xl font-bold text-gray-900">
                  {questionnaires.reduce((sum, q) => sum + (q._count?.assessments || 0), 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Questionnaires List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredQuestionnaires.map((questionnaire) => (
          <Card key={questionnaire.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg">{questionnaire.title}</CardTitle>
                  <CardDescription className="mt-1">
                    {questionnaire.description || "Aucune description"}
                  </CardDescription>
                </div>
                <div className="flex space-x-2">
                  <Badge variant={questionnaire.is_active ? "default" : "secondary"}>
                    {questionnaire.is_active ? "Actif" : "Brouillon"}
                  </Badge>
                  {questionnaire.sector && (
                    <Badge variant="outline">{questionnaire.sector.name}</Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Version {questionnaire.version}</span>
                  <span>
                    Créé le {new Date(questionnaire.created_at).toLocaleDateString("fr-FR")}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {questionnaire._count?.axes || 0} axes d&apos;analyse
                  </span>
                  <span className="text-gray-600">
                    {questionnaire._count?.assessments || 0} diagnostics
                  </span>
                </div>

                <div className="flex space-x-2 pt-2">
                  <Link href={`/consultant/questionnaires/${questionnaire.id}`}>
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-1" />
                      Voir
                    </Button>
                  </Link>
                  <Link href={`/consultant/questionnaires/${questionnaire.id}/edit`}>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4 mr-1" />
                      Modifier
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleActive(questionnaire.id, questionnaire.is_active)}
                  >
                    {questionnaire.is_active ? "Désactiver" : "Activer"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deleteQuestionnaire(questionnaire.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredQuestionnaires.length === 0 && (
        <div className="space-y-6">
          <Card>
            <CardContent className="text-center py-12">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm ? "Aucun questionnaire trouvé" : "Aucun questionnaire"}
              </h3>
              <p className="text-gray-600 mb-4">
                {searchTerm 
                  ? "Essayez de modifier vos critères de recherche" 
                  : "Commencez par créer votre premier questionnaire"}
              </p>
              {!searchTerm && (
                <Link href="/consultant/questionnaires/new">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Créer un questionnaire
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
          
          {!searchTerm && questionnaires.length === 0 && (
            <SeedQuestionnaires />
          )}
        </div>
      )}
    </div>
  );
}
