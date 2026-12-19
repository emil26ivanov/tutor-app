import jwt from 'jsonwebtoken'

//checks if authorized
export function requireAuth(req, res, next) {
    //get token
    const header = req.headers.authorization || ''

    //check if good
    if (!header.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Tu dois être connecté.' })
    }

    //keep token part
    const token = header.split(' ')[1]

    //check token
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET)
        //save user
        req.user = { id: payload.sub, role: payload.role }
    } catch (e) {
        return res.status(401).json({ error: 'Ta session a expiré. Reconnecte-toi.' })
    }

    next()
}

//check role of user
export function requireRole(role) {
    return (req, res, next) => {
        if (req.user.role !== role) {
            return res.status(403).json({ error: "Tu n'as pas le droit de faire ça." })
        }

        next()
    }
}
