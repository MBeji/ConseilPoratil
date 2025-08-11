-- Questionnaires par département avec plans d'action et recommandations

-- 1. QUESTIONNAIRE RH - TRANSFORMATION DIGITALE DES RESSOURCES HUMAINES
INSERT INTO questionnaires (title, description, version, is_active) VALUES
('Diagnostic RH - Transformation Digitale', 'Évaluation de la maturité digitale du département Ressources Humaines et de ses processus', '1.0', true);

-- Récupération de l'ID pour créer les axes RH
DO $$
DECLARE
    rh_questionnaire_uuid UUID;
    rh_strategy_axis_uuid UUID;
    rh_process_axis_uuid UUID;
    rh_tools_axis_uuid UUID;
    rh_data_axis_uuid UUID;
    rh_skills_axis_uuid UUID;
BEGIN
    SELECT id INTO rh_questionnaire_uuid FROM questionnaires WHERE title = 'Diagnostic RH - Transformation Digitale' LIMIT 1;
    
    IF rh_questionnaire_uuid IS NOT NULL THEN
        -- Axes RH
        INSERT INTO axes (questionnaire_id, title, description, weight, order_index) VALUES
        (rh_questionnaire_uuid, 'Stratégie RH Digitale', 'Vision et stratégie de transformation digitale RH', 20, 0)
        RETURNING id INTO rh_strategy_axis_uuid;
        
        INSERT INTO axes (questionnaire_id, title, description, weight, order_index) VALUES
        (rh_questionnaire_uuid, 'Processus RH', 'Digitalisation des processus de recrutement, formation, évaluation', 30, 1)
        RETURNING id INTO rh_process_axis_uuid;
        
        INSERT INTO axes (questionnaire_id, title, description, weight, order_index) VALUES
        (rh_questionnaire_uuid, 'Outils et Technologies RH', 'SIRH, ATS, LMS et autres outils digitaux', 25, 2)
        RETURNING id INTO rh_tools_axis_uuid;
        
        INSERT INTO axes (questionnaire_id, title, description, weight, order_index) VALUES
        (rh_questionnaire_uuid, 'Analytics RH et Data', 'Utilisation des données RH pour les décisions', 15, 3)
        RETURNING id INTO rh_data_axis_uuid;
        
        INSERT INTO axes (questionnaire_id, title, description, weight, order_index) VALUES
        (rh_questionnaire_uuid, 'Compétences Digitales', 'Compétences digitales des équipes RH et des collaborateurs', 10, 4)
        RETURNING id INTO rh_skills_axis_uuid;
        
        -- Questions Stratégie RH
        INSERT INTO questions (axis_id, question_text, question_type, weight, order_index, options, max_score) VALUES
        (rh_strategy_axis_uuid, 'Avez-vous une stratégie RH digitale formalisée et alignée avec la stratégie d''entreprise ?', 'multiple_choice', 3, 0,
         '[{"value": "1", "label": "Aucune stratégie RH digitale", "score": 1},
           {"value": "2", "label": "Réflexions informelles", "score": 2},
           {"value": "3", "label": "Stratégie en cours de définition", "score": 3},
           {"value": "4", "label": "Stratégie définie mais non formalisée", "score": 4},
           {"value": "5", "label": "Stratégie formalisée et déployée", "score": 5}]'::jsonb, 5),
           
        (rh_strategy_axis_uuid, 'La direction générale soutient-elle activement la transformation digitale RH ?', 'multiple_choice', 2, 1,
         '[{"value": "1", "label": "Aucun soutien", "score": 1},
           {"value": "2", "label": "Soutien limité", "score": 2},
           {"value": "3", "label": "Soutien modéré", "score": 3},
           {"value": "4", "label": "Soutien fort avec budget", "score": 4},
           {"value": "5", "label": "Champion de la transformation RH", "score": 5}]'::jsonb, 5);
           
        -- Questions Processus RH
        INSERT INTO questions (axis_id, question_text, question_type, weight, order_index, options, max_score) VALUES
        (rh_process_axis_uuid, 'À quel niveau vos processus de recrutement sont-ils digitalisés ?', 'multiple_choice', 3, 0,
         '[{"value": "1", "label": "Processus entièrement manuels", "score": 1},
           {"value": "2", "label": "Quelques outils basiques", "score": 2},
           {"value": "3", "label": "ATS de base utilisé", "score": 3},
           {"value": "4", "label": "Processus largement automatisés", "score": 4},
           {"value": "5", "label": "IA et automation avancée", "score": 5}]'::jsonb, 5),
           
        (rh_process_axis_uuid, 'Comment gérez-vous la formation et le développement des compétences ?', 'multiple_choice', 3, 1,
         '[{"value": "1", "label": "Formation traditionnelle uniquement", "score": 1},
           {"value": "2", "label": "Quelques formations en ligne", "score": 2},
           {"value": "3", "label": "LMS de base déployé", "score": 3},
           {"value": "4", "label": "Parcours personnalisés", "score": 4},
           {"value": "5", "label": "IA et adaptive learning", "score": 5}]'::jsonb, 5),
           
        (rh_process_axis_uuid, 'Vos processus d''évaluation et de gestion de performance sont-ils digitalisés ?', 'multiple_choice', 2, 2,
         '[{"value": "1", "label": "Évaluations papier/Excel", "score": 1},
           {"value": "2", "label": "Formulaires digitaux basiques", "score": 2},
           {"value": "3", "label": "Plateforme d''évaluation", "score": 3},
           {"value": "4", "label": "Feedback 360° automatisé", "score": 4},
           {"value": "5", "label": "Analytics prédictifs", "score": 5}]'::jsonb, 5);
           
        -- Questions Outils RH
        INSERT INTO questions (axis_id, question_text, question_type, weight, order_index, options, max_score) VALUES
        (rh_tools_axis_uuid, 'Quel est le niveau d''intégration de votre SIRH ?', 'multiple_choice', 3, 0,
         '[{"value": "1", "label": "Pas de SIRH ou très basique", "score": 1},
           {"value": "2", "label": "SIRH basique non intégré", "score": 2},
           {"value": "3", "label": "SIRH avec modules de base", "score": 3},
           {"value": "4", "label": "SIRH intégré et moderne", "score": 4},
           {"value": "5", "label": "Suite RH complète et cloud", "score": 5}]'::jsonb, 5),
           
        (rh_tools_axis_uuid, 'Utilisez-vous des outils d''IA ou d''automatisation en RH ?', 'multiple_choice', 2, 1,
         '[{"value": "1", "label": "Aucun outil IA", "score": 1},
           {"value": "2", "label": "Sensibilisation aux possibilités", "score": 2},
           {"value": "3", "label": "Tests ou pilotes en cours", "score": 3},
           {"value": "4", "label": "Quelques outils IA déployés", "score": 4},
           {"value": "5", "label": "IA intégrée dans les processus", "score": 5}]'::jsonb, 5);
           
        -- Questions Analytics RH
        INSERT INTO questions (axis_id, question_text, question_type, weight, order_index, options, max_score) VALUES
        (rh_data_axis_uuid, 'Utilisez-vous les données RH pour prendre des décisions stratégiques ?', 'multiple_choice', 3, 0,
         '[{"value": "1", "label": "Décisions basées sur l''intuition", "score": 1},
           {"value": "2", "label": "Quelques indicateurs basiques", "score": 2},
           {"value": "3", "label": "Tableaux de bord RH", "score": 3},
           {"value": "4", "label": "Analytics avancés", "score": 4},
           {"value": "5", "label": "People Analytics prédictifs", "score": 5}]'::jsonb, 5),
           
        (rh_data_axis_uuid, 'Quelle est la qualité de vos données RH ?', 'multiple_choice', 2, 1,
         '[{"value": "1", "label": "Données dispersées et incomplètes", "score": 1},
           {"value": "2", "label": "Données partiellement centralisées", "score": 2},
           {"value": "3", "label": "Données centralisées mais basiques", "score": 3},
           {"value": "4", "label": "Données de qualité et accessibles", "score": 4},
           {"value": "5", "label": "Data lake RH enrichi", "score": 5}]'::jsonb, 5);
           
        -- Questions Compétences
        INSERT INTO questions (axis_id, question_text, question_type, weight, order_index, options, max_score) VALUES
        (rh_skills_axis_uuid, 'Quel est le niveau de compétences digitales de votre équipe RH ?', 'multiple_choice', 3, 0,
         '[{"value": "1", "label": "Compétences digitales très limitées", "score": 1},
           {"value": "2", "label": "Utilisation basique des outils", "score": 2},
           {"value": "3", "label": "Bonnes compétences fonctionnelles", "score": 3},
           {"value": "4", "label": "Équipe RH digitalement mature", "score": 4},
           {"value": "5", "label": "Experts en RH Tech", "score": 5}]'::jsonb, 5);
    END IF;
