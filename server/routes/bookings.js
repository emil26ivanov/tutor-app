//imports
import { Router } from 'express'
import db from '../db/pool.js'
import { checkId } from '../middlewares/checkId.js'
import { requireAuth, requireRole } from '../middlewares/auth.js'
import { isId, hasErrors } from '../services/validation.js'

//bookings routes
const router = Router()

//check ids
router.param('bookingId', checkId)

//add booking
router.post('/', requireAuth, requireRole('student'), async (req, res) => {
    try {
        //get data
        const { availabilityId, subjectId, message } = req.body ?? {}
        //check inputs
        const errors = {}
        if (!isId(availabilityId)) errors.availabilityId = 'Time slot is required'
        if (!isId(subjectId)) errors.subjectId = 'Subject is required'
        if (message && typeof message !== 'string') errors.message = 'Message must be text'
        if (hasErrors(errors)) return res.status(422).json({ errors })

        //query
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

        //check slot
        if (!slot) {
            return res.status(404).json({ error: 'Time slot not found' })
        }
        if (!slot.is_future) errors.availabilityId = 'This time slot has already passed'
        if (!slot.teaches_subject) errors.subjectId = 'This tutor does not teach this subject'
        if (hasErrors(errors)) return res.status(422).json({ errors })

        //query
        const sql = `
                        INSERT INTO bookings (availability_id, student_id, subject_id, message)
                        VALUES ($1, $2, $3, $4)
                        RETURNING id, availability_id, subject_id, status, message;
                    `
        const { rows: insertBooking } = await db.query(sql, [availabilityId, req.user.id, subjectId, message])
        //send
        res.status(201).json(insertBooking[0])
    } catch (e) {
        //already there
        if (e.code === '23505') {
            return res.status(409).json({ error: 'This time slot is already booked' })
        }
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

//cancel booking
router.patch('/:bookingId/cancel', requireAuth, requireRole('student'), async (req, res) => {
    try {
        const bookingId = req.params.bookingId
        //query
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

        //send
        res.json(rows[0])
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

//accept booking
router.patch('/:bookingId/accept', requireAuth, requireRole('tutor'), async (req, res) => {
    try {
        const bookingId = req.params.bookingId
        //query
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

        //send
        res.json(rows[0])
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

//decline booking
router.patch('/:bookingId/decline', requireAuth, requireRole('tutor'), async (req, res) => {
    try {
        const bookingId = req.params.bookingId
        //query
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

        //send
        res.json(rows[0])
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

export default router
