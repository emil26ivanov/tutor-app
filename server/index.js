//imports
import express from 'express'
import cors from 'cors'
import db from './db/pool.js'

const app = express()

//middlewares
app.use(express.json())
app.use(cors())

// -- public routes --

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
/*
            TODO
        - add student booking
        - add tutor availabilities
        - auth routes
*/
// add a student booking
app.post('/api/bookings', async (req, res) => {
    try {
        // TODO: once login works, take studentId from the token, not from req.body
        const { availabilityId, studentId, subjectId, message } = req.body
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
        const { rows: insertBooking } = await db.query(sql, [availabilityId, studentId, subjectId, message])
        res.status(201).json(insertBooking[0])
    } catch (e) {
        if (e.code === '23505') {
            return res.status(409).json({ error: 'This time slot is already booked' })
        }
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})


const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running on port ${port}`));