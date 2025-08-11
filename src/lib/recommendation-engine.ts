// Service de génération de recommandations et plans d'action par département

export interface ActionItem {
  id: string;
  title: string;
  description: string;
  priority: 'CRITIQUE' | 'IMPORTANT' | 'OPTIMISATION';
  impact: 'HAUT' | 'MOYEN' | 'FAIBLE';
  effort: 'HAUT' | 'MOYEN' | 'FAIBLE';
  timeline: string;
  category: string;
  actions: string[];
  kpis?: string[];
  budget_estimate?: string;
}

export interface DepartmentRecommendation {
  department: string;
  overall_score: number;
  maturity_level: string;
  priority_actions: ActionItem[];
  roadmap: {
    phase_1: ActionItem[];
    phase_2: ActionItem[];
    phase_3: ActionItem[];
  };
  quick_wins: ActionItem[];
}

class RecommendationEngine {
  // Templates de recommandations par département et score
  private static rhRecommendations = {
    // Score 0-40% - Niveau Débutant
    beginner: [
      {
        id: 'rh-strategy-basic',
        title: 'Définir une stratégie RH digitale',
        description: 'Votre département RH manque d\'une vision claire de transformation digitale. Définir une stratégie est la première priorité.',
        priority: 'CRITIQUE' as const,
        impact: 'HAUT' as const,
        effort: 'MOYEN' as const,
        timeline: '3-6 mois',
        category: 'STRATEGIE',
        actions: [
          'Audit complet des processus RH actuels',
          'Benchmark des meilleures pratiques du marché',
          'Définition d\'une roadmap de transformation sur 3 ans',
          'Allocation d\'un budget dédié à la transformation',
          'Formation de l\'équipe RH aux enjeux digitaux',
          'Désignation d\'un Chief Digital Officer RH'
        ],
        kpis: ['Roadmap formalisée', 'Budget alloué', 'Équipe formée'],
        budget_estimate: '50-100k€'
      },
      {
        id: 'rh-sirh-implementation',
        title: 'Mise en place d\'un SIRH moderne',
        description: 'L\'absence d\'outils RH digitaux freine votre efficacité. Un SIRH cloud moderne est indispensable.',
        priority: 'CRITIQUE' as const,
        impact: 'HAUT' as const,
        effort: 'HAUT' as const,
        timeline: '6-12 mois',
        category: 'OUTILS',
        actions: [
          'Définition du cahier des charges SIRH',
          'Consultation des éditeurs (Workday, SuccessFactors, Talentsoft)',
          'Choix et négociation contractuelle',
          'Implémentation et paramétrage',
          'Migration des données historiques',
          'Formation des utilisateurs et change management'
        ],
        kpis: ['Taux d\'adoption SIRH >90%', 'Réduction temps admin 50%'],
        budget_estimate: '100-300k€'
      },
      {
        id: 'rh-process-digitization',
        title: 'Dématérialisation des processus de base',
        description: 'Digitaliser les processus papier pour gagner en efficacité immédiatement.',
        priority: 'IMPORTANT' as const,
        impact: 'MOYEN' as const,
        effort: 'FAIBLE' as const,
        timeline: '2-4 mois',
        category: 'PROCESSUS',
        actions: [
          'Dématérialisation des formulaires (congés, notes de frais)',
          'Workflows d\'approbation automatisés',
          'Signature électronique pour les contrats',
          'Portail RH collaborateur self-service',
          'Dossiers employés 100% digitaux'
        ],
        kpis: ['0% de processus papier', 'Temps de traitement réduit 60%'],
        budget_estimate: '20-50k€'
      }
    ],

    // Score 40-70% - Niveau Intermédiaire
    intermediate: [
      {
        id: 'rh-recruitment-automation',
        title: 'Automatisation intelligente du recrutement',
        description: 'Optimiser vos processus de recrutement avec l\'IA et l\'automatisation pour améliorer la qualité et réduire les délais.',
        priority: 'IMPORTANT' as const,
        impact: 'HAUT' as const,
        effort: 'MOYEN' as const,
        timeline: '4-6 mois',
        category: 'RECRUTEMENT',
        actions: [
          'Déploiement d\'un ATS avancé avec IA',
          'Automatisation du sourcing multi-canaux',
          'Chatbots de pré-qualification candidats',
          'Scoring automatique des CV',
          'Entretiens vidéo différés avec analyse IA',
          'Analytics de recrutement temps réel'
        ],
        kpis: ['Time-to-hire réduit 40%', 'Qualité des candidatures +30%'],
        budget_estimate: '30-80k€'
      },
      {
        id: 'rh-learning-platform',
        title: 'Plateforme de formation intelligente',
        description: 'Moderniser l\'approche formation avec une LMS alimentée par l\'IA pour des parcours personnalisés.',
        priority: 'IMPORTANT' as const,
        impact: 'MOYEN' as const,
        effort: 'MOYEN' as const,
        timeline: '3-5 mois',
        category: 'FORMATION',
        actions: [
          'Déploiement d\'une LMS moderne (Cornerstone, Degreed)',
          'Contenu de formation adaptatif et personnalisé',
          'Micro-learning et mobile learning',
          'Gamification des parcours de formation',
          'Analytics de l\'efficacité des formations',
          'Intégration avec le SIRH pour les compétences'
        ],
        kpis: ['Engagement formation +50%', 'ROI formation mesurable'],
        budget_estimate: '40-120k€'
      }
    ],

    // Score 70-100% - Niveau Avancé
    advanced: [
      {
        id: 'rh-people-analytics',
        title: 'People Analytics prédictifs',
        description: 'Transformer vos décisions RH avec des analytics avancés et de l\'intelligence prédictive.',
        priority: 'OPTIMISATION' as const,
        impact: 'HAUT' as const,
        effort: 'HAUT' as const,
        timeline: '6-12 mois',
        category: 'ANALYTICS',
        actions: [
          'Mise en place d\'un data lake RH',
          'Modèles prédictifs de turnover',
          'Analytics de performance et engagement',
          'Prédiction des besoins en compétences',
          'Tableaux de bord exécutifs temps réel',
          'IA pour recommandations de mobilité interne'
        ],
        kpis: ['Prédiction turnover 85% précision', 'Rétention talents +25%'],
        budget_estimate: '80-200k€'
      },
      {
        id: 'rh-ai-assistant',
        title: 'Assistant RH intelligent',
        description: 'Déployer un assistant IA pour automatiser les tâches RH courantes et améliorer l\'expérience collaborateur.',
        priority: 'OPTIMISATION' as const,
        impact: 'MOYEN' as const,
        effort: 'MOYEN' as const,
        timeline: '4-8 mois',
        category: 'INNOVATION',
        actions: [
          'Chatbot RH conversationnel avancé',
          'Automatisation des réponses FAQ',
          'Assistant personnel pour chaque manager',
          'Recommandations de formation automatiques',
          'Gestion intelligente des plannings',
          'Analyse sentiment des collaborateurs'
        ],
        kpis: ['80% des questions RH automatisées', 'Satisfaction employés +20%'],
        budget_estimate: '50-150k€'
      }
    ]
  };

