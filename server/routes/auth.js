//imports
import { Router } from 'express'
import jwt from 'jsonwebtoken'
import db from '../db/pool.js'
import { hashPassword, verifyPassword } from '../services/password.js'

const JWT_SECRET = process.env.JWT_SECRET
const JWT_DURATION = '1d'

//auth routes
const router = Router()

//register
router.post('/register', async (req, res) => {
    try {
        //get data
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
        //send
        res.status(201).json(insertUser[0])

    } catch (e) {
        //already there
        if (e.code === '23505') {
            return res.status(409).json({ error: 'This email is already used' })
        }
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

//login
router.post('/login', async (req, res) => {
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

export default router
