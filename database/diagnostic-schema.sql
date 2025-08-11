-- Extension du schéma pour les questionnaires et diagnostics
-- À exécuter dans Supabase après quick-start.sql

-- Table des secteurs d'activité
CREATE TABLE IF NOT EXISTS public.sectors (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  description text,
  code text NOT NULL UNIQUE,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Table des questionnaires
CREATE TABLE IF NOT EXISTS public.questionnaires (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  description text,
  sector_id uuid REFERENCES public.sectors(id),
  version text NOT NULL DEFAULT '1.0',
  is_active boolean DEFAULT true,
  created_by uuid REFERENCES public.users(id) NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Table des axes d'analyse
CREATE TABLE IF NOT EXISTS public.axes (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  description text,
  weight decimal(3,2) DEFAULT 1.0 CHECK (weight > 0 AND weight <= 1),
  questionnaire_id uuid REFERENCES public.questionnaires(id) ON DELETE CASCADE NOT NULL,
  order_index integer NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(questionnaire_id, order_index)
);

-- Types pour les questions
CREATE TYPE question_type AS ENUM ('scale', 'multiple_choice', 'single_choice', 'text', 'boolean');

-- Table des questions
CREATE TABLE IF NOT EXISTS public.questions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  description text,
  type question_type NOT NULL,
  options jsonb, -- Pour les options de choix multiples
  weight decimal(3,2) DEFAULT 1.0 CHECK (weight > 0 AND weight <= 1),
  axis_id uuid REFERENCES public.axes(id) ON DELETE CASCADE NOT NULL,
  order_index integer NOT NULL,
  is_required boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(axis_id, order_index)
);

-- Types pour les évaluations
CREATE TYPE assessment_status AS ENUM ('draft', 'in_progress', 'completed');

-- Table des évaluations/diagnostics
CREATE TABLE IF NOT EXISTS public.assessments (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  client_name text NOT NULL,
  client_email text,
  consultant_id uuid REFERENCES public.users(id) NOT NULL,
  questionnaire_id uuid REFERENCES public.questionnaires(id) NOT NULL,
  status assessment_status DEFAULT 'draft',
  total_score decimal(5,2),
  completed_at timestamp with time zone,
  notes text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Table des réponses
CREATE TABLE IF NOT EXISTS public.responses (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  assessment_id uuid REFERENCES public.assessments(id) ON DELETE CASCADE NOT NULL,
  question_id uuid REFERENCES public.questions(id) ON DELETE CASCADE NOT NULL,
  value text NOT NULL, -- Stocké comme texte, converti selon le besoin
  score decimal(5,2), -- Score calculé pour cette réponse
  notes text, -- Notes du consultant
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(assessment_id, question_id)
);

-- Table des scores par axe
CREATE TABLE IF NOT EXISTS public.scores (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  assessment_id uuid REFERENCES public.assessments(id) ON DELETE CASCADE NOT NULL,
  axis_id uuid REFERENCES public.axes(id) NOT NULL,
  score decimal(5,2) NOT NULL,
  max_score decimal(5,2) NOT NULL,
  percentage decimal(5,2) NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(assessment_id, axis_id)
);

-- Types pour les recommandations
CREATE TYPE recommendation_priority AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE timeframe AS ENUM ('immediate', 'short_term', 'medium_term', 'long_term');
CREATE TYPE recommendation_category AS ENUM ('strategy', 'process', 'technology', 'skills', 'governance');

-- Table des recommandations
CREATE TABLE IF NOT EXISTS public.recommendations (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  assessment_id uuid REFERENCES public.assessments(id) ON DELETE CASCADE NOT NULL,
  axis_id uuid REFERENCES public.axes(id),
  title text NOT NULL,
  description text NOT NULL,
  priority recommendation_priority NOT NULL,
  timeframe timeframe NOT NULL,
  category recommendation_category NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Activer RLS sur toutes les nouvelles tables
ALTER TABLE public.sectors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questionnaires ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.axes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recommendations ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour les secteurs (lecture pour tous, écriture pour admins/consultants)
CREATE POLICY "Sectors viewable by authenticated users" ON public.sectors FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Sectors manageable by consultants" ON public.sectors FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid() AND users.role IN ('admin', 'consultant')
  )
);

-- Politiques pour les questionnaires
CREATE POLICY "Questionnaires viewable by consultants" ON public.questionnaires FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid() AND users.role IN ('admin', 'consultant')
  )
);
CREATE POLICY "Questionnaires manageable by consultants" ON public.questionnaires FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid() AND users.role IN ('admin', 'consultant')
  )
);

