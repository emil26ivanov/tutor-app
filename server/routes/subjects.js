//imports
import { Router } from 'express'
import db from '../db/pool.js'
import { checkId } from '../middlewares/checkId.js'
import { requireAuth, requireRole } from '../middlewares/auth.js'
import { isEmpty, hasErrors } from '../services/validation.js'

//subjects routes
const router = Router()

//check ids
router.param('subjectId', checkId)

//checks name
function checkSubject(name) {
    const errors = {}
    if (isEmpty(name)) errors.name = 'Le nom est obligatoire.'
    else if (name.trim().length > 100) errors.name = 'Le nom doit faire 100 caractères ou moins.'
    return errors
}

//get subjects
router.get('/', async (req, res) => {
    try {
        //query
        const sql = "SELECT id, name FROM subjects;"
        const { rows: subjects } = await db.query(sql)
        //send
        res.json(subjects)
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Erreur du serveur.' })
    }
})

//get subject tutors
router.get('/:subjectId/tutors', async (req, res) => {
    try {
        const subjectId = req.params.subjectId
        //query
        const sql = `
                        SELECT u.id, u.first_name, u.last_name 
                        FROM tutor_subjects ts 
                        JOIN users u
                        ON u.id = ts.tutor_id
                        WHERE ts.subject_id = $1
                        ORDER BY u.last_name;
                    `

        const { rows: tutors } = await db.query(sql, [subjectId])
        //send
        res.json(tutors)
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Erreur du serveur.' })
    }
})

//admin routes
//add subject
router.post('/', requireAuth, requireRole('admin'), async (req, res) => {
    try {
        //get data
        const { name } = req.body ?? {}
        //check inputs
        const errors = checkSubject(name)
        if (hasErrors(errors)) return res.status(422).json({ errors })

        //query
        const sql = `
                        INSERT INTO subjects (name)
                        VALUES ($1)
                        RETURNING id, name;
                    `
        const { rows: subject } = await db.query(sql, [name.trim()])

        //send
        res.status(201).json(subject[0])
    } catch (e) {
        //already there
        if (e.code === '23505') {
            return res.status(409).json({ error: 'Cette matière existe déjà.' })
        }
        console.error(e)
        res.status(500).json({ error: 'Erreur du serveur.' })
    }
})

//edit subject
router.put('/:subjectId', requireAuth, requireRole('admin'), async (req, res) => {
    try {
        //get data
        const subjectId = req.params.subjectId
        const { name } = req.body ?? {}
        //check inputs
        const errors = checkSubject(name)
        if (hasErrors(errors)) return res.status(422).json({ errors })

        //query
        const sql = `
                        UPDATE subjects
                        SET name = $1
                        WHERE id = $2
                        RETURNING id, name;
                    `
        const { rows: subject } = await db.query(sql, [name.trim(), subjectId])
        if (subject.length === 0) return res.status(404).json({ error: 'Matière introuvable.' })

        //send
        res.json(subject[0])
    } catch (e) {
        //already there
        if (e.code === '23505') {
            return res.status(409).json({ error: 'Cette matière existe déjà.' })
        }
        console.error(e)
        res.status(500).json({ error: 'Erreur du serveur.' })
    }
})

//delete subject
router.delete('/:subjectId', requireAuth, requireRole('admin'), async (req, res) => {
    try {
        const subjectId = req.params.subjectId
        //query
        const sql = `
                        DELETE FROM subjects
                        WHERE id = $1
                        RETURNING id;
                    `
        const { rows: subject } = await db.query(sql, [subjectId])
        if (subject.length === 0) return res.status(404).json({ error: 'Matière introuvable.' })

        //send
        res.status(204).end()
    } catch (e) {
        //has booking
        if (e.code === '23503') {
            return res.status(409).json({ error: 'des réservations utilisent encore cette matière. Annule-les d’abord.' })
        }
        console.error(e)
        res.status(500).json({ error: 'Erreur du serveur.' })
    }
})

export default router
