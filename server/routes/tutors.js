//imports
import { Router } from 'express'
import db from '../db/pool.js'
import { checkId } from '../middlewares/checkId.js'

//tutors routes
const router = Router()

//check ids
router.param('tutorId', checkId)

//get one tutor
router.get('/:tutorId', async (req, res) => {
    try {
        const tutorId = req.params.tutorId
        //query
        const sql = `
                        SELECT id, first_name, last_name, role
                        FROM users
                        WHERE id = $1
                        AND role = 'tutor';
                    `
        const { rows } = await db.query(sql, [tutorId])
        const tutor = rows[0]

        if (!tutor) {
            return res.status(404).json({ error: 'Tuteur introuvable.' })
        }

        //send
        res.json(tutor);
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Erreur du serveur.' })
    }
})

//get tutor slots
router.get('/:tutorId/availabilities', async (req, res) => {
    try {
        const tutorId = req.params.tutorId
        //query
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
        //send
        res.json(availabilities)
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Erreur du serveur.' })
    }
})

//get tutor subjects
router.get('/:tutorId/subjects', async (req, res) => {
    try {
        const tutorId = req.params.tutorId
        //query
        const sql = `
                        SELECT s.id, s.name
                        FROM tutor_subjects ts
                        JOIN subjects s
                        ON s.id = ts.subject_id
                        WHERE ts.tutor_id = $1
                        ORDER BY s.name;
                    `
        const { rows: subjects } = await db.query(sql, [tutorId])
        //send
        res.json(subjects)
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Erreur du serveur.' })
    }
})

export default router