END $$;

-- 2. QUESTIONNAIRE DAF - FINANCE DIGITALE
INSERT INTO questionnaires (title, description, version, is_active) VALUES
('Diagnostic DAF - Transformation Finance', 'Évaluation de la digitalisation des processus financiers et comptables', '1.0', true);

-- Questionnaire DAF
DO $$
DECLARE
    daf_questionnaire_uuid UUID;
    daf_strategy_axis_uuid UUID;
    daf_process_axis_uuid UUID;
    daf_tools_axis_uuid UUID;
    daf_data_axis_uuid UUID;
    daf_control_axis_uuid UUID;
BEGIN
    SELECT id INTO daf_questionnaire_uuid FROM questionnaires WHERE title = 'Diagnostic DAF - Transformation Finance' LIMIT 1;
    
    IF daf_questionnaire_uuid IS NOT NULL THEN
        -- Axes DAF
        INSERT INTO axes (questionnaire_id, title, description, weight, order_index) VALUES
        (daf_questionnaire_uuid, 'Stratégie Finance Digitale', 'Vision et roadmap de transformation digitale finance', 20, 0)
        RETURNING id INTO daf_strategy_axis_uuid;
        
        INSERT INTO axes (questionnaire_id, title, description, weight, order_index) VALUES
        (daf_questionnaire_uuid, 'Processus Financiers', 'Automatisation comptable, reporting, budgeting', 30, 1)
        RETURNING id INTO daf_process_axis_uuid;
        
        INSERT INTO axes (questionnaire_id, title, description, weight, order_index) VALUES
        (daf_questionnaire_uuid, 'Outils et ERP Finance', 'Systèmes financiers, ERP, outils de reporting', 25, 2)
        RETURNING id INTO daf_tools_axis_uuid;
        
        INSERT INTO axes (questionnaire_id, title, description, weight, order_index) VALUES
        (daf_questionnaire_uuid, 'Business Intelligence Finance', 'Analytics, prévisions, aide à la décision', 15, 3)
        RETURNING id INTO daf_data_axis_uuid;
        
        INSERT INTO axes (questionnaire_id, title, description, weight, order_index) VALUES
        (daf_questionnaire_uuid, 'Contrôle et Conformité', 'Digitalisation du contrôle interne et conformité', 10, 4)
        RETURNING id INTO daf_control_axis_uuid;
        
        -- Questions DAF (exemples clés)
        INSERT INTO questions (axis_id, question_text, question_type, weight, order_index, options, max_score) VALUES
        (daf_strategy_axis_uuid, 'Avez-vous une stratégie de transformation digitale des processus financiers ?', 'multiple_choice', 3, 0,
         '[{"value": "1", "label": "Aucune stratégie digitale", "score": 1},
           {"value": "2", "label": "Réflexions informelles", "score": 2},
           {"value": "3", "label": "Stratégie en cours de définition", "score": 3},
           {"value": "4", "label": "Stratégie définie avec roadmap", "score": 4},
           {"value": "5", "label": "Stratégie déployée et mesurée", "score": 5}]'::jsonb, 5),
           
        (daf_process_axis_uuid, 'Quel est le niveau d''automatisation de votre comptabilité ?', 'multiple_choice', 3, 0,
         '[{"value": "1", "label": "Processus entièrement manuels", "score": 1},
           {"value": "2", "label": "Quelques automatisations basiques", "score": 2},
           {"value": "3", "label": "Automatisation partielle", "score": 3},
           {"value": "4", "label": "Forte automatisation", "score": 4},
           {"value": "5", "label": "Comptabilité intelligente et prédictive", "score": 5}]'::jsonb, 5),
           
        (daf_tools_axis_uuid, 'Votre ERP finance est-il moderne et intégré ?', 'multiple_choice', 3, 0,
         '[{"value": "1", "label": "Pas d''ERP ou très obsolète", "score": 1},
           {"value": "2", "label": "ERP basique non intégré", "score": 2},
           {"value": "3", "label": "ERP moderne mais limité", "score": 3},
           {"value": "4", "label": "ERP intégré et cloud", "score": 4},
           {"value": "5", "label": "Suite finance complète et IA", "score": 5}]'::jsonb, 5),
           
        (daf_data_axis_uuid, 'Utilisez-vous l''intelligence artificielle pour les prévisions financières ?', 'multiple_choice', 3, 0,
         '[{"value": "1", "label": "Prévisions manuelles uniquement", "score": 1},
           {"value": "2", "label": "Modèles Excel avancés", "score": 2},
           {"value": "3", "label": "Outils de BI classiques", "score": 3},
           {"value": "4", "label": "Analytics prédictifs", "score": 4},
           {"value": "5", "label": "IA et machine learning", "score": 5}]'::jsonb, 5);
    END IF;
