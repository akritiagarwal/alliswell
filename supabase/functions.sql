-- RPC function for vector search with topic filtering
CREATE OR REPLACE FUNCTION match_resources(
  query_embedding vector(1536),
  match_count int DEFAULT 5,
  topic text DEFAULT NULL
)
RETURNS TABLE (
  id text,
  type text,
  title text,
  body text,
  url text,
  tags text[],
  source text,
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    r.id,
    r.type,
    r.title,
    r.body,
    r.url,
    r.tags,
    r.source,
    1 - (rv.embedding <=> query_embedding) as similarity
  FROM resources r
  JOIN resource_vectors rv ON r.id = rv.id
  WHERE 
    (topic IS NULL OR topic = ANY(r.tags))
  ORDER BY rv.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- RPC function for memory vectors search
CREATE OR REPLACE FUNCTION match_memory_vectors(
  user_id uuid,
  query_embedding vector(1536),
  match_count int DEFAULT 5
)
RETURNS TABLE (
  id uuid,
  note text,
  created_at timestamptz,
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    mv.id,
    mv.note,
    mv.created_at,
    1 - (mv.embedding <=> query_embedding) as similarity
  FROM memory_vectors mv
  WHERE mv.user_id = match_memory_vectors.user_id
  ORDER BY mv.embedding <=> query_embedding
  LIMIT match_count;
END;
$$; 