  private static dafRecommendations = {
    beginner: [
      {
        id: 'daf-strategy-digital',
        title: 'Stratégie de transformation finance digitale',
        description: 'Votre fonction finance accuse un retard critique. Une stratégie de transformation est urgente.',
        priority: 'CRITIQUE' as const,
        impact: 'HAUT' as const,
        effort: 'MOYEN' as const,
        timeline: '3-6 mois',
        category: 'STRATEGIE',
        actions: [
          'Audit complet des processus financiers',
          'Benchmark des meilleures pratiques finance digitale',
          'Définition d\'une stratégie finance 4.0',
          'Roadmap de transformation sur 3 ans',
          'Allocation budget transformation digitale',
          'Formation équipe finance aux nouveaux enjeux'
        ],
        kpis: ['Stratégie formalisée', 'Budget alloué', 'Équipe sensibilisée'],
        budget_estimate: '40-80k€'
      },
      {
        id: 'daf-erp-modernization',
        title: 'Modernisation urgente de l\'ERP finance',
        description: 'Vos outils financiers obsolètes limitent votre efficacité. Un ERP moderne est indispensable.',
        priority: 'CRITIQUE' as const,
        impact: 'HAUT' as const,
        effort: 'HAUT' as const,
        timeline: '8-18 mois',
        category: 'OUTILS',
        actions: [
          'Audit de l\'existant et définition besoins',
          'Cahier des charges ERP cloud moderne',
          'Sélection éditeur (SAP S/4HANA, Oracle Cloud, NetSuite)',
          'Migration et intégration données',
          'Paramétrage et automatisations',
          'Formation utilisateurs et change management'
        ],
        kpis: ['Migration réussie', 'Performance améliorée 50%'],
        budget_estimate: '200-500k€'
      }
    ],

    intermediate: [
      {
        id: 'daf-process-automation',
        title: 'Automatisation des processus comptables',
        description: 'Robotiser les tâches répétitives pour libérer du temps pour l\'analyse et le conseil.',
        priority: 'IMPORTANT' as const,
        impact: 'HAUT' as const,
        effort: 'MOYEN' as const,
        timeline: '4-8 mois',
        category: 'AUTOMATISATION',
        actions: [
          'RPA pour les tâches répétitives (saisie, rapprochements)',
          'Dématérialisation complète des factures',
          'Automatisation des workflows d\'approbation',
          'Intégration bancaire automatisée',
          'Contrôles automatisés et alertes',
          'Reporting automatisé temps réel'
        ],
        kpis: ['80% tâches répétitives automatisées', 'Cycle de clôture réduit 50%'],
        budget_estimate: '60-150k€'
      },
      {
        id: 'daf-business-intelligence',
        title: 'Business Intelligence financière avancée',
        description: 'Transformer vos données en insights pour une prise de décision éclairée.',
        priority: 'IMPORTANT' as const,
        impact: 'MOYEN' as const,
        effort: 'MOYEN' as const,
        timeline: '3-6 mois',
        category: 'ANALYTICS',
        actions: [
          'Plateforme BI moderne (PowerBI, Tableau, Qlik)',
          'Datamart financier consolidé',
          'Tableaux de bord exécutifs temps réel',
          'Analytics prédictifs des cash flows',
          'Reporting réglementaire automatisé',
          'Self-service analytics pour les managers'
        ],
        kpis: ['Reporting temps réel', 'Précision prévisions +30%'],
        budget_estimate: '40-100k€'
      }
    ],

    advanced: [
      {
        id: 'daf-predictive-finance',
        title: 'Finance prédictive et IA',
        description: 'Intégrer l\'IA pour des prévisions financières précises et une détection automatique des risques.',
        priority: 'OPTIMISATION' as const,
        impact: 'HAUT' as const,
        effort: 'HAUT' as const,
        timeline: '6-12 mois',
        category: 'IA',
        actions: [
          'Modèles de machine learning pour prévisions',
          'IA pour détection de fraudes et anomalies',
          'Analyse prédictive des risques financiers',
          'Optimisation automatique des cash flows',
          'Pricing dynamique basé sur l\'IA',
          'Finance augmentée pour les analystes'
        ],
        kpis: ['Précision prévisions 95%', 'Détection fraudes automatique'],
        budget_estimate: '100-300k€'
      }
    ]
  };

