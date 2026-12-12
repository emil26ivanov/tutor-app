import jwt from 'jsonwebtoken'

export function requireAuth(req, res, next) {
    //get token
    const header = req.headers.authorization || ''

    //check if good
    if (!header.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'not authenticated' })
    }

    // "Bearer eyJ..." -> keep only the second part
    const token = header.split(' ')[1]

    // check token
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET)
        // save the user so the route can read it
        req.user = { id: payload.sub, role: payload.role }
    } catch (e) {
        return res.status(401).json({ error: 'invalid or expired token' })
    }

    next()
}
