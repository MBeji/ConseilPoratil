-- Données d'exemple pour ConseilIA
-- Insertion des secteurs d'activité par défaut

INSERT INTO sectors (name, code, description) VALUES
('Technologies de l''information', 'IT', 'Entreprises du secteur informatique et technologique'),
('Commerce et distribution', 'RETAIL', 'Commerce de détail, e-commerce, distribution'),
('Services financiers', 'FINANCE', 'Banques, assurances, services financiers'),
('Industrie manufacturière', 'MANUFACTURING', 'Production industrielle et manufacturière'),
('Santé et pharmaceutique', 'HEALTHCARE', 'Secteur de la santé, pharmaceutique, dispositifs médicaux'),
('Éducation et formation', 'EDUCATION', 'Établissements d''enseignement, formation professionnelle'),
('Transport et logistique', 'TRANSPORT', 'Transport, logistique, supply chain'),
('Énergie et utilities', 'ENERGY', 'Secteur énergétique, utilities, développement durable'),
('Médias et communication', 'MEDIA', 'Médias, communication, marketing, publicité'),
('Services professionnels', 'SERVICES', 'Conseil, services aux entreprises, services professionnels'),
('Immobilier et construction', 'REALESTATE', 'Immobilier, construction, BTP'),
('Hôtellerie et restauration', 'HOSPITALITY', 'Hôtels, restaurants, tourisme'),
('Agriculture et agroalimentaire', 'AGRI', 'Agriculture, agroalimentaire, biotechnologies'),
('Automobile', 'AUTO', 'Industrie automobile, mobilité'),
('Aéronautique et défense', 'AEROSPACE', 'Aéronautique, spatial, défense');

-- Exemple de questionnaire générique IA
INSERT INTO questionnaires (title, description, version, is_active) VALUES
('Diagnostic IA Générique', 'Questionnaire d''évaluation de la maturité IA applicable à tous secteurs', '1.0', true);
