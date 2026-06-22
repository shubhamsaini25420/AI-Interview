-- =============================================
-- AI Interview Platform - Initial Schema
-- =============================================

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    profile_picture VARCHAR(500),
    role VARCHAR(20) NOT NULL DEFAULT 'CANDIDATE',
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    refresh_token TEXT,
    last_login TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- Resumes table
CREATE TABLE IF NOT EXISTS resumes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID NOT NULL REFERENCES users(id),
    original_file_name VARCHAR(500) NOT NULL,
    stored_file_name VARCHAR(500) NOT NULL,
    file_path VARCHAR(1000) NOT NULL,
    file_type VARCHAR(10),
    file_size BIGINT,
    raw_text TEXT,
    summary TEXT,
    experience TEXT,
    projects TEXT,
    years_of_experience INTEGER,
    current_role VARCHAR(200),
    education_level VARCHAR(100),
    ai_analysis TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    uploaded_at TIMESTAMP NOT NULL DEFAULT NOW(),
    analyzed_at TIMESTAMP
);

CREATE INDEX idx_resumes_candidate ON resumes(candidate_id);
CREATE INDEX idx_resumes_status ON resumes(status);

-- Resume skills (collection table)
CREATE TABLE IF NOT EXISTS resume_skills (
    resume_id UUID NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
    skill VARCHAR(100)
);

-- Resume technologies (collection table)
CREATE TABLE IF NOT EXISTS resume_technologies (
    resume_id UUID NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
    technology VARCHAR(100)
);

-- Resume strengths (collection table)
CREATE TABLE IF NOT EXISTS resume_strengths (
    resume_id UUID NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
    strength VARCHAR(200)
);

-- Resume weaknesses (collection table)
CREATE TABLE IF NOT EXISTS resume_weaknesses (
    resume_id UUID NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
    weakness VARCHAR(200)
);

-- Interviews table
CREATE TABLE IF NOT EXISTS interviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID NOT NULL REFERENCES users(id),
    resume_id UUID REFERENCES resumes(id),
    title VARCHAR(300) NOT NULL,
    job_role VARCHAR(200),
    job_description TEXT,
    type VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'SCHEDULED',
    scheduled_at TIMESTAMP,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    duration_minutes INTEGER,
    technical_score DECIMAL(4,2),
    communication_score DECIMAL(4,2),
    confidence_score DECIMAL(4,2),
    problem_solving_score DECIMAL(4,2),
    overall_score DECIMAL(4,2),
    recommendation TEXT,
    feedback TEXT,
    voice_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_interviews_candidate ON interviews(candidate_id);
CREATE INDEX idx_interviews_status ON interviews(status);
CREATE INDEX idx_interviews_type ON interviews(type);
CREATE INDEX idx_interviews_created ON interviews(created_at);

-- Interview rounds table
CREATE TABLE IF NOT EXISTS interview_rounds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    interview_id UUID NOT NULL REFERENCES interviews(id) ON DELETE CASCADE,
    round_type VARCHAR(20) NOT NULL,
    round_order INTEGER NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    round_score DECIMAL(4,2),
    round_summary TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_rounds_interview ON interview_rounds(interview_id);

-- Interview questions table
CREATE TABLE IF NOT EXISTS interview_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    interview_id UUID NOT NULL REFERENCES interviews(id) ON DELETE CASCADE,
    round_id UUID REFERENCES interview_rounds(id),
    question_text TEXT NOT NULL,
    candidate_answer TEXT,
    expected_answer TEXT,
    ai_evaluation TEXT,
    score INTEGER,
    question_order INTEGER NOT NULL,
    type VARCHAR(20),
    difficulty VARCHAR(10),
    topic VARCHAR(200),
    category VARCHAR(200),
    is_answered BOOLEAN DEFAULT FALSE,
    is_skipped BOOLEAN DEFAULT FALSE,
    answer_duration_seconds BIGINT,
    code_submission TEXT,
    programming_language VARCHAR(20),
    code_execution_result TEXT,
    test_cases_passed BOOLEAN,
    test_cases_total INTEGER,
    test_cases_passed2 INTEGER,
    voice_transcript TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_questions_interview ON interview_questions(interview_id);
CREATE INDEX idx_questions_order ON interview_questions(interview_id, question_order);

-- Interview reports table
CREATE TABLE IF NOT EXISTS interview_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    interview_id UUID UNIQUE NOT NULL REFERENCES interviews(id),
    candidate_summary TEXT,
    resume_analysis_summary TEXT,
    interview_summary TEXT,
    strengths TEXT,
    areas_for_improvement TEXT,
    recommendation TEXT,
    technical_score DECIMAL(4,2),
    communication_score DECIMAL(4,2),
    confidence_score DECIMAL(4,2),
    problem_solving_score DECIMAL(4,2),
    overall_score DECIMAL(4,2),
    recommendation_type VARCHAR(40),
    pdf_report_path VARCHAR(1000),
    generated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Audit logs table
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    user_email VARCHAR(255),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100),
    entity_id VARCHAR(255),
    details TEXT,
    ip_address VARCHAR(50),
    user_agent VARCHAR(500),
    level VARCHAR(20) DEFAULT 'INFO',
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_action ON audit_logs(action);
CREATE INDEX idx_audit_created ON audit_logs(created_at);
