//imports
import express from 'express'
import cors from 'cors'
import authRouter from './routes/auth.js'
import subjectsRouter from './routes/subjects.js'
import tutorsRouter from './routes/tutors.js'
import bookingsRouter from './routes/bookings.js'
import meRouter from './routes/me.js'

const app = express()

const PORT = process.env.PORT

//middlewares
app.use(express.json())
app.use(cors())

//routers
app.use('/api/auth', authRouter)
app.use('/api/subjects', subjectsRouter)
app.use('/api/tutors', tutorsRouter)
app.use('/api/bookings', bookingsRouter)
app.use('/api/me', meRouter)

//default
app.get('/', (req, res) => {
    try {
        res.send("hello world !")
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: 'Server error' })
    }
})

const port = PORT || 3000;
app.listen(port, () => console.log(`Server running on port ${port}`));