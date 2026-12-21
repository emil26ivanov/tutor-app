// -- AUTH HELPERS --

// content of the token, or null if there is none / it is broken
// a JWT is 3 parts "header.payload.signature", the payload is readable JSON
// the server puts in it: sub (user id), role, exp (expiry, in seconds)
function readToken() {
    const token = localStorage.getItem('token')
    if (!token) return null

    try {
        //base64url -> base64, then decode the JSON
        const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
        return JSON.parse(atob(payload))
    } catch (e) {
        return null
    }
}

// id of the logged in user (see server/routes/auth.js)
export function getUserId() {
    return readToken()?.sub ?? null
}

// true if there is a token and it is not expired yet
export function hasValidToken() {
    const payload = readToken()
    if (!payload) return false
    //exp is in seconds, Date.now() in milliseconds
    return payload.exp > Date.now() / 1000
}

// forget the user (token, role, name)
export function clearSession() {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    localStorage.removeItem('name')
}

// home page of each role (after login, or when a page is not for this role)
export const homeByRole = {
    student: '/subjects',
    tutor: '/tutor/requests',
    admin: '/admin/subjects'
}