  static generateRecommendations(
    department: string, 
    overallScore: number, 
    axisScores: { [key: string]: number }
  ): DepartmentRecommendation {
    const maturityLevel = this.getMaturityLevel(overallScore);
    let recommendations: ActionItem[];

    // Sélection des recommandations selon le département et le score
    if (department.toLowerCase().includes('rh') || department.toLowerCase().includes('hr')) {
      if (overallScore < 40) {
        recommendations = this.rhRecommendations.beginner;
      } else if (overallScore < 70) {
        recommendations = this.rhRecommendations.intermediate;
      } else {
        recommendations = this.rhRecommendations.advanced;
      }
    } else if (department.toLowerCase().includes('daf') || department.toLowerCase().includes('finance')) {
      if (overallScore < 40) {
        recommendations = this.dafRecommendations.beginner;
      } else if (overallScore < 70) {
        recommendations = this.dafRecommendations.intermediate;
      } else {
        recommendations = this.dafRecommendations.advanced;
      }
    } else {
      // Recommandations génériques
      recommendations = this.getGenericRecommendations(overallScore);
    }

    // Tri par priorité
    const priorityOrder = { 'CRITIQUE': 1, 'IMPORTANT': 2, 'OPTIMISATION': 3 };
    recommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    // Création de la roadmap
    const roadmap = this.createRoadmap(recommendations);
    
    // Identification des quick wins
    const quickWins = recommendations.filter(r => 
      r.effort === 'FAIBLE' && (r.impact === 'MOYEN' || r.impact === 'HAUT')
    );

    return {
      department,
      overall_score: overallScore,
      maturity_level: maturityLevel,
      priority_actions: recommendations.slice(0, 5), // Top 5 priorités
      roadmap,
      quick_wins: quickWins
    };
  }

  private static getMaturityLevel(score: number): string {
    if (score < 25) return 'Débutant - Transformation urgente requise';
    if (score < 50) return 'Intermédiaire - Bases à consolider';
    if (score < 75) return 'Avancé - Optimisations possibles';
    return 'Expert - Innovation et leadership';
  }

  private static createRoadmap(recommendations: ActionItem[]): {
    phase_1: ActionItem[];
    phase_2: ActionItem[];
    phase_3: ActionItem[];
  } {
    const critiques = recommendations.filter(r => r.priority === 'CRITIQUE');
    const importantes = recommendations.filter(r => r.priority === 'IMPORTANT');
    const optimisations = recommendations.filter(r => r.priority === 'OPTIMISATION');

    return {
      phase_1: critiques, // 0-6 mois
      phase_2: importantes, // 6-12 mois
      phase_3: optimisations // 12-24 mois
    };
  }

  private static getGenericRecommendations(score: number): ActionItem[] {
    // Recommandations génériques selon le score
    if (score < 40) {
      return [
        {
          id: 'generic-strategy',
          title: 'Définir une stratégie de transformation digitale',
          description: 'Établir une vision claire et une roadmap pour la digitalisation.',
          priority: 'CRITIQUE',
          impact: 'HAUT',
          effort: 'MOYEN',
          timeline: '3-6 mois',
          category: 'STRATEGIE',
          actions: [
            'Audit de l\'existant',
            'Définition de la vision',
            'Roadmap de transformation',
            'Allocation des ressources'
          ]
        }
      ];
    }
    return [];
  }
}

export default RecommendationEngine;
