"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, Loader2, Database } from "lucide-react";

export default function SupabaseStatus() {
  const [status, setStatus] = useState<"loading" | "connected" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [userCount, setUserCount] = useState<number | null>(null);
  const [isRetesting, setIsRetesting] = useState(false);
  
  const supabase = createClient();

  const testConnection = async () => {
    setIsRetesting(true);
    setStatus("loading");
    setError(null);
    setUserCount(null);

    try {
      // Test basic connection
      const { data, error: connectionError } = await supabase
        .from("users")
        .select("count", { count: "exact", head: true });

      if (connectionError) {
        throw connectionError;
      }

      setUserCount(data?.[0]?.count || 0);
      setStatus("connected");
    } catch (err) {
      console.error("Supabase connection error:", err);
      setError(err instanceof Error ? err.message : "Unknown error");
      setStatus("error");
    } finally {
      setIsRetesting(false);
    }
  };

  useEffect(() => {
    testConnection();
  }, []);

  const getStatusIcon = () => {
    switch (status) {
      case "loading":
        return <Loader2 className="h-6 w-6 animate-spin text-blue-500" />;
      case "connected":
        return <CheckCircle className="h-6 w-6 text-green-500" />;
      case "error":
        return <XCircle className="h-6 w-6 text-red-500" />;
    }
  };

  const getStatusText = () => {
    switch (status) {
      case "loading":
        return "Test de connexion...";
      case "connected":
        return "Base de données connectée";
      case "error":
        return "Erreur de connexion";
    }
  };

  const getStatusDescription = () => {
    switch (status) {
      case "loading":
        return "Vérification de la connexion à Supabase";
      case "connected":
        return `Tables accessibles • ${userCount !== null ? `${userCount} utilisateur(s)` : "Données chargées"}`;
      case "error":
        return error || "Impossible de se connecter à la base de données";
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <div className="flex items-center space-x-3">
          <Database className="h-8 w-8 text-blue-600" />
          <div>
            <CardTitle className="flex items-center space-x-2">
              {getStatusIcon()}
              <span>{getStatusText()}</span>
            </CardTitle>
            <CardDescription>{getStatusDescription()}</CardDescription>
          </div>
        </div>
      </CardHeader>
      {status === "error" && (
        <CardContent>
          <div className="space-y-4">
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">
                <strong>Instructions de configuration :</strong>
              </p>
              <ol className="text-sm text-red-700 mt-2 space-y-1 list-decimal list-inside">
                <li>Allez sur votre dashboard Supabase</li>
                <li>Cliquez sur "SQL Editor"</li>
                <li>Exécutez le contenu de <code>database/quick-start.sql</code></li>
                <li>Puis rafraîchissez cette page</li>
              </ol>
            </div>
            <Button onClick={testConnection} className="w-full" disabled={isRetesting}>
              <Loader2 className={`h-4 w-4 mr-2 ${isRetesting ? "animate-spin" : ""}`} />
              Retester la connexion
            </Button>
          </div>
        </CardContent>
      )}
      {status === "connected" && (
        <CardContent>
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-800">
              ✅ Parfait ! La base de données est configurée et fonctionnelle.
            </p>
            <p className="text-sm text-green-700 mt-1">
              Vous pouvez maintenant tester l'authentification et les fonctionnalités.
            </p>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
