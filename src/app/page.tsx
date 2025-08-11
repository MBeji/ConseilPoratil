import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, BarChart3, Target, Users, Shield, Globe } from "lucide-react";
import SupabaseStatus from "@/components/debug/supabase-status";
import { DevModeButton } from "@/components/dev-mode-button";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Navigation */}
      <nav className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Brain className="h-8 w-8 text-blue-600" />
              <span className="text-2xl font-bold text-gray-900">ConseilIA</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/auth/login">
                <Button variant="ghost">Se connecter</Button>
              </Link>
              <Link href="/auth/register">
                <Button>Commencer</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Accélérez votre transformation{" "}
            <span className="text-blue-600">IA</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            Diagnostic personnalisé, plan d&apos;action structuré et accompagnement expert 
            pour réussir votre digitalisation et optimiser vos processus métiers.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register">
              <Button size="lg" className="px-8">
                Démarrer mon diagnostic
              </Button>
            </Link>
            <Link href="/demo">
              <Button variant="outline" size="lg" className="px-8">
                Voir la démo
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Une méthodologie éprouvée
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Inspirée des cabinets de conseil leaders (McKinsey, BCG, Deloitte), 
            notre approche vous garantit des résultats concrets.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <BarChart3 className="h-12 w-12 text-blue-600 mb-4" />
              <CardTitle>Diagnostic Précis</CardTitle>
              <CardDescription>
                Évaluation complète de votre maturité IA avec scoring détaillé par axe d'analyse
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Target className="h-12 w-12 text-green-600 mb-4" />
              <CardTitle>Plan d'Action</CardTitle>
              <CardDescription>
                Recommandations personnalisées avec priorisation et roadmap de transformation
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Users className="h-12 w-12 text-purple-600 mb-4" />
              <CardTitle>Accompagnement</CardTitle>
              <CardDescription>
                Suivi de progression et conseils d'experts pour maximiser vos résultats
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Shield className="h-12 w-12 text-red-600 mb-4" />
              <CardTitle>Sécurisé</CardTitle>
              <CardDescription>
                Données chiffrées et cloisonnées avec authentification multi-niveaux
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Globe className="h-12 w-12 text-indigo-600 mb-4" />
              <CardTitle>Multi-secteurs</CardTitle>
              <CardDescription>
                Questionnaires adaptés à votre secteur d'activité et benchmarks spécialisés
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Brain className="h-12 w-12 text-orange-600 mb-4" />
              <CardTitle>IA Intégrée</CardTitle>
              <CardDescription>
                Moteur de recommandations intelligent basé sur les meilleures pratiques
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Prêt à transformer votre entreprise ?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Rejoignez les entreprises qui ont choisi ConseilIA pour leur transformation digitale
          </p>
          <Link href="/auth/register">
            <Button size="lg" variant="secondary" className="px-8">
              Commencer gratuitement
            </Button>
          </Link>
        </div>
      </section>

      {/* Debug Section - Remove in production */}
      <section className="container mx-auto px-4 py-12">
        <div className="flex justify-center">
          <SupabaseStatus />
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Brain className="h-6 w-6" />
              <span className="text-lg font-semibold">ConseilIA</span>
            </div>
            <p className="text-gray-400">
              © 2025 ConseilIA. Tous droits réservés.
            </p>
          </div>
        </div>
      </footer>
      
      {/* Dev Mode Button */}
      <DevModeButton />
    </div>
  );
}
