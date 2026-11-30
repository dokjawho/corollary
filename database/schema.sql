-- ==============================================================================
-- COROLLARY DATABASE SCHEMA
-- Target DBMS: PostgreSQL (Supabase Compatible)
-- ==============================================================================

-- DEV RESET ONLY: uncomment these lines to wipe everything (this deletes all users and roadmaps!).
-- DROP TABLE IF EXISTS ROADMAP_ITEM CASCADE;
-- DROP TABLE IF EXISTS QUIZ_ANSWER CASCADE;
-- DROP TABLE IF EXISTS ROADMAP CASCADE;
-- DROP TABLE IF EXISTS RESOURCE_SUBMISSION CASCADE;
-- DROP TABLE IF EXISTS USERS CASCADE;
-- DROP TABLE IF EXISTS QUIZ_QUESTION CASCADE;
-- DROP TABLE IF EXISTS SUBTOPIC_RESOURCE CASCADE;
-- DROP TABLE IF EXISTS RESOURCE CASCADE;
-- DROP TABLE IF EXISTS CHAPTER_SUBTOPIC CASCADE;
-- DROP TABLE IF EXISTS SUBTOPIC CASCADE;
-- DROP TABLE IF EXISTS CHAPTER CASCADE;
-- DROP TABLE IF EXISTS SUBJECT CASCADE;

-- 1. SUBJECT
CREATE TABLE IF NOT EXISTS SUBJECT (
    subject_id SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE
);

-- 2. CHAPTER
CREATE TABLE IF NOT EXISTS CHAPTER (
    chapter_id SERIAL PRIMARY KEY,
    subject_id INT NOT NULL REFERENCES SUBJECT(subject_id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    sort_order INT NOT NULL DEFAULT 1
);

-- 3. SUBTOPIC
CREATE TABLE IF NOT EXISTS SUBTOPIC (
    subtopic_id SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    description TEXT
);

-- 4. CHAPTER_SUBTOPIC (Many-to-Many between Chapter and Subtopic with ordering)
CREATE TABLE IF NOT EXISTS CHAPTER_SUBTOPIC (
    chapter_id INT NOT NULL REFERENCES CHAPTER(chapter_id) ON DELETE CASCADE,
    subtopic_id INT NOT NULL REFERENCES SUBTOPIC(subtopic_id) ON DELETE CASCADE,
    sort_order INT NOT NULL DEFAULT 1,
    PRIMARY KEY (chapter_id, subtopic_id)
);

-- 5. RESOURCE (Educational resources: videos, articles, simulations, papers, etc.)
CREATE TABLE IF NOT EXISTS RESOURCE (
    resource_id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    url TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL, -- 'video', 'lecture', 'article', 'paper', 'problem_set', 'simulation', 'game', 'unsolved_problem'
    description TEXT,
    source_name TEXT,   -- e.g. '3Blue1Brown', 'MIT OCW', 'Quanta Magazine'
    minutes INT,        -- Estimated time in minutes
    difficulty SMALLINT CHECK (difficulty BETWEEN 1 AND 5) -- 1: intuitive to 5: advanced research
);

-- 6. SUBTOPIC_RESOURCE (Many-to-Many between Subtopics and Resources)
CREATE TABLE IF NOT EXISTS SUBTOPIC_RESOURCE (
    subtopic_id INT NOT NULL REFERENCES SUBTOPIC(subtopic_id) ON DELETE CASCADE,
    resource_id INT NOT NULL REFERENCES RESOURCE(resource_id) ON DELETE CASCADE,
    PRIMARY KEY (subtopic_id, resource_id)
);

-- 7. QUIZ_QUESTION (Slider questions for user preference profiling)
CREATE TABLE IF NOT EXISTS QUIZ_QUESTION (
    question_id SERIAL PRIMARY KEY,
    question_text TEXT NOT NULL,
    sort_order INT NOT NULL DEFAULT 1
);

-- 8. USERS (Registered accounts)
CREATE TABLE IF NOT EXISTS USERS (
    user_id SERIAL PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. ROADMAP (Generated path for a user; user_id is nullable to allow anonymous guest generation)
CREATE TABLE IF NOT EXISTS ROADMAP (
    roadmap_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES USERS(user_id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN NOT NULL DEFAULT true
);

-- 10. QUIZ_ANSWER (Answers linking a generated roadmap to user's quiz slider answers)
CREATE TABLE IF NOT EXISTS QUIZ_ANSWER (
    roadmap_id INT NOT NULL REFERENCES ROADMAP(roadmap_id) ON DELETE CASCADE,
    question_id INT NOT NULL REFERENCES QUIZ_QUESTION(question_id) ON DELETE CASCADE,
    score SMALLINT NOT NULL, -- Slider score (e.g. 1 to 10 or 0 to 100)
    PRIMARY KEY (roadmap_id, question_id)
);

-- 11. ROADMAP_ITEM (Resources assigned to a roadmap, step-by-step)
CREATE TABLE IF NOT EXISTS ROADMAP_ITEM (
    roadmap_id INT NOT NULL REFERENCES ROADMAP(roadmap_id) ON DELETE CASCADE,
    resource_id INT NOT NULL REFERENCES RESOURCE(resource_id) ON DELETE CASCADE,
    sort_order INT NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'completed')),
    PRIMARY KEY (roadmap_id, resource_id)
);

-- 12. RESOURCE_SUBMISSION (Community resource submissions with automated LLM vetting)
CREATE TABLE IF NOT EXISTS RESOURCE_SUBMISSION (
    submission_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES USERS(user_id) ON DELETE SET NULL,
    subtopic_id INT REFERENCES SUBTOPIC(subtopic_id) ON DELETE SET NULL,
    resource_id INT REFERENCES RESOURCE(resource_id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    type TEXT NOT NULL,
    note TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'under_review')),
    llm_verdict TEXT,
    llm_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================================================================
-- INDEXES FOR OPTIMAL QUERY PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_chapter_subject ON CHAPTER(subject_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_chapter_subtopic_order ON CHAPTER_SUBTOPIC(chapter_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_subtopic_resource_subtopic ON SUBTOPIC_RESOURCE(subtopic_id);
CREATE INDEX IF NOT EXISTS idx_subtopic_resource_resource ON SUBTOPIC_RESOURCE(resource_id);
CREATE INDEX IF NOT EXISTS idx_roadmap_user ON ROADMAP(user_id);
CREATE INDEX IF NOT EXISTS idx_roadmap_item_order ON ROADMAP_ITEM(roadmap_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_resource_submission_status ON RESOURCE_SUBMISSION(status);
CREATE INDEX IF NOT EXISTS idx_resource_type ON RESOURCE(type);

-- ==============================================================================
-- SECURITY (Supabase): only the Node backend should touch these tables.
-- RLS on + no policies + no grants to the public API roles means nobody can read
-- USERS.password_hash through Supabase's REST/GraphQL API with the anon key.
-- The backend connects with the postgres role and is not affected.
-- ==============================================================================
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['subject','chapter','subtopic','chapter_subtopic','resource','subtopic_resource',
                           'resource_submission','quiz_question','users','roadmap','quiz_answer','roadmap_item']
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
      EXECUTE format('REVOKE ALL ON TABLE %I FROM anon', t);
    END IF;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
      EXECUTE format('REVOKE ALL ON TABLE %I FROM authenticated', t);
    END IF;
  END LOOP;
END $$;
