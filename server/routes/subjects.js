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
    if (isEmpty(name)) errors.name = 'Name is required'
    else if (name.trim().length > 100) errors.name = 'Name must be 100 characters or less'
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
        res.status(500).json({ error: 'Server error' })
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
        res.status(500).json({ error: 'Server error' })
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
            return res.status(409).json({ error: 'This subject already exists' })
        }
        console.error(e)
        res.status(500).json({ error: 'Server error' })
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
        if (subject.length === 0) return res.status(404).json({ error: 'Subject not found' })

        //send
        res.json(subject[0])
    } catch (e) {
        //already there
        if (e.code === '23505') {
            return res.status(409).json({ error: 'This subject already exists' })
        }
        console.error(e)
        res.status(500).json({ error: 'Server error' })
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
        if (subject.length === 0) return res.status(404).json({ error: 'Subject not found' })

        //send
        res.status(204).end()
    } catch (e) {
        //has booking
        if (e.code === '23503') {
            return res.status(409).json({ error: 'This subject has bookings, you cannot delete it' })
        }
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

export default router
