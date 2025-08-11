-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- Create custom types/enums
create type user_role as enum ('admin', 'consultant', 'client');
create type question_type as enum ('scale', 'multiple_choice', 'single_choice', 'text', 'boolean');
create type assessment_status as enum ('draft', 'in_progress', 'completed');
create type recommendation_priority as enum ('low', 'medium', 'high', 'critical');
create type timeframe as enum ('immediate', 'short_term', 'medium_term', 'long_term');
create type recommendation_category as enum ('strategy', 'process', 'technology', 'skills', 'governance');

-- Sectors table
create table public.sectors (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  description text,
  code text not null unique,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Users table (extends Supabase auth.users)
create table public.users (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text,
  role user_role default 'client',
  sector_id uuid references public.sectors(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Questionnaires table
create table public.questionnaires (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text,
  sector_id uuid references public.sectors(id),
  version text not null default '1.0',
  is_active boolean default true,
  created_by uuid references public.users(id) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Axes table (analysis dimensions)
create table public.axes (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  description text,
  weight decimal(3,2) default 1.0 check (weight > 0 and weight <= 1),
  questionnaire_id uuid references public.questionnaires(id) on delete cascade not null,
  order_index integer not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(questionnaire_id, order_index)
);

-- Questions table
create table public.questions (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text,
  type question_type not null,
  options jsonb, -- For multiple choice options
  weight decimal(3,2) default 1.0 check (weight > 0 and weight <= 1),
  axis_id uuid references public.axes(id) on delete cascade not null,
  order_index integer not null,
  is_required boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(axis_id, order_index)
);

-- Assessments table
create table public.assessments (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  questionnaire_id uuid references public.questionnaires(id) not null,
  status assessment_status default 'draft',
  total_score decimal(5,2),
  completed_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Responses table
create table public.responses (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  question_id uuid references public.questions(id) on delete cascade not null,
  value text not null, -- Store as text, convert as needed
  assessment_id uuid references public.assessments(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(assessment_id, question_id)
);

-- Scores table (calculated scores per axis)
create table public.scores (
  id uuid default uuid_generate_v4() primary key,
  assessment_id uuid references public.assessments(id) on delete cascade not null,
  axis_id uuid references public.axes(id) not null,
  score decimal(5,2) not null,
  max_score decimal(5,2) not null,
  percentage decimal(5,2) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(assessment_id, axis_id)
);

-- Recommendations table
create table public.recommendations (
  id uuid default uuid_generate_v4() primary key,
  assessment_id uuid references public.assessments(id) on delete cascade not null,
  axis_id uuid references public.axes(id),
  title text not null,
  description text not null,
  priority recommendation_priority not null,
  timeframe timeframe not null,
  category recommendation_category not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Benchmarks table (industry benchmarks)
create table public.benchmarks (
  id uuid default uuid_generate_v4() primary key,
  sector_id uuid references public.sectors(id) not null,
  axis_id uuid references public.axes(id) not null,
  percentile_25 decimal(5,2),
  percentile_50 decimal(5,2),
  percentile_75 decimal(5,2),
  percentile_90 decimal(5,2),
  sample_size integer,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(sector_id, axis_id)
);

-- Create indexes for performance
create index idx_users_role on public.users(role);
create index idx_users_sector_id on public.users(sector_id);
create index idx_questionnaires_sector_id on public.questionnaires(sector_id);
create index idx_questionnaires_is_active on public.questionnaires(is_active);
create index idx_axes_questionnaire_id on public.axes(questionnaire_id);
create index idx_questions_axis_id on public.questions(axis_id);
create index idx_assessments_user_id on public.assessments(user_id);
create index idx_assessments_status on public.assessments(status);
create index idx_responses_assessment_id on public.responses(assessment_id);
create index idx_scores_assessment_id on public.scores(assessment_id);
create index idx_recommendations_assessment_id on public.recommendations(assessment_id);

-- Create functions for automatic updated_at
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

-- Create triggers for updated_at
create trigger handle_updated_at before update on public.sectors for each row execute procedure public.handle_updated_at();
create trigger handle_updated_at before update on public.users for each row execute procedure public.handle_updated_at();
create trigger handle_updated_at before update on public.questionnaires for each row execute procedure public.handle_updated_at();
create trigger handle_updated_at before update on public.axes for each row execute procedure public.handle_updated_at();
create trigger handle_updated_at before update on public.questions for each row execute procedure public.handle_updated_at();
create trigger handle_updated_at before update on public.assessments for each row execute procedure public.handle_updated_at();
create trigger handle_updated_at before update on public.responses for each row execute procedure public.handle_updated_at();
create trigger handle_updated_at before update on public.scores for each row execute procedure public.handle_updated_at();
create trigger handle_updated_at before update on public.recommendations for each row execute procedure public.handle_updated_at();
create trigger handle_updated_at before update on public.benchmarks for each row execute procedure public.handle_updated_at();

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
alter table public.sectors enable row level security;
alter table public.users enable row level security;
alter table public.questionnaires enable row level security;
alter table public.axes enable row level security;
alter table public.questions enable row level security;
alter table public.assessments enable row level security;
alter table public.responses enable row level security;
alter table public.scores enable row level security;
alter table public.recommendations enable row level security;
alter table public.benchmarks enable row level security;

-- Sectors policies (readable by all, manageable by admins)
create policy "Sectors are viewable by everyone" on public.sectors for select using (true);
create policy "Sectors are manageable by admins" on public.sectors for all using (
  exists (
    select 1 from public.users
    where users.id = auth.uid() and users.role = 'admin'
  )
);

-- Users policies
create policy "Users can view their own profile" on public.users for select using (auth.uid() = id);
create policy "Users can update their own profile" on public.users for update using (auth.uid() = id);
create policy "Admins can view all users" on public.users for select using (
  exists (
    select 1 from public.users
    where users.id = auth.uid() and users.role = 'admin'
  )
);
create policy "Admins can manage all users" on public.users for all using (
  exists (
    select 1 from public.users
    where users.id = auth.uid() and users.role = 'admin'
  )
);

-- Questionnaires policies
create policy "Questionnaires are viewable by authenticated users" on public.questionnaires for select using (auth.role() = 'authenticated');
create policy "Questionnaires are manageable by admins and consultants" on public.questionnaires for all using (
  exists (
    select 1 from public.users
    where users.id = auth.uid() and users.role in ('admin', 'consultant')
  )
);

-- Axes policies
create policy "Axes are viewable by authenticated users" on public.axes for select using (auth.role() = 'authenticated');
create policy "Axes are manageable by admins and consultants" on public.axes for all using (
  exists (
    select 1 from public.users
    where users.id = auth.uid() and users.role in ('admin', 'consultant')
  )
);

-- Questions policies
create policy "Questions are viewable by authenticated users" on public.questions for select using (auth.role() = 'authenticated');
create policy "Questions are manageable by admins and consultants" on public.questions for all using (
  exists (
    select 1 from public.users
    where users.id = auth.uid() and users.role in ('admin', 'consultant')
  )
);

-- Assessments policies
create policy "Users can view their own assessments" on public.assessments for select using (auth.uid() = user_id);
create policy "Users can create their own assessments" on public.assessments for insert with check (auth.uid() = user_id);
create policy "Users can update their own assessments" on public.assessments for update using (auth.uid() = user_id);
create policy "Admins and consultants can view all assessments" on public.assessments for select using (
  exists (
    select 1 from public.users
    where users.id = auth.uid() and users.role in ('admin', 'consultant')
  )
);

-- Responses policies
create policy "Users can view their own responses" on public.responses for select using (auth.uid() = user_id);
create policy "Users can create their own responses" on public.responses for insert with check (auth.uid() = user_id);
create policy "Users can update their own responses" on public.responses for update using (auth.uid() = user_id);
create policy "Admins and consultants can view all responses" on public.responses for select using (
  exists (
    select 1 from public.users
    where users.id = auth.uid() and users.role in ('admin', 'consultant')
  )
);

-- Scores policies
create policy "Users can view their own scores" on public.scores for select using (
  exists (
    select 1 from public.assessments
    where assessments.id = assessment_id and assessments.user_id = auth.uid()
  )
);
create policy "Scores are manageable by system" on public.scores for all using (
  exists (
    select 1 from public.users
    where users.id = auth.uid() and users.role in ('admin', 'consultant')
  )
);

-- Recommendations policies
create policy "Users can view their own recommendations" on public.recommendations for select using (
  exists (
    select 1 from public.assessments
    where assessments.id = assessment_id and assessments.user_id = auth.uid()
  )
);
create policy "Recommendations are manageable by system" on public.recommendations for all using (
  exists (
    select 1 from public.users
    where users.id = auth.uid() and users.role in ('admin', 'consultant')
  )
);

-- Benchmarks policies
create policy "Benchmarks are viewable by authenticated users" on public.benchmarks for select using (auth.role() = 'authenticated');
create policy "Benchmarks are manageable by admins" on public.benchmarks for all using (
  exists (
    select 1 from public.users
    where users.id = auth.uid() and users.role = 'admin'
  )
);

-- Insert default sectors
insert into public.sectors (name, description, code) values
  ('Industrie', 'Secteur industriel et manufacturier', 'IND'),
  ('Services', 'Secteur des services', 'SRV'),
  ('Technologie', 'Secteur technologique et numérique', 'TECH'),
  ('Santé', 'Secteur de la santé', 'HEALTH'),
  ('Finance', 'Secteur financier et bancaire', 'FIN'),
  ('Retail', 'Commerce et distribution', 'RET'),
  ('Éducation', 'Secteur éducatif', 'EDU'),
  ('Transport', 'Transport et logistique', 'TRANS'),
  ('Énergie', 'Secteur énergétique', 'ENG'),
  ('Agriculture', 'Agriculture et agroalimentaire', 'AGR');
