//imports
import express from 'express'
import cors from 'cors'
import db from './db/pool.js'
import { hashPassword, verifyPassword } from './services/password.js'
import { requireAuth, requireRole } from './middlewares/auth.js'
import jwt from 'jsonwebtoken'

const app = express()

const JWT_SECRET = process.env.JWT_SECRET
const PORT = process.env.PORT
const JWT_DURATION = '1d'

//middlewares
app.use(express.json())
app.use(cors())

// default
app.get('/', (req, res) => {
    try {
        res.send("hello world !")
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

// get subjects
app.get('/api/subjects', async (req, res) => {
    try {
        const sql = "SELECT id, name FROM subjects;"
        const { rows: subjects } = await db.query(sql)
        res.json(subjects)
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

//get all tutors
app.get('/api/subjects/:subjectId/tutors', async (req, res) => {
    try {
        const subjectId = req.params.subjectId
        const sql = `
                        SELECT u.id, u.first_name, u.last_name 
                        FROM tutor_subjects ts 
                        JOIN users u
                        ON u.id = ts.tutor_id
                        WHERE ts.subject_id = $1
                        ORDER BY u.last_name;
                    `

        const { rows: tutors } = await db.query(sql, [subjectId])
        res.json(tutors)
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

//get one tutor
app.get('/api/tutors/:tutorId', async (req, res) => {
    try {
        const tutorId = req.params.tutorId
        const sql = `
                        SELECT id, first_name, last_name, role
                        FROM users
                        WHERE id = $1
                        AND role = 'tutor';
                    `
        const { rows } = await db.query(sql, [tutorId])
        const tutor = rows[0]

        if (!tutor) {
            return res.status(404).json({ error: 'Tutor not found' })
        }

        res.json(tutor);
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

// get availabilites of a tutor
app.get('/api/tutors/:tutorId/availabilities', async (req, res) => {
    try {
        const tutorId = req.params.tutorId
        const sql = `
                        SELECT a.id, a.start_at, a.end_at
                        FROM availabilities a
                        WHERE a.tutor_id = $1
                        AND a.start_at > now()
                        AND NOT EXISTS (
                            SELECT 1 FROM bookings b
                            WHERE b.availability_id = a.id
                            AND b.status IN ('pending', 'accepted')
                        )
                        ORDER BY a.start_at;
                    `
        const { rows: availabilities } = await db.query(sql, [tutorId])
        res.json(availabilities)
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

// get subjects of a tutor
app.get('/api/tutors/:tutorId/subjects', async (req, res) => {
    try {
        const tutorId = req.params.tutorId
        const sql = `
                        SELECT s.id, s.name
                        FROM tutor_subjects ts
                        JOIN subjects s
                        ON s.id = ts.subject_id
                        WHERE ts.tutor_id = $1
                        ORDER BY s.name;
                    `
        const { rows: subjects } = await db.query(sql, [tutorId])
        res.json(subjects)
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

// add a student booking
app.post('/api/bookings', requireAuth, requireRole('student'), async (req, res) => {
    try {
        const { availabilityId, subjectId, message } = req.body
        const checkAvailable = `
                                    SELECT a.start_at > now() AS is_future,
                                    EXISTS (
                                    SELECT 1 FROM tutor_subjects ts
                                    WHERE ts.tutor_id = a.tutor_id
                                    AND ts.subject_id = $2)
                                    AS teaches_subject
                                    FROM availabilities a
                                    WHERE a.id = $1;
                                `
        const { rows: available } = await db.query(checkAvailable, [availabilityId, subjectId])
        const slot = available[0]

        if (!slot) {
            return res.status(404).json({ error: 'Time slot not found' })
        }
        if (!slot.is_future) {
            return res.status(400).json({ error: 'This time slot has already passed' })
        }
        if (!slot.teaches_subject) {
            return res.status(400).json({ error: 'This tutor does not teach this subject' })
        }

        const sql = `
                        INSERT INTO bookings (availability_id, student_id, subject_id, message)
                        VALUES ($1, $2, $3, $4)
                        RETURNING id, availability_id, subject_id, status, message;
                    `
        const { rows: insertBooking } = await db.query(sql, [availabilityId, req.user.id, subjectId, message])
        res.status(201).json(insertBooking[0])
    } catch (e) {
        if (e.code === '23505') {
            return res.status(409).json({ error: 'This time slot is already booked' })
        }
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

// get my availabilities (tutor)
app.get('/api/me/availabilities', requireAuth, requireRole('tutor'), async (req, res) => {
    try {
        const sql = `
                        SELECT a.id, a.start_at, a.end_at, b.status
                        FROM availabilities a
                        LEFT JOIN bookings b
                        ON b.availability_id = a.id
                        AND b.status IN ('pending', 'accepted')
                        WHERE a.tutor_id = $1
                        ORDER BY a.start_at;
                    `
        const { rows: availabilities } = await db.query(sql, [req.user.id])
        res.json(availabilities)
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

// add an availability (tutor)
app.post('/api/me/availabilities', requireAuth, requireRole('tutor'), async (req, res) => {
    try {
        const { startAt, endAt } = req.body
        if (!startAt || !endAt) return res.status(400).json({ error: 'start and end are required' })

        // text -> real dates, so we can compare them
        const start = new Date(startAt)
        const end = new Date(endAt)

        //check dates
        if (isNaN(start) || isNaN(end)) return res.status(400).json({ error: 'invalid date' })
        if (start <= new Date()) return res.status(400).json({ error: 'the start must be in the future' })
        if (end <= start) return res.status(400).json({ error: 'the end must be after the start' })

        //check if it overlaps another slot of this tutor
        const checkOverlap = `
                                SELECT id
                                FROM availabilities
                                WHERE tutor_id = $1
                                AND start_at < $3
                                AND end_at > $2;
                            `
        const { rows: overlaps } = await db.query(checkOverlap, [req.user.id, start, end])
        if (overlaps.length > 0) return res.status(409).json({ error: 'you already have a slot at this time' })

        const sql = `
                        INSERT INTO availabilities (tutor_id, start_at, end_at)
                        VALUES ($1, $2, $3)
                        RETURNING id, start_at, end_at;
                    `
        const { rows } = await db.query(sql, [req.user.id, start, end])
        res.status(201).json(rows[0])
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

// delete an availability (tutor)
app.delete('/api/me/availabilities/:availabilityId', requireAuth, requireRole('tutor'), async (req, res) => {
    try {
        const availabilityId = req.params.availabilityId
        const sql = `
                        DELETE FROM availabilities
                        WHERE id = $1
                        AND tutor_id = $2
                        RETURNING id;
                    `
        const { rows } = await db.query(sql, [availabilityId, req.user.id])
        if (rows.length === 0) return res.status(404).json({ error: 'Time slot not found' })

        res.status(204).end()
    } catch (e) {
        // a booking still points to this slot
        if (e.code === '23503') {
            return res.status(409).json({ error: 'This time slot has a booking, you cannot delete it' })
        }
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

// get my bookings (student or tutor)
app.get('/api/me/bookings', requireAuth, async (req, res) => {
    try {
        // a student sees the tutor's name
        const studentSql = `
                        SELECT b.id, b.status, b.message,
                               a.start_at, a.end_at,
                               s.name AS subject,
                               u.first_name, u.last_name
                        FROM bookings b
                        JOIN availabilities a ON a.id = b.availability_id
                        JOIN subjects s ON s.id = b.subject_id
                        JOIN users u ON u.id = a.tutor_id
                        WHERE b.student_id = $1
                        ORDER BY a.start_at;
                    `
        // a tutor sees the student's name
        const tutorSql = `
                        SELECT b.id, b.status, b.message,
                               a.start_at, a.end_at,
                               s.name AS subject,
                               u.first_name, u.last_name
                        FROM bookings b
                        JOIN availabilities a ON a.id = b.availability_id
                        JOIN subjects s ON s.id = b.subject_id
                        JOIN users u ON u.id = b.student_id
                        WHERE a.tutor_id = $1
                        ORDER BY a.start_at;
                    `
        const sql = req.user.role === 'tutor' ? tutorSql : studentSql
        const { rows: bookings } = await db.query(sql, [req.user.id])
        res.json(bookings)
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

// cancel a booking (student)
app.patch('/api/bookings/:bookingId/cancel', requireAuth, requireRole('student'), async (req, res) => {
    try {
        const bookingId = req.params.bookingId
        const sql = `
                        UPDATE bookings
                        SET status = 'cancelled'
                        WHERE id = $1
                        AND student_id = $2
                        AND status IN ('pending', 'accepted')
                        RETURNING id, status;
                    `
        const { rows } = await db.query(sql, [bookingId, req.user.id])
        if (rows.length === 0) return res.status(404).json({ error: 'Active booking not found' })

        res.json(rows[0])
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

// accept a booking (tutor)
app.patch('/api/bookings/:bookingId/accept', requireAuth, requireRole('tutor'), async (req, res) => {
    try {
        const bookingId = req.params.bookingId
        const sql = `
                        UPDATE bookings b
                        SET status = 'accepted'
                        FROM availabilities a
                        WHERE a.id = b.availability_id
                        AND b.id = $1
                        AND a.tutor_id = $2
                        AND b.status = 'pending'
                        RETURNING b.id, b.status;
                    `
        const { rows } = await db.query(sql, [bookingId, req.user.id])
        if (rows.length === 0) return res.status(404).json({ error: 'Pending booking not found' })

        res.json(rows[0])
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

// decline a booking (tutor)
app.patch('/api/bookings/:bookingId/decline', requireAuth, requireRole('tutor'), async (req, res) => {
    try {
        const bookingId = req.params.bookingId
        const sql = `
                        UPDATE bookings b
                        SET status = 'declined'
                        FROM availabilities a
                        WHERE a.id = b.availability_id
                        AND b.id = $1
                        AND a.tutor_id = $2
                        AND b.status = 'pending'
                        RETURNING b.id, b.status;
                    `
        const { rows } = await db.query(sql, [bookingId, req.user.id])
        if (rows.length === 0) return res.status(404).json({ error: 'Pending booking not found' })

        res.json(rows[0])
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})



// add a subject I teach (tutor)
app.post('/api/me/subjects', requireAuth, requireRole('tutor'), async (req, res) => {
    try {
        const { subjectId } = req.body
        if (!subjectId) return res.status(400).json({ error: 'subjectId is required' })

        const sql = `
                        INSERT INTO tutor_subjects (tutor_id, subject_id)
                        VALUES ($1, $2)
                        RETURNING subject_id;
                    `
        const { rows } = await db.query(sql, [req.user.id, subjectId])
        res.status(201).json(rows[0])
    } catch (e) {
        // the pair (tutor, subject) already exists
        if (e.code === '23505') {
            return res.status(409).json({ error: 'You already teach this subject' })
        }
        // the subject id is not in the subjects table
        if (e.code === '23503') {
            return res.status(404).json({ error: 'Subject not found' })
        }
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

// remove a subject I teach (tutor)
app.delete('/api/me/subjects/:subjectId', requireAuth, requireRole('tutor'), async (req, res) => {
    try {
        const subjectId = req.params.subjectId
        const sql = `
                        DELETE FROM tutor_subjects
                        WHERE tutor_id = $1
                        AND subject_id = $2
                        RETURNING subject_id;
                    `
        const { rows } = await db.query(sql, [req.user.id, subjectId])
        if (rows.length === 0) return res.status(404).json({ error: 'You do not teach this subject' })

        res.status(204).end()
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

//admin routes
//add subject
app.post('/api/subjects', requireAuth, requireRole('admin'), async (req, res) => {
    try {
        const { name } = req.body
        if (typeof name !== 'string' || name.trim() === '') return res.status(400).json({ error: 'name is required' })
        if (name.trim().length > 100) return res.status(400).json({ error: 'name is too long' })

        const sql = `
                        INSERT INTO subjects (name)
                        VALUES ($1)
                        RETURNING id, name;
                    `
        const { rows: subject } = await db.query(sql, [name.trim()])

        res.status(201).json(subject[0])
    } catch (e) {
        if (e.code === '23505') {
            return res.status(409).json({ error: 'This subject already exists' })
        }
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

//delete subject
app.delete('/api/subjects/:subjectId', requireAuth, requireRole('admin'), async (req, res) => {
    try {
        const subjectId = req.params.subjectId
        const sql = `
                        DELETE FROM subjects
                        WHERE id = $1
                        RETURNING id;
                    `
        const { rows: subject } = await db.query(sql, [subjectId])
        if (subject.length === 0) return res.status(404).json({ error: 'Subject not found' })

        res.status(204).end()
    } catch (e) {
        // a booking still uses this subject
        if (e.code === '23503') {
            return res.status(409).json({ error: 'This subject has bookings, you cannot delete it' })
        }
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})


//login stuff

app.post('/api/auth/register', async (req, res) => {
    try {
        const { firstName, lastName, email, password, role } = req.body
        //check inputs
        if (!firstName || !lastName || !email || !password || !role) return res.status(400).json({ error: "something is missing in the registration" })
        if (password.length < 8) return res.status(400).json({ error: "password isnt allowed" })
        const roles = ['student', 'tutor']
        if (!roles.includes(role)) return res.status(400).json({ error: "role is incorrect" })
        if (!email.includes('@')) return res.status(400).json({ error: "email is incorrect" })

        //hash pw
        const hashedPassword = await hashPassword(password)

        //save hasedPw to db , adds security ig
        const sql = `
                        INSERT INTO users (first_name, last_name, email, password_hash, role)
                        VALUES ($1, $2, $3, $4, $5)
                        RETURNING id, first_name, last_name, email, role;
                    `
        const { rows: insertUser } = await db.query(sql, [firstName, lastName, email.toLowerCase(), hashedPassword, role])
        res.status(201).json(insertUser[0])

    } catch (e) {
        if (e.code === '23505') {
            return res.status(409).json({ error: 'This email is already used' })
        }
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

app.post('/api/auth/login', async (req, res) => {
    try {
        //get inputs
        const { email, password } = req.body
        if (!email || !password) return res.status(400).json({ error: "email and password are required" })

        //find user
        const sql = `
                        SELECT id, email, password_hash, role
                        FROM users
                        WHERE email = $1;
                    `
        const { rows } = await db.query(sql, [email.toLowerCase()])
        const user = rows[0]
        //check if good
        if (!user) return res.status(401).json({ error: "Invalid email or password" })
        const correct = await verifyPassword(password, user.password_hash)
        if (!correct) return res.status(401).json({ error: "Invalid email or password" })
        //JWT token
        const token = jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: JWT_DURATION })
        //return
        res.json({ token })
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})




const port = PORT || 3000;
app.listen(port, () => console.log(`Server running on port ${port}`));