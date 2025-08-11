import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const supabase = await createClient();

    // Questionnaire RH
    const { data: rhQuestionnaire } = await supabase
      .from('questionnaires')
      .insert({
        title: 'Diagnostic RH - Transformation Digitale',
        description: 'Évaluation de la maturité digitale du département Ressources Humaines',
        version: '1.0',
        is_active: true
      })
      .select()
      .single();

    if (rhQuestionnaire) {
      // Axes RH
      const { data: rhAxes } = await supabase
        .from('axes')
        .insert([
          {
            questionnaire_id: rhQuestionnaire.id,
            title: 'Stratégie RH Digitale',
            description: 'Vision et stratégie de transformation digitale RH',
            weight: 20,
            order_index: 0
          },
          {
            questionnaire_id: rhQuestionnaire.id,
            title: 'Processus RH',
            description: 'Digitalisation des processus de recrutement, formation, évaluation',
            weight: 30,
            order_index: 1
          },
          {
            questionnaire_id: rhQuestionnaire.id,
            title: 'Outils et Technologies RH',
            description: 'SIRH, ATS, LMS et autres outils digitaux',
            weight: 25,
            order_index: 2
          },
          {
            questionnaire_id: rhQuestionnaire.id,
            title: 'Analytics RH et Data',
            description: 'Utilisation des données RH pour les décisions',
            weight: 15,
            order_index: 3
          },
          {
            questionnaire_id: rhQuestionnaire.id,
            title: 'Compétences Digitales',
            description: 'Compétences digitales des équipes RH',
            weight: 10,
            order_index: 4
          }
        ])
        .select();

      // Questions pour chaque axe
      if (rhAxes) {
        for (const axis of rhAxes) {
          let questions: any[] = [];

          if (axis.title === 'Stratégie RH Digitale') {
            questions = [
              {
                axis_id: axis.id,
                question_text: 'Avez-vous une stratégie RH digitale formalisée et alignée avec la stratégie d\'entreprise ?',
                question_type: 'multiple_choice',
                weight: 3,
                order_index: 0,
                options: [
                  { value: '1', label: 'Aucune stratégie RH digitale', score: 1 },
                  { value: '2', label: 'Réflexions informelles', score: 2 },
                  { value: '3', label: 'Stratégie en cours de définition', score: 3 },
                  { value: '4', label: 'Stratégie définie mais non formalisée', score: 4 },
                  { value: '5', label: 'Stratégie formalisée et déployée', score: 5 }
                ],
                max_score: 5
              },
              {
                axis_id: axis.id,
                question_text: 'La direction générale soutient-elle activement la transformation digitale RH ?',
                question_type: 'multiple_choice',
                weight: 2,
                order_index: 1,
                options: [
                  { value: '1', label: 'Aucun soutien', score: 1 },
                  { value: '2', label: 'Soutien limité', score: 2 },
                  { value: '3', label: 'Soutien modéré', score: 3 },
                  { value: '4', label: 'Soutien fort avec budget', score: 4 },
                  { value: '5', label: 'Champion de la transformation RH', score: 5 }
                ],
                max_score: 5
              }
            ];
          } else if (axis.title === 'Processus RH') {
            questions = [
              {
                axis_id: axis.id,
                question_text: 'À quel niveau vos processus de recrutement sont-ils digitalisés ?',
                question_type: 'multiple_choice',
                weight: 3,
                order_index: 0,
                options: [
                  { value: '1', label: 'Processus entièrement manuels', score: 1 },
                  { value: '2', label: 'Quelques outils basiques', score: 2 },
                  { value: '3', label: 'ATS de base utilisé', score: 3 },
                  { value: '4', label: 'Processus largement automatisés', score: 4 },
                  { value: '5', label: 'IA et automation avancée', score: 5 }
                ],
                max_score: 5
              },
              {
                axis_id: axis.id,
                question_text: 'Comment gérez-vous la formation et le développement des compétences ?',
                question_type: 'multiple_choice',
                weight: 3,
                order_index: 1,
                options: [
                  { value: '1', label: 'Formation traditionnelle uniquement', score: 1 },
                  { value: '2', label: 'Quelques formations en ligne', score: 2 },
                  { value: '3', label: 'LMS de base déployé', score: 3 },
                  { value: '4', label: 'Parcours personnalisés', score: 4 },
                  { value: '5', label: 'IA et adaptive learning', score: 5 }
                ],
                max_score: 5
              }
            ];
          } else if (axis.title === 'Outils et Technologies RH') {
            questions = [
              {
                axis_id: axis.id,
                question_text: 'Quel est le niveau d\'intégration de votre SIRH ?',
                question_type: 'multiple_choice',
                weight: 3,
                order_index: 0,
                options: [
                  { value: '1', label: 'Pas de SIRH ou très basique', score: 1 },
                  { value: '2', label: 'SIRH basique non intégré', score: 2 },
                  { value: '3', label: 'SIRH avec modules de base', score: 3 },
                  { value: '4', label: 'SIRH intégré et moderne', score: 4 },
                  { value: '5', label: 'Suite RH complète et cloud', score: 5 }
                ],
                max_score: 5
              }
            ];
          } else if (axis.title === 'Analytics RH et Data') {
            questions = [
              {
                axis_id: axis.id,
                question_text: 'Utilisez-vous les données RH pour prendre des décisions stratégiques ?',
                question_type: 'multiple_choice',
                weight: 3,
                order_index: 0,
                options: [
                  { value: '1', label: 'Décisions basées sur l\'intuition', score: 1 },
                  { value: '2', label: 'Quelques indicateurs basiques', score: 2 },
                  { value: '3', label: 'Tableaux de bord RH', score: 3 },
                  { value: '4', label: 'Analytics avancés', score: 4 },
                  { value: '5', label: 'People Analytics prédictifs', score: 5 }
                ],
                max_score: 5
              }
            ];
          } else if (axis.title === 'Compétences Digitales') {
            questions = [
              {
                axis_id: axis.id,
                question_text: 'Quel est le niveau de compétences digitales de votre équipe RH ?',
                question_type: 'multiple_choice',
                weight: 3,
                order_index: 0,
                options: [
                  { value: '1', label: 'Compétences digitales très limitées', score: 1 },
                  { value: '2', label: 'Utilisation basique des outils', score: 2 },
                  { value: '3', label: 'Bonnes compétences fonctionnelles', score: 3 },
                  { value: '4', label: 'Équipe RH digitalement mature', score: 4 },
                  { value: '5', label: 'Experts en RH Tech', score: 5 }
                ],
                max_score: 5
              }
            ];
          }

          await supabase
            .from('questions')
            .insert(questions);
        }
      }
    }

    // Questionnaire DAF
    const { data: dafQuestionnaire } = await supabase
      .from('questionnaires')
      .insert({
        title: 'Diagnostic DAF - Finance Digitale',
        description: 'Évaluation de la digitalisation des processus financiers et comptables',
        version: '1.0',
        is_active: true
      })
      .select()
      .single();

    if (dafQuestionnaire) {
      const { data: dafAxes } = await supabase
        .from('axes')
        .insert([
          {
            questionnaire_id: dafQuestionnaire.id,
            title: 'Stratégie Finance Digitale',
            description: 'Vision et roadmap de transformation digitale finance',
            weight: 20,
            order_index: 0
          },
          {
            questionnaire_id: dafQuestionnaire.id,
            title: 'Processus Financiers',
            description: 'Automatisation comptable, reporting, budgeting',
            weight: 30,
            order_index: 1
          },
          {
            questionnaire_id: dafQuestionnaire.id,
            title: 'Outils et ERP Finance',
            description: 'Systèmes financiers, ERP, outils de reporting',
            weight: 25,
            order_index: 2
          },
          {
            questionnaire_id: dafQuestionnaire.id,
            title: 'Business Intelligence Finance',
            description: 'Analytics, prévisions, aide à la décision',
            weight: 15,
            order_index: 3
          },
          {
            questionnaire_id: dafQuestionnaire.id,
            title: 'Contrôle et Conformité',
            description: 'Digitalisation du contrôle interne',
            weight: 10,
            order_index: 4
          }
        ])
        .select();

      // Questions DAF (version simplifiée)
      if (dafAxes) {
        for (const axis of dafAxes) {
          let questions: any[] = [];

          if (axis.title === 'Stratégie Finance Digitale') {
            questions = [
              {
                axis_id: axis.id,
                question_text: 'Avez-vous une stratégie de transformation digitale des processus financiers ?',
                question_type: 'multiple_choice',
                weight: 3,
                order_index: 0,
                options: [
                  { value: '1', label: 'Aucune stratégie digitale', score: 1 },
                  { value: '2', label: 'Réflexions informelles', score: 2 },
                  { value: '3', label: 'Stratégie en cours de définition', score: 3 },
                  { value: '4', label: 'Stratégie définie avec roadmap', score: 4 },
                  { value: '5', label: 'Stratégie déployée et mesurée', score: 5 }
                ],
                max_score: 5
              }
            ];
          } else if (axis.title === 'Processus Financiers') {
            questions = [
              {
                axis_id: axis.id,
                question_text: 'Quel est le niveau d\'automatisation de votre comptabilité ?',
                question_type: 'multiple_choice',
                weight: 3,
                order_index: 0,
                options: [
                  { value: '1', label: 'Processus entièrement manuels', score: 1 },
                  { value: '2', label: 'Quelques automatisations basiques', score: 2 },
                  { value: '3', label: 'Automatisation partielle', score: 3 },
                  { value: '4', label: 'Forte automatisation', score: 4 },
                  { value: '5', label: 'Comptabilité intelligente', score: 5 }
                ],
                max_score: 5
              }
            ];
          }

          if (questions.length > 0) {
            await supabase
              .from('questions')
              .insert(questions);
          }
        }
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Questionnaires créés avec succès',
      questionnaires: [rhQuestionnaire?.id, dafQuestionnaire?.id]
    });

  } catch (error) {
    console.error('Erreur lors de la création des questionnaires:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création des questionnaires' },
      { status: 500 }
    );
  }
}
