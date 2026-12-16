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


/*
 *
 * for me: Separate the routes using express router
 *  - good for separating routes bc it gets messy when all the routes are in 1 file
 *  - this page now only handles to listening to server middlewares (connects everything)
 *  - routes now all have separate files
 *  - works similar to vue router
 */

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

//not found
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' })
})

//other errors
app.use((err, req, res, next) => {
    const status = err.status || 500
    if (status === 500) console.error(err)
    res.status(status).json({ error: status === 500 ? 'Server error' : 'Invalid request' })
})

const port = PORT || 3000;
app.listen(port, () => console.log(`Server running on port ${port}`));