//imports
import { Router } from 'express'
import jwt from 'jsonwebtoken'
import db from '../db/pool.js'
import { hashPassword, verifyPassword } from '../services/password.js'
import { isEmpty, hasErrors } from '../services/validation.js'

const JWT_SECRET = process.env.JWT_SECRET
const JWT_DURATION = '1d'

//auth routes
const router = Router()

//register
router.post('/register', async (req, res) => {
    try {
        //get data
        const { firstName, lastName, email, password, role } = req.body ?? {}
        //check inputs
        const errors = {}
        if (isEmpty(firstName)) errors.firstName = 'First name is required'
        else if (firstName.length > 50) errors.firstName = 'First name must be 50 characters or less'

        if (isEmpty(lastName)) errors.lastName = 'Last name is required'
        else if (lastName.length > 50) errors.lastName = 'Last name must be 50 characters or less'

        if (isEmpty(email)) errors.email = 'Email is required'
        else if (!email.includes('@')) errors.email = 'Email is invalid'
        else if (email.length > 254) errors.email = 'Email is too long'

        if (isEmpty(password)) errors.password = 'Password is required'
        else if (password.length < 8) errors.password = 'Password must be at least 8 characters'

        const roles = ['student', 'tutor']
        if (!roles.includes(role)) errors.role = 'Role must be student or tutor'

        if (hasErrors(errors)) return res.status(422).json({ errors })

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
        const { email, password } = req.body ?? {}
        //check inputs
        const errors = {}
        if (isEmpty(email)) errors.email = 'Email is required'
        if (isEmpty(password)) errors.password = 'Password is required'
        if (hasErrors(errors)) return res.status(422).json({ errors })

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
        res.json({ token, role: user.role })
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

export default router
