-- Sample data for demonstration purposes

-- Insert a default admin user (after auth signup)
-- This should be done manually after creating the user in Supabase Auth
-- UPDATE public.users SET role = 'admin' WHERE email = 'admin@example.com';

-- Insert sample questionnaire for Industry sector
INSERT INTO public.questionnaires (title, description, sector_id, version, created_by) 
SELECT 
  'Diagnostic Maturité IA - Industrie',
  'Évaluation complète de la maturité IA pour le secteur industriel',
  s.id,
  '1.0',
  u.id
FROM public.sectors s, public.users u
WHERE s.code = 'IND' AND u.role = 'admin'
LIMIT 1;

-- Insert axes for the questionnaire
INSERT INTO public.axes (name, description, weight, questionnaire_id, order_index)
SELECT 
  axis_name,
  axis_description,
  axis_weight,
  q.id,
  axis_order
FROM public.questionnaires q,
(VALUES 
  ('Gouvernance & Stratégie IA', 'Leadership, vision et stratégie de transformation IA', 0.20, 1),
  ('Processus Métiers', 'Optimisation et automatisation des processus', 0.25, 2),
  ('Culture & Compétences', 'Adoption culturelle et développement des compétences', 0.20, 3),
  ('Infrastructure & Outils', 'Capacités techniques et infrastructure', 0.20, 4),
  ('Pilotage & Mesure', 'KPIs, gouvernance des données et mesure de performance', 0.15, 5)
) AS axes_data(axis_name, axis_description, axis_weight, axis_order)
WHERE q.title = 'Diagnostic Maturité IA - Industrie';

-- Insert sample questions for each axis
-- Governance & Strategy axis questions
INSERT INTO public.questions (title, description, type, options, weight, axis_id, order_index, is_required)
SELECT 
  question_title,
  question_description,
  question_type::question_type,
  question_options::jsonb,
  question_weight,
  a.id,
  question_order,
  true
FROM public.axes a,
(VALUES 
  ('Existe-t-il une stratégie IA formalisée dans votre organisation ?', 
   'Une stratégie IA claire définit les objectifs, priorités et feuille de route', 
   'single_choice', 
   '[{"label": "Oui, stratégie complète et communiquée", "value": "complete", "score": 5}, 
     {"label": "Stratégie en cours de définition", "value": "developing", "score": 3}, 
     {"label": "Réflexions informelles uniquement", "value": "informal", "score": 1}, 
     {"label": "Aucune stratégie", "value": "none", "score": 0}]',
   1.0, 1),
  ('Le leadership soutient-il activement les initiatives IA ?', 
   'Implication et soutien de la direction générale', 
   'scale', 
   '[{"label": "Pas du tout", "value": 1, "score": 1}, 
     {"label": "Peu", "value": 2, "score": 2}, 
     {"label": "Moyennement", "value": 3, "score": 3}, 
     {"label": "Fortement", "value": 4, "score": 4}, 
     {"label": "Très fortement", "value": 5, "score": 5}]',
   1.0, 2),
  ('Y a-t-il un budget dédié aux projets IA ?', 
   'Allocation budgétaire spécifique pour les initiatives IA', 
   'single_choice', 
   '[{"label": "Budget significatif alloué", "value": "significant", "score": 5}, 
     {"label": "Budget limité mais existant", "value": "limited", "score": 3}, 
     {"label": "Pas de budget spécifique", "value": "none", "score": 0}]',
   1.0, 3)
) AS questions_data(question_title, question_description, question_type, question_options, question_weight, question_order)
WHERE a.name = 'Gouvernance & Stratégie IA';

-- Process optimization axis questions
INSERT INTO public.questions (title, description, type, options, weight, axis_id, order_index, is_required)
SELECT 
  question_title,
  question_description,
  question_type::question_type,
  question_options::jsonb,
  question_weight,
  a.id,
  question_order,
  true
FROM public.axes a,
(VALUES 
  ('Quel pourcentage de vos processus métiers sont documentés ?', 
   'Documentation des processus existants', 
   'single_choice', 
   '[{"label": "Plus de 80%", "value": "high", "score": 5}, 
     {"label": "50-80%", "value": "medium", "score": 3}, 
     {"label": "20-50%", "value": "low", "score": 2}, 
     {"label": "Moins de 20%", "value": "very_low", "score": 1}]',
   1.0, 1),
  ('Utilisez-vous des outils d\''automatisation dans vos processus ?', 
   'Niveau d\''automatisation actuel', 
   'multiple_choice', 
   '[{"label": "RPA (Robotic Process Automation)", "value": "rpa", "score": 2}, 
     {"label": "Workflows automatisés", "value": "workflows", "score": 2}, 
     {"label": "APIs et intégrations", "value": "apis", "score": 1}, 
     {"label": "Aucun outil d\''automatisation", "value": "none", "score": 0}]',
   1.0, 2)
) AS questions_data(question_title, question_description, question_type, question_options, question_weight, question_order)
WHERE a.name = 'Processus Métiers';

-- Insert sample benchmarks
INSERT INTO public.benchmarks (sector_id, axis_id, percentile_25, percentile_50, percentile_75, percentile_90, sample_size)
SELECT 
  s.id,
  a.id,
  45.0,
  62.0,
  78.0,
  89.0,
  150
FROM public.sectors s, public.axes a, public.questionnaires q
WHERE s.code = 'IND' 
  AND a.questionnaire_id = q.id 
  AND q.title = 'Diagnostic Maturité IA - Industrie';
