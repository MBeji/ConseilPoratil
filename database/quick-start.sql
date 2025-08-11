-- Script minimal pour démarrer rapidement ConseilIA
-- À exécuter dans le SQL Editor de Supabase

-- 1. Créer la table users étendue
create table if not exists public.users (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text,
  role text default 'client' check (role in ('admin', 'consultant', 'client')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Activer RLS
alter table public.users enable row level security;

-- 3. Créer les politiques de base
create policy "Users can view their own profile" on public.users for select using (auth.uid() = id);
create policy "Users can update their own profile" on public.users for update using (auth.uid() = id);
create policy "Enable insert for authenticated users only" on public.users for insert with check (auth.uid() = id);

-- 4. Créer une fonction pour gérer l'insertion automatique des nouveaux utilisateurs
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

-- 5. Créer le trigger pour les nouveaux utilisateurs
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 6. Insérer un utilisateur admin de test (optionnel)
-- Remplacez 'your-email@example.com' par votre email
-- insert into public.users (id, email, full_name, role) 
-- values ('00000000-0000-0000-0000-000000000000', 'admin@conseibia.com', 'Admin Test', 'admin')
-- on conflict (id) do nothing;