END $$;

-- 3. QUESTIONNAIRE IT - INFRASTRUCTURE ET DIGITAL
INSERT INTO questionnaires (title, description, version, is_active) VALUES
('Diagnostic IT - Infrastructure Digitale', 'Évaluation de la maturité de l''infrastructure IT et de la stratégie digitale', '1.0', true);

-- Templates de recommandations par département
INSERT INTO recommendation_templates (
    department, 
    score_range_min, 
    score_range_max, 
    priority, 
    category, 
    title, 
    description, 
    action_items, 
    timeline, 
    impact, 
    effort
) VALUES 
-- RH - Score faible (0-40%)
('RH', 0, 40, 'CRITIQUE', 'STRATEGIE', 
 'Définir une stratégie RH digitale', 
 'Votre département RH manque d''une vision claire de sa transformation digitale. Il est urgent de définir une stratégie pour ne pas prendre de retard.',
 '["Audit complet des processus RH actuels", "Benchmark des meilleures pratiques du marché", "Définition d''une roadmap de transformation", "Allocation d''un budget dédié", "Formation de l''équipe RH aux enjeux digitaux"]',
 '3-6 mois', 'HAUT', 'MOYEN'),

('RH', 0, 40, 'CRITIQUE', 'OUTILS', 
 'Mise en place d''un SIRH moderne', 
 'L''absence d''outils RH digitaux freine considérablement votre efficacité et votre capacité à prendre des décisions éclairées.',
 '["Définition du cahier des charges SIRH", "Consultation des éditeurs", "Choix et implémentation d''un SIRH cloud", "Migration des données", "Formation des utilisateurs"]',
 '6-12 mois', 'HAUT', 'HAUT'),

