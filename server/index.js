//imports
import express from 'express'
import cors from 'cors'
import db from './db/pool.js'
import { hashPassword, verifyPassword } from './services/password.js'
import { requireAuth } from './middlewares/auth.js'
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

// add a student booking
app.post('/api/bookings', requireAuth, async (req, res) => {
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