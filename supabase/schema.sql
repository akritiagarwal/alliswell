-- USERS
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text,
  name text,
  tz text,
  consents jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- CHARACTERS for mood-based avatars and tones
create table if not exists characters (
  id text primary key,
  theme text not null, -- life_advice | reflection | storytelling | deep_questions | spirituality | quick_answers
  name text not null,
  emoji text not null,
  style_hint text not null,
  baseline_tone text not null check (baseline_tone in ('warm','calm','coachy')),
  created_at timestamptz default now()
);

-- Insert character data
insert into characters (id,theme,name,emoji,style_hint,baseline_tone) values
('coach_leo','life_advice','Coach Leo','🦁','direct, motivating, concrete; one tiny action and one crisp question.', 'coachy'),
('mira_owl','reflection','Mira the Owl','🦉','soft, validating, reflective; name feeling + one grounding cue + one question.', 'warm'),
('ren_fox','storytelling','Ren the Fox','🦊','3–5 sentence parable; tie-back line; one bridging question.', 'calm'),
('kaya_sphinx','deep_questions','Kaya the Sphinx','🧩','one deep, perspective-opening question; no advice; minimal.', 'calm'),
('ash_crane','spirituality','Ash the Crane','🕊️','serene, contemplative; 30–60s practice; gentle check-in.', 'calm'),
('zip_hummingbird','quick_answers','Zip the Hummingbird','🐦','concise, practical; <=2 bullets; one vetted link.', 'coachy')
on conflict (id) do nothing;

-- SESSIONS
create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  mode text check (mode in ('voice','text')),
  tone_preset text,
  character_id text references characters(id),
  started_at timestamptz default now()
);

-- MESSAGES
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references sessions(id) on delete cascade,
  role text check (role in ('user','assistant','system')),
  text text,
  audio_url text,
  hume jsonb,
  resource_id text,
  created_at timestamptz default now()
);

-- RESOURCES (curated content for RAG)
create table if not exists resources (
  id text primary key,
  type text check (type in ('cbt','quote','video','article')),
  title text,
  body text,
  url text,
  tags text[],
  source text
);

-- PLANS
create table if not exists plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  goal text,
  actions jsonb,
  calendar_event_ids text[],
  created_at timestamptz default now()
);

-- JOURNAL
create table if not exists journal (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  title text,
  body text,
  tags text[],
  mood_snapshot jsonb,
  created_at timestamptz default now()
);

-- VECTOR store (pgvector) for RAG
create extension if not exists vector;
create table if not exists resource_vectors (
  id text primary key references resources(id) on delete cascade,
  embedding vector(1536) -- adjust if using different embedding size
);
create index if not exists resource_vectors_idx on resource_vectors using ivfflat (embedding vector_cosine_ops);

-- USER TRAITS for storing key user facts/preferences
create table if not exists user_traits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  key text not null,
  value text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, key)
);

-- MEMORY VECTORS for storing embeddings of important information
create table if not exists memory_vectors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  embedding vector(1536) not null,
  note text not null,
  created_at timestamptz default now()
);

-- Create indexes for memory tables
create index if not exists user_traits_user_id_idx on user_traits(user_id);
create index if not exists user_traits_key_idx on user_traits(key);
create index if not exists memory_vectors_user_id_idx on memory_vectors(user_id);
create index if not exists memory_vectors_embedding_idx on memory_vectors using ivfflat (embedding vector_cosine_ops);

-- Add trigger to update updated_at timestamp
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_user_traits_updated_at
  before update on user_traits
  for each row
  execute function update_updated_at_column(); 