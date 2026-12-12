// imports
import { API_URL } from "./config";
import axios from "axios";

/*

    TODO LIST FOR FUNCTIONS
     -- GET --
    - GET /api/subjects
    - GET /api/subjects/:subjectId/tutors
    - GET /api/tutors/:tutorId
    - GET /api/tutors/:tutorId/availabilities
    - GET /api/tutors/:tutorId/subjects
    - GET /api/me/availabilities
    - GET /api/me/bookings

     -- POST --
    - POST /api/bookings
    - POST /api/me/availabilities
    - POST /api/me/subjects
    - POST /api/subjects
    - POST /api/auth/register
    - POST /api/auth/login

     -- PATCH --
    - PATCH /api/bookings/:bookingId/cancel
    - PATCH /api/bookings/:bookingId/accept
    - PATCH /api/bookings/:bookingId/decline

     -- DELETE -- 
    - DELETE /api/me/availabilities/:availabilityId
    - DELETE /api/me/subjects/:subjectId
    - DELETE /api/subjects/:subjectId
*/

// -- LOGIN --

// POST /auth/register
export async function register(user) {

}

// POST /auth/login
export async function login(email, password) {

}

// -- EVERYONE --

// GET /subjects
export async function getSubjects() {

}

// GET /subjects/:subjectId/tutors
export async function getTutorsBySubject(subjectId) {

}

// GET /tutors/:tutorId
export async function getTutor(tutorId) {

}

// GET /tutors/:tutorId/availabilities
export async function getTutorAvailabilities(tutorId) {

}

// GET /tutors/:tutorId/subjects
export async function getTutorSubjects(tutorId) {

}

// -- STUDENT --

// POST /bookings
export async function createBooking(booking) {

}

// PATCH /bookings/:bookingId/cancel
export async function cancelBooking(bookingId) {

}

// -- STUDENT AND TUTOR --

// GET /me/bookings
export async function getMyBookings() {

}

// -- TUTOR --

// GET /me/availabilities
export async function getMyAvailabilities() {

}

// POST /me/availabilities
export async function addAvailability(startAt, endAt) {

}

// DELETE /me/availabilities/:availabilityId
export async function deleteAvailability(availabilityId) {

}

// POST /me/subjects
export async function addMySubject(subjectId) {

}

// DELETE /me/subjects/:subjectId
export async function removeMySubject(subjectId) {

}

// PATCH /bookings/:bookingId/accept
export async function acceptBooking(bookingId) {

}

// PATCH /bookings/:bookingId/decline
export async function declineBooking(bookingId) {

}

// -- ADMIN --

// POST /subjects
export async function addSubject(name) {

}

// DELETE /subjects/:subjectId
export async function deleteSubject(subjectId) {

}