-- Politiques pour les axes
CREATE POLICY "Axes viewable by consultants" ON public.axes FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid() AND users.role IN ('admin', 'consultant')
  )
);
CREATE POLICY "Axes manageable by consultants" ON public.axes FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid() AND users.role IN ('admin', 'consultant')
  )
);

-- Politiques pour les questions
CREATE POLICY "Questions viewable by consultants" ON public.questions FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid() AND users.role IN ('admin', 'consultant')
  )
);
CREATE POLICY "Questions manageable by consultants" ON public.questions FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid() AND users.role IN ('admin', 'consultant')
  )
);

-- Politiques pour les évaluations (consultants voient leurs propres évaluations)
CREATE POLICY "Assessments viewable by consultant" ON public.assessments FOR SELECT USING (
  consultant_id = auth.uid() OR 
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid() AND users.role = 'admin'
  )
);
CREATE POLICY "Assessments manageable by consultant" ON public.assessments FOR ALL USING (
  consultant_id = auth.uid() OR 
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid() AND users.role = 'admin'
  )
);

-- Politiques pour les réponses
CREATE POLICY "Responses viewable by assessment consultant" ON public.responses FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.assessments
    WHERE assessments.id = assessment_id AND (
      assessments.consultant_id = auth.uid() OR
      EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
    )
  )
);
CREATE POLICY "Responses manageable by assessment consultant" ON public.responses FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.assessments
    WHERE assessments.id = assessment_id AND (
      assessments.consultant_id = auth.uid() OR
      EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
    )
  )
);

-- Politiques similaires pour scores et recommendations
CREATE POLICY "Scores viewable by assessment consultant" ON public.scores FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.assessments
    WHERE assessments.id = assessment_id AND (
      assessments.consultant_id = auth.uid() OR
      EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
    )
  )
);
CREATE POLICY "Scores manageable by assessment consultant" ON public.scores FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.assessments
    WHERE assessments.id = assessment_id AND (
      assessments.consultant_id = auth.uid() OR
      EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
    )
  )
);

CREATE POLICY "Recommendations viewable by assessment consultant" ON public.recommendations FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.assessments
    WHERE assessments.id = assessment_id AND (
      assessments.consultant_id = auth.uid() OR
      EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
    )
  )
);
CREATE POLICY "Recommendations manageable by assessment consultant" ON public.recommendations FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.assessments
    WHERE assessments.id = assessment_id AND (
      assessments.consultant_id = auth.uid() OR
      EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
    )
  )
);

-- Insérer des données de base pour les secteurs
INSERT INTO public.sectors (name, description, code) VALUES
  ('Industrie', 'Secteur industriel et manufacturier', 'IND'),
  ('Services', 'Secteur des services aux entreprises', 'SRV'),
  ('Technologie', 'Secteur technologique et numérique', 'TECH'),
  ('Santé', 'Secteur de la santé et médical', 'HEALTH'),
  ('Finance', 'Secteur financier et bancaire', 'FIN'),
  ('Retail', 'Commerce et distribution', 'RET'),
  ('Éducation', 'Secteur éducatif et formation', 'EDU'),
  ('Transport', 'Transport et logistique', 'TRANS'),
  ('Énergie', 'Secteur énergétique et utilities', 'ENG'),
  ('Agriculture', 'Agriculture et agroalimentaire', 'AGR')
ON CONFLICT (code) DO NOTHING;
