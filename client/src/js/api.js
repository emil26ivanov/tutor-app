// imports
import { API_URL } from "./config";
import axios from "axios";
import { clearSession } from "./auth";

// -- EXPIRED SESSION --

// runs on every API error: if the server refuses our token (401),
// the session is over -> forget it and go back to the login page
// (only for requests that sent a token, so a wrong password on login is not caught here)
axios.interceptors.response.use(
    response => response,
    error => {
        const sentToken = error.config?.headers?.Authorization
        if (error.response?.status === 401 && sentToken) {
            clearSession()
            window.location.href = '/login'
        }
        return Promise.reject(error)
    }
)

// -- TOKEN --

// gives the header with the token, used by all the private functions
function authHeader() {
    const token = localStorage.getItem('token')
    return { headers: { Authorization: `Bearer ${token}` } }
}

// -- LOGIN --

// POST /auth/register
export async function register(user) {
    const response = await axios.post(`${API_URL}/auth/register`, user)
    return response.data;
}

// POST /auth/login
export async function login(email, password) {
    const response = await axios.post(`${API_URL}/auth/login`, { email, password })
    return response.data;
}

// -- EVERYONE --

// GET /subjects
export async function getSubjects() {
    const response = await axios.get(`${API_URL}/subjects`)
    return response.data;
}

// GET /subjects/:subjectId/tutors
export async function getTutorsBySubject(subjectId) {
    const response = await axios.get(`${API_URL}/subjects/${subjectId}/tutors`)
    return response.data;
}

// GET /tutors/:tutorId
export async function getTutor(tutorId) {
    const response = await axios.get(`${API_URL}/tutors/${tutorId}`)
    return response.data;
}

// GET /tutors/:tutorId/availabilities
export async function getTutorAvailabilities(tutorId) {
    const response = await axios.get(`${API_URL}/tutors/${tutorId}/availabilities`)
    return response.data;
}

// GET /tutors/:tutorId/subjects
export async function getTutorSubjects(tutorId) {
    const response = await axios.get(`${API_URL}/tutors/${tutorId}/subjects`)
    return response.data;
}

// -- STUDENT --

// POST /bookings
export async function createBooking(booking) {
    const response = await axios.post(`${API_URL}/bookings`, booking, authHeader())
    return response.data;
}

// PATCH /bookings/:bookingId/cancel
export async function cancelBooking(bookingId) {
    const response = await axios.patch(`${API_URL}/bookings/${bookingId}/cancel`, {}, authHeader())
    return response.data;
}

// -- STUDENT AND TUTOR --

// GET /me/bookings
export async function getMyBookings() {
    const response = await axios.get(`${API_URL}/me/bookings`, authHeader())
    return response.data;
}

// -- TUTOR --

// GET /me/availabilities
export async function getMyAvailabilities() {
    const response = await axios.get(`${API_URL}/me/availabilities`, authHeader())
    return response.data;
}

// POST /me/availabilities
export async function addAvailability(startAt, endAt) {
    const response = await axios.post(`${API_URL}/me/availabilities`, { startAt, endAt }, authHeader())
    return response.data;
}

// DELETE /me/availabilities/:availabilityId
export async function deleteAvailability(availabilityId) {
    await axios.delete(`${API_URL}/me/availabilities/${availabilityId}`, authHeader())
}

// POST /me/subjects
export async function addMySubject(subjectId) {
    const response = await axios.post(`${API_URL}/me/subjects`, { subjectId }, authHeader())
    return response.data;
}

// DELETE /me/subjects/:subjectId
export async function removeMySubject(subjectId) {
    await axios.delete(`${API_URL}/me/subjects/${subjectId}`, authHeader())
}

// PATCH /bookings/:bookingId/accept
export async function acceptBooking(bookingId) {
    const response = await axios.patch(`${API_URL}/bookings/${bookingId}/accept`, {}, authHeader())
    return response.data;
}

// PATCH /bookings/:bookingId/decline
export async function declineBooking(bookingId) {
    const response = await axios.patch(`${API_URL}/bookings/${bookingId}/decline`, {}, authHeader())
    return response.data;
}

// -- ADMIN --

// POST /subjects
export async function addSubject(name) {
    const response = await axios.post(`${API_URL}/subjects`, { name }, authHeader())
    return response.data;
}

// PUT /subjects/:subjectId
export async function updateSubject(subjectId, name) {
    const response = await axios.put(`${API_URL}/subjects/${subjectId}`, { name }, authHeader())
    return response.data;
}

// DELETE /subjects/:subjectId
export async function deleteSubject(subjectId) {
    await axios.delete(`${API_URL}/subjects/${subjectId}`, authHeader())
}
