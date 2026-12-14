//imports
import { Router } from 'express'
import db from '../db/pool.js'
import { checkId } from '../middlewares/checkId.js'
import { requireAuth, requireRole } from '../middlewares/auth.js'
import { isId, hasErrors } from '../services/validation.js'

//me routes
const router = Router()

//check ids
router.param('availabilityId', checkId)
router.param('subjectId', checkId)

//get my slots
router.get('/availabilities', requireAuth, requireRole('tutor'), async (req, res) => {
    try {
        //query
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
        //send
        res.json(availabilities)
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

//add slot
router.post('/availabilities', requireAuth, requireRole('tutor'), async (req, res) => {
    try {
        //get data
        const { startAt, endAt } = req.body ?? {}

        //make dates
        const start = new Date(startAt)
        const end = new Date(endAt)

        //check dates
        const errors = {}
        if (!startAt) errors.startAt = 'Start is required'
        else if (isNaN(start)) errors.startAt = 'Start is not a valid date'
        else if (start <= new Date()) errors.startAt = 'Start must be in the future'

        if (!endAt) errors.endAt = 'End is required'
        else if (isNaN(end)) errors.endAt = 'End is not a valid date'
        else if (end <= start) errors.endAt = 'End must be after the start'

        if (hasErrors(errors)) return res.status(422).json({ errors })

        //check overlap
        const checkOverlap = `
                                SELECT id
                                FROM availabilities
                                WHERE tutor_id = $1
                                AND start_at < $3
                                AND end_at > $2;
                            `
        const { rows: overlaps } = await db.query(checkOverlap, [req.user.id, start, end])
        if (overlaps.length > 0) return res.status(409).json({ error: 'you already have a slot at this time' })

        //query
        const sql = `
                        INSERT INTO availabilities (tutor_id, start_at, end_at)
                        VALUES ($1, $2, $3)
                        RETURNING id, start_at, end_at;
                    `
        const { rows } = await db.query(sql, [req.user.id, start, end])
        //send
        res.status(201).json(rows[0])
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

//delete slot
router.delete('/availabilities/:availabilityId', requireAuth, requireRole('tutor'), async (req, res) => {
    try {
        const availabilityId = req.params.availabilityId
        //query
        const sql = `
                        DELETE FROM availabilities
                        WHERE id = $1
                        AND tutor_id = $2
                        RETURNING id;
                    `
        const { rows } = await db.query(sql, [availabilityId, req.user.id])
        if (rows.length === 0) return res.status(404).json({ error: 'Time slot not found' })

        //send
        res.status(204).end()
    } catch (e) {
        //has booking
        if (e.code === '23503') {
            return res.status(409).json({ error: 'This time slot has a booking, you cannot delete it' })
        }
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

//get my bookings
router.get('/bookings', requireAuth, async (req, res) => {
    try {
        //student version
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
        //tutor version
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
        //send
        res.json(bookings)
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

//add my subject
router.post('/subjects', requireAuth, requireRole('tutor'), async (req, res) => {
    try {
        //get data
        const { subjectId } = req.body ?? {}
        //check inputs
        const errors = {}
        if (!isId(subjectId)) errors.subjectId = 'Subject is required'
        if (hasErrors(errors)) return res.status(422).json({ errors })

        //query
        const sql = `
                        INSERT INTO tutor_subjects (tutor_id, subject_id)
                        VALUES ($1, $2)
                        RETURNING subject_id;
                    `
        const { rows } = await db.query(sql, [req.user.id, subjectId])
        //send
        res.status(201).json(rows[0])
    } catch (e) {
        //already there
        if (e.code === '23505') {
            return res.status(409).json({ error: 'You already teach this subject' })
        }
        //doesnt exist
        if (e.code === '23503') {
            return res.status(404).json({ error: 'Subject not found' })
        }
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

//remove my subject
router.delete('/subjects/:subjectId', requireAuth, requireRole('tutor'), async (req, res) => {
    try {
        const subjectId = req.params.subjectId
        //query
        const sql = `
                        DELETE FROM tutor_subjects
                        WHERE tutor_id = $1
                        AND subject_id = $2
                        RETURNING subject_id;
                    `
        const { rows } = await db.query(sql, [req.user.id, subjectId])
        if (rows.length === 0) return res.status(404).json({ error: 'You do not teach this subject' })

        //send
        res.status(204).end()
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

export default router
