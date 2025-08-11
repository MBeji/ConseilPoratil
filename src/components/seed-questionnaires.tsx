"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Database, Plus } from "lucide-react";

export default function SeedQuestionnaires() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSeed = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/seed-questionnaires', {
        method: 'POST',
      });

      if (response.ok) {
        setSuccess(true);
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      } else {
        throw new Error('Erreur lors de la création');
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de la création des questionnaires');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardContent className="pt-6">
          <div className="text-center">
            <div className="text-green-600 mb-2">✅</div>
            <p className="text-green-800">Questionnaires créés avec succès !</p>
            <p className="text-green-600 text-sm">La page va se recharger...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Database className="h-5 w-5 mr-2" />
          Questionnaires d&apos;exemple
        </CardTitle>
        <CardDescription>
          Créer des questionnaires pré-configurés par département
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600 mb-4">
          Cette action va créer des questionnaires de diagnostic complets pour les départements RH et DAF/Finance.
        </p>
        <Button onClick={handleSeed} disabled={loading}>
          <Plus className="h-4 w-4 mr-2" />
          {loading ? "Création en cours..." : "Créer les questionnaires"}
        </Button>
      </CardContent>
    </Card>
  );
}
