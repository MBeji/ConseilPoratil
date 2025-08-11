-- Questionnaires par département - Version simplifiée pour test

-- 1. QUESTIONNAIRE RH
INSERT INTO questionnaires (title, description, version, is_active) VALUES
('Diagnostic RH - Transformation Digitale', 'Évaluation de la maturité digitale du département Ressources Humaines', '1.0', true);

-- 2. QUESTIONNAIRE DAF  
INSERT INTO questionnaires (title, description, version, is_active) VALUES
('Diagnostic DAF - Finance Digitale', 'Évaluation de la digitalisation des processus financiers et comptables', '1.0', true);

-- 3. QUESTIONNAIRE IT
INSERT INTO questionnaires (title, description, version, is_active) VALUES
('Diagnostic IT - Infrastructure Digitale', 'Évaluation de la maturité de l''infrastructure IT et stratégie digitale', '1.0', true);

-- 4. QUESTIONNAIRE MARKETING
INSERT INTO questionnaires (title, description, version, is_active) VALUES
('Diagnostic Marketing - Digital Marketing', 'Évaluation de la maturité du marketing digital et de l''expérience client', '1.0', true);

-- 5. QUESTIONNAIRE OPERATIONS
INSERT INTO questionnaires (title, description, version, is_active) VALUES
('Diagnostic Opérations - Industrie 4.0', 'Évaluation de la digitalisation des processus opérationnels et de production', '1.0', true);
