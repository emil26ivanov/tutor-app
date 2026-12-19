import { isId } from '../services/validation.js'

//check id in url
export function checkId(req, res, next, id) {
    if (!isId(id)) return res.status(404).json({ error: 'Introuvable.' })

    next()
}
