-- =============================================
-- Seed Data - Admin User & Sample Data
-- =============================================

-- Insert admin user (password: Admin@123)
INSERT INTO users (id, email, password, first_name, last_name, role, enabled, email_verified, created_at, updated_at)
VALUES (
    gen_random_uuid(),
    'admin@interview.ai',
    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- Admin@123
    'Platform',
    'Admin',
    'ADMIN',
    TRUE,
    TRUE,
    NOW(),
    NOW()
) ON CONFLICT (email) DO NOTHING;

-- Insert demo HR user (password: Hr@123456)
INSERT INTO users (id, email, password, first_name, last_name, role, enabled, email_verified, created_at, updated_at)
VALUES (
    gen_random_uuid(),
    'hr@interview.ai',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LjZAVyslHCy', -- Hr@123456
    'Sarah',
    'Johnson',
    'HR',
    TRUE,
    TRUE,
    NOW(),
    NOW()
) ON CONFLICT (email) DO NOTHING;

-- Insert demo candidate (password: Demo@123)
INSERT INTO users (id, email, password, first_name, last_name, role, enabled, email_verified, created_at, updated_at)
VALUES (
    gen_random_uuid(),
    'candidate@interview.ai',
    '$2a$10$TwY4lQlexR9W6vHVo.YWR.1CjEFJzIRFgBY5m5QHKUIC3BQF.5h.W', -- Demo@123
    'John',
    'Doe',
    'CANDIDATE',
    TRUE,
    TRUE,
    NOW(),
    NOW()
) ON CONFLICT (email) DO NOTHING;
