import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";

export default function AuthCodeErrorPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <AlertTriangle className="h-12 w-12 text-red-500" />
          </div>
          <CardTitle className="text-red-600">Erreur d'authentification</CardTitle>
          <CardDescription>
            Une erreur s'est produite lors de la connexion avec votre compte
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-600 text-center">
            Il semble qu'il y ait eu un problème lors de l'authentification avec votre fournisseur OAuth.
            Veuillez réessayer ou utiliser une autre méthode de connexion.
          </p>
          
          <div className="flex flex-col space-y-2">
            <Link href="/auth/login">
              <Button className="w-full">
                Retourner à la connexion
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="w-full">
                Retour à l'accueil
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
