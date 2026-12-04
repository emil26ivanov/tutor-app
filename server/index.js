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
        const sql = "SELECT id, name FROM subjects"
        const { rows: subjects } = await db.query(sql)
        res.json(subjects)
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

//get all tutors
app.get('/api/subjects/:id/tutors', async (req, res) => {
    try {
        const subjectId = req.params.id
        const sql = `
                        SELECT u.id, u.first_name, u.last_name 
                        FROM tutor_subjects ts 
                        JOIN users u
                        ON u.id = ts.tutor_id
                        WHERE ts.subject_id = $1
                        ORDER BY u.last_name
                    `

        const { rows: tutors } = await db.query(sql, [subjectId])
        res.json(tutors)
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running on port ${port}`));