-- RH - Score moyen (40-70%)
('RH', 40, 70, 'IMPORTANT', 'PROCESSUS', 
 'Automatiser les processus de recrutement', 
 'Vos processus de recrutement peuvent être largement optimisés grâce à l''automatisation et l''IA.',
 '["Déploiement d''un ATS avancé", "Automatisation du sourcing", "Mise en place de chatbots RH", "Optimisation des parcours candidats", "Analytics de recrutement"]',
 '3-6 mois', 'MOYEN', 'MOYEN'),

('RH', 40, 70, 'IMPORTANT', 'ANALYTICS', 
 'Développer les People Analytics', 
 'Vos données RH sont sous-exploitées. Les People Analytics peuvent transformer vos décisions RH.',
 '["Audit de la qualité des données RH", "Mise en place de tableaux de bord", "Formation aux analytics RH", "Développement d''indicateurs prédictifs", "Culture data-driven"]',
 '6-9 mois', 'MOYEN', 'MOYEN'),

-- RH - Score élevé (70-100%)
('RH', 70, 100, 'OPTIMISATION', 'INNOVATION', 
 'Intégrer l''IA dans les processus RH', 
 'Vous avez une base solide. L''intégration d''IA avancée peut vous donner un avantage concurrentiel.',
 '["Pilotes d''IA en recrutement", "Prédiction du turnover", "Personnalisation des parcours de formation", "Chatbots RH intelligents", "Analytics prédictifs avancés"]',
 '6-12 mois', 'MOYEN', 'HAUT'),

