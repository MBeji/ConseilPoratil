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
import { ArrowLeft, Play, FileText, Building, Users } from "lucide-react";
import Link from "next/link";

interface Questionnaire {
  id: string;
  title: string;
  description: string | null;
  version: string;
  sector: { name: string; code: string } | null;
  _count?: {
    axes: number;
  };
}

export default function NewAssessmentPage() {
  const router = useRouter();
  const [questionnaires, setQuestionnaires] = useState<Questionnaire[]>([]);
  const [loading, setLoading] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientCompany, setClientCompany] = useState("");
  const [clientDescription, setClientDescription] = useState("");
  const [selectedQuestionnaire, setSelectedQuestionnaire] = useState("");
  const supabase = createClient();

  useEffect(() => {
    loadQuestionnaires();
  }, []);

  const loadQuestionnaires = async () => {
    try {
      const { data, error } = await supabase
        .from("questionnaires")
        .select(`
          *,
          sectors:sector_id (name, code),
          axes (count)
        `)
        .eq("is_active", true)
        .order("title");

      if (error) throw error;

      const formattedData = data?.map(q => ({
        ...q,
        sector: q.sectors,
        _count: {
          axes: q.axes?.length || 0
        }
      })) || [];

      setQuestionnaires(formattedData);
    } catch (error) {
      console.error("Erreur lors du chargement des questionnaires:", error);
    }
  };

  const startAssessment = async () => {
    if (!clientName.trim()) {
      alert("Le nom du client est requis");
      return;
    }

    if (!selectedQuestionnaire) {
      alert("Veuillez sélectionner un questionnaire");
      return;
    }

    setLoading(true);
    try {
      // Récupérer l'utilisateur actuel (consultant)
      const { data: user, error: userError } = await supabase.auth.getUser();
      if (userError || !user.user) {
        throw new Error("Utilisateur non connecté");
      }

      // Créer l'assessment
      const { data: assessment, error: assessmentError } = await supabase
        .from("assessments")
        .insert({
          questionnaire_id: selectedQuestionnaire,
          consultant_id: user.user.id,
          client_name: clientName.trim(),
          client_email: clientEmail.trim() || null,
          client_company: clientCompany.trim() || null,
          client_description: clientDescription.trim() || null,
          status: "in_progress",
          progress: 0
        })
        .select()
        .single();

      if (assessmentError) throw assessmentError;

      // Rediriger vers le diagnostic
      router.push(`/consultant/diagnostics/${assessment.id}`);
    } catch (error) {
      console.error("Erreur lors de la création:", error);
      alert("Erreur lors de la création du diagnostic");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link href="/consultant/diagnostics">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Nouveau diagnostic</h1>
          <p className="text-gray-600">Démarrez un diagnostic pour votre client</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Formulaire principal */}
        <div className="lg:col-span-2 space-y-6">
          {/* Informations client */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="h-5 w-5 mr-2" />
                Informations client
              </CardTitle>
              <CardDescription>
                Renseignez les informations de votre client
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="clientName">Nom du client *</Label>
                  <Input
                    id="clientName"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Jean Dupont"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="clientEmail">Email (optionnel)</Label>
                  <Input
                    id="clientEmail"
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="jean.dupont@exemple.com"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="clientCompany">Entreprise (optionnel)</Label>
                <Input
                  id="clientCompany"
                  value={clientCompany}
                  onChange={(e) => setClientCompany(e.target.value)}
                  placeholder="ABC Corp"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="clientDescription">Description / Notes</Label>
                <Textarea
                  id="clientDescription"
                  value={clientDescription}
                  onChange={(e) => setClientDescription(e.target.value)}
                  placeholder="Notes sur le client, contexte, objectifs..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Sélection du questionnaire */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                Questionnaire
              </CardTitle>
              <CardDescription>
                Choisissez le questionnaire adapté au client
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="questionnaire">Questionnaire *</Label>
                  <Select value={selectedQuestionnaire} onValueChange={setSelectedQuestionnaire}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez un questionnaire" />
                    </SelectTrigger>
                    <SelectContent>
                      {questionnaires.map((questionnaire) => (
                        <SelectItem key={questionnaire.id} value={questionnaire.id}>
                          <div>
                            <div className="font-medium">{questionnaire.title}</div>
                            <div className="text-sm text-gray-500">
                              Version {questionnaire.version}
                              {questionnaire.sector && ` • ${questionnaire.sector.name}`}
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {questionnaires.length === 0 && (
                  <div className="text-center py-6 text-gray-500">
                    <FileText className="h-8 w-8 mx-auto mb-2" />
                    <p>Aucun questionnaire actif disponible</p>
                    <Link href="/consultant/questionnaires/new" className="text-blue-600 hover:underline">
                      Créer un questionnaire
                    </Link>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end space-x-4">
            <Link href="/consultant/diagnostics">
              <Button variant="outline">Annuler</Button>
            </Link>
            <Button 
              onClick={startAssessment} 
              disabled={loading || !clientName.trim() || !selectedQuestionnaire}
            >
              <Play className="h-4 w-4 mr-2" />
              {loading ? "Création..." : "Démarrer le diagnostic"}
            </Button>
          </div>
        </div>

        {/* Aperçu du questionnaire sélectionné */}
        <div className="space-y-6">
          {selectedQuestionnaire && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Aperçu</CardTitle>
              </CardHeader>
              <CardContent>
                {(() => {
                  const questionnaire = questionnaires.find(q => q.id === selectedQuestionnaire);
                  if (!questionnaire) return null;

                  return (
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold text-gray-900">{questionnaire.title}</h3>
                        <p className="text-sm text-gray-600">Version {questionnaire.version}</p>
                      </div>

                      {questionnaire.description && (
                        <p className="text-sm text-gray-700">{questionnaire.description}</p>
                      )}

                      {questionnaire.sector && (
                        <div className="flex items-center space-x-2">
                          <Building className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-600">{questionnaire.sector.name}</span>
                        </div>
                      )}

                      <div className="bg-blue-50 rounded-lg p-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Axes d&apos;analyse</span>
                          <span className="font-semibold text-blue-600">
                            {questionnaire._count?.axes || 0}
                          </span>
                        </div>
                      </div>

                      <div className="text-xs text-gray-500">
                        <p>⏱️ Durée estimée : 15-30 minutes</p>
                        <p>📊 Génère un rapport détaillé avec recommandations</p>
                      </div>
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          )}

          {/* Aide */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Guide</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm text-gray-600">
                <div>
                  <h4 className="font-medium text-gray-900">1. Informations client</h4>
                  <p>Renseignez au minimum le nom du client. Les autres informations sont optionnelles mais recommandées.</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">2. Questionnaire</h4>
                  <p>Choisissez le questionnaire le plus adapté au secteur et aux besoins du client.</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">3. Diagnostic</h4>
                  <p>Une fois démarré, vous pourrez saisir les réponses du client et générer le rapport.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
