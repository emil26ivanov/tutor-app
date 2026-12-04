-- Starting data. Run schema.sql first, then run this file once.
-- Every demo account uses the password: Tutorat123!
-- The long text below is its bcrypt hash.

BEGIN;

-- 1. Subjects
INSERT INTO subjects (name) VALUES
    ('Mathématiques'),
    ('Physique'),
    ('Français');

-- 2. Users
INSERT INTO users (first_name, last_name, email, password_hash, role) VALUES
    ('Alice', 'Admin', 'admin@example.com', '$2b$10$5PzBkpQJd.E8KAJK2YUXRuZE2Fc8BugUNak4xPglMr2I6lGll2ycq', 'admin'),
    ('John', 'Pork', 'john.pork@example.com', '$2b$10$5PzBkpQJd.E8KAJK2YUXRuZE2Fc8BugUNak4xPglMr2I6lGll2ycq', 'tutor'),
    ('Marie', 'Tremblay', 'marie.tremblay@example.com', '$2b$10$5PzBkpQJd.E8KAJK2YUXRuZE2Fc8BugUNak4xPglMr2I6lGll2ycq', 'tutor'),
    ('Lucas', 'Gagnon', 'lucas.gagnon@example.com', '$2b$10$5PzBkpQJd.E8KAJK2YUXRuZE2Fc8BugUNak4xPglMr2I6lGll2ycq', 'student'),
    ('Sarah', 'Roy', 'sarah.roy@example.com', '$2b$10$5PzBkpQJd.E8KAJK2YUXRuZE2Fc8BugUNak4xPglMr2I6lGll2ycq', 'student');

-- 3. Which tutor teaches which subject
INSERT INTO tutor_subjects (tutor_id, subject_id) VALUES
    ((SELECT id FROM users WHERE email = 'john.pork@example.com'), (SELECT id FROM subjects WHERE name = 'Mathématiques')),
    ((SELECT id FROM users WHERE email = 'john.pork@example.com'), (SELECT id FROM subjects WHERE name = 'Physique')),
    ((SELECT id FROM users WHERE email = 'marie.tremblay@example.com'), (SELECT id FROM subjects WHERE name = 'Français'));

-- 4. Time slots, in Montreal time
INSERT INTO availabilities (tutor_id, start_at, end_at) VALUES
    ((SELECT id FROM users WHERE email = 'john.pork@example.com'), '2026-12-15 14:00 America/Toronto', '2026-12-15 15:00 America/Toronto'),
    ((SELECT id FROM users WHERE email = 'john.pork@example.com'), '2026-12-16 10:00 America/Toronto', '2026-12-16 11:00 America/Toronto'),
    ((SELECT id FROM users WHERE email = 'marie.tremblay@example.com'), '2026-12-15 16:00 America/Toronto', '2026-12-15 17:00 America/Toronto'),
    ((SELECT id FROM users WHERE email = 'marie.tremblay@example.com'), '2026-12-17 13:00 America/Toronto', '2026-12-17 14:00 America/Toronto');

-- 5. Bookings
INSERT INTO bookings (availability_id, student_id, subject_id, status, message) VALUES
    (
        (SELECT id FROM availabilities
         WHERE tutor_id = (SELECT id FROM users WHERE email = 'john.pork@example.com')
           AND start_at = '2026-12-15 14:00 America/Toronto'),
        (SELECT id FROM users WHERE email = 'lucas.gagnon@example.com'),
        (SELECT id FROM subjects WHERE name = 'Mathématiques'),
        'pending',
        'J''ai besoin d''aide avec les dérivées.'
    ),
    (
        (SELECT id FROM availabilities
         WHERE tutor_id = (SELECT id FROM users WHERE email = 'marie.tremblay@example.com')
           AND start_at = '2026-12-15 16:00 America/Toronto'),
        (SELECT id FROM users WHERE email = 'sarah.roy@example.com'),
        (SELECT id FROM subjects WHERE name = 'Français'),
        'accepted',
        'J''aimerais réviser ma dissertation.'
    );

COMMIT;
