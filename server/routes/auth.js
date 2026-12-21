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
        if (isEmpty(firstName)) errors.firstName = 'Le prénom est obligatoire.'
        else if (firstName.length > 50) errors.firstName = 'Le prénom doit faire 50 caractères ou moins.'

        if (isEmpty(lastName)) errors.lastName = 'Le nom est obligatoire.'
        else if (lastName.length > 50) errors.lastName = 'Le nom doit faire 50 caractères ou moins.'

        if (isEmpty(email)) errors.email = 'Le courriel est obligatoire.'
        else if (!email.includes('@')) errors.email = "Le courriel n'est pas valide."
        else if (email.length > 254) errors.email = 'Le courriel est trop long.'

        if (isEmpty(password)) errors.password = 'Le mot de passe est obligatoire.'
        else if (password.length < 8) errors.password = 'Le mot de passe doit avoir au moins 8 caractères.'

        const roles = ['student', 'tutor']
        if (!roles.includes(role)) errors.role = 'Choisis élève ou tuteur.'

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
            return res.status(409).json({ error: 'Ce courriel est déjà utilisé. Connecte-toi ou utilise une autre adresse.' })
        }
        console.error(e)
        res.status(500).json({ error: 'Erreur du serveur.' })
    }
})

//login
router.post('/login', async (req, res) => {
    try {
        //get inputs
        const { email, password } = req.body ?? {}
        //check inputs
        const errors = {}
        if (isEmpty(email)) errors.email = 'Le courriel est obligatoire.'
        if (isEmpty(password)) errors.password = 'Le mot de passe est obligatoire.'
        if (hasErrors(errors)) return res.status(422).json({ errors })

        //find user
        const sql = `
                        SELECT id, email, password_hash, role, first_name, last_name
                        FROM users
                        WHERE email = $1;
                    `
        const { rows } = await db.query(sql, [email.toLowerCase()])
        const user = rows[0]
        //check if good
        if (!user) return res.status(401).json({ error: 'Courriel ou mot de passe incorrect.' })
        const correct = await verifyPassword(password, user.password_hash)
        if (!correct) return res.status(401).json({ error: 'Courriel ou mot de passe incorrect.' })
        //JWT token
        const token = jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: JWT_DURATION })
        //return
        res.json({ token, role: user.role, firstName: user.first_name, lastName: user.last_name })
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Erreur du serveur.' })
    }
})

export default router
