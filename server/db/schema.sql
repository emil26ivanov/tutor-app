CREATE TABLE IF NOT EXISTS users (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash VARCHAR(60) NOT NULL,
    role VARCHAR(20) NOT NULL,
    CHECK (role IN ('student', 'tutor', 'admin'))
);

CREATE TABLE IF NOT EXISTS subjects (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS tutor_subjects (
    tutor_id INT REFERENCES users(id) ON DELETE CASCADE,
    subject_id INT REFERENCES subjects(id) ON DELETE CASCADE,
    PRIMARY KEY (tutor_id, subject_id)
);

CREATE TABLE IF NOT EXISTS availabilities (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tutor_id INT NOT NULL REFERENCES users(id),
    start_at TIMESTAMPTZ NOT NULL,
    end_at TIMESTAMPTZ NOT NULL,
    CHECK (end_at > start_at)
);

CREATE TABLE IF NOT EXISTS bookings (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    availability_id INT NOT NULL REFERENCES availabilities(id),
    student_id INT NOT NULL REFERENCES users(id),
    subject_id INT NOT NULL REFERENCES subjects(id),
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    message TEXT,
    CHECK (status IN ('pending', 'accepted', 'declined', 'cancelled'))
);

CREATE UNIQUE INDEX IF NOT EXISTS one_active_booking
ON bookings (availability_id)
WHERE status IN ('pending', 'accepted');