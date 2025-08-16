-- Add character system for mood-based avatars and tones

-- Characters table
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

-- Add character_id to sessions table
alter table sessions add column if not exists character_id text references characters(id);

-- Create index for character lookups
create index if not exists sessions_character_id_idx on sessions(character_id); 