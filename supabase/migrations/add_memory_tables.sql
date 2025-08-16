-- Add memory tables for conversation context and user traits

-- User traits table for storing key user facts/preferences
create table if not exists user_traits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  key text not null,
  value text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, key)
);

-- Memory vectors table for storing embeddings of important information
create table if not exists memory_vectors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  embedding vector(1536) not null,
  note text not null,
  created_at timestamptz default now()
);

-- Create indexes for efficient querying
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