ALTER TABLE "quiz_attempts"
ADD COLUMN IF NOT EXISTS "wrong_questions" jsonb DEFAULT '[]'::jsonb NOT NULL;
