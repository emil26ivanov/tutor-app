// -- AUTH HELPERS --

// id of the logged in user, read from the token
// a JWT is 3 parts "header.payload.signature", the payload is readable JSON
// the server puts the user id in "sub" (see server/routes/auth.js)
export function getUserId() {
    const token = localStorage.getItem('token')
    if (!token) return null

    //base64url -> base64, then decode the JSON
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(payload)).sub
}

// home page of each role (after login, or when a page is not for this role)
export const homeByRole = {
    student: '/subjects',
    tutor: '/tutor/requests',
    admin: '/admin/subjects'
}