-- DAF - Recommandations
('DAF', 0, 40, 'CRITIQUE', 'STRATEGIE', 
 'Stratégie de digitalisation financière urgente', 
 'Votre fonction finance accuse un retard critique en matière de digitalisation.',
 '["Audit des processus financiers", "Définition d''une stratégie finance digitale", "Roadmap de transformation", "Budget et ressources dédiées", "Sensibilisation de l''équipe"]',
 '3-6 mois', 'HAUT', 'MOYEN'),

('DAF', 0, 40, 'CRITIQUE', 'OUTILS', 
 'Modernisation urgente de l''ERP finance', 
 'Vos outils financiers obsolètes limitent votre efficacité et votre capacité d''analyse.',
 '["Cahier des charges ERP moderne", "Sélection d''une solution cloud", "Migration et intégration", "Automatisation des processus", "Formation des équipes"]',
 '6-12 mois', 'HAUT', 'HAUT'),

('DAF', 40, 70, 'IMPORTANT', 'PROCESSUS', 
 'Automatisation des processus comptables', 
 'L''automatisation de vos processus peut considérablement améliorer votre efficacité.',
 '["Robotisation des tâches répétitives", "Dématérialisation complète", "Automatisation des rapprochements", "Workflows d''approbation", "Contrôles automatisés"]',
 '3-6 mois', 'MOYEN', 'MOYEN'),

('DAF', 70, 100, 'OPTIMISATION', 'INNOVATION', 
 'Intelligence artificielle en finance', 
 'Votre maturité digitale permet d''intégrer des technologies avancées.',
 '["IA pour prévisions financières", "Détection de fraudes automatisée", "Analytics prédictifs", "Reporting temps réel intelligent", "Finance augmentée"]',
 '6-12 mois', 'MOYEN', 'HAUT');

-- Table pour les templates de recommandations
CREATE TABLE IF NOT EXISTS recommendation_templates (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    department VARCHAR(50) NOT NULL,
    score_range_min INTEGER NOT NULL,
    score_range_max INTEGER NOT NULL,
    priority VARCHAR(20) NOT NULL CHECK (priority IN ('CRITIQUE', 'IMPORTANT', 'OPTIMISATION')),
    category VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    action_items JSONB NOT NULL,
    timeline VARCHAR(50) NOT NULL,
    impact VARCHAR(20) NOT NULL CHECK (impact IN ('HAUT', 'MOYEN', 'FAIBLE')),
    effort VARCHAR(20) NOT NULL CHECK (effort IN ('HAUT', 'MOYEN', 'FAIBLE')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
