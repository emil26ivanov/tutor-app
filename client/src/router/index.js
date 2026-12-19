//router stuff
import { createRouter, createWebHistory } from "vue-router";
//my pages
import LoginView from "@/views/LoginView.vue";
import RegisterView from "@/views/RegisterView.vue";
import SubjectsView from "@/views/SubjectsView.vue";
import SubjectTutorsView from "@/views/SubjectTutorsView.vue";
import TutorProfileView from "@/views/TutorProfileView.vue";
import MyBookingsView from "@/views/MyBookingsView.vue";
import TutorRequestsView from "@/views/TutorRequestsView.vue";
import TutorAvailabilitiesView from "@/views/TutorAvailabilitiesView.vue";
import TutorSubjectsView from "@/views/TutorSubjectsView.vue";
import AdminSubjectsView from "@/views/AdminSubjectsView.vue";
import NotFoundView from "@/views/NotFoundView.vue";
//home page of each role
import { homeByRole, hasValidToken, clearSession } from "@/js/auth";

//my routes
const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [ //in here my routes
        /*
         * each {} is a route that can have: 
         *      path (URL), 
         *      component (.vue in my views), 
         *      name (optional name to link it to)
         *      redirect (send URL somewhere else), 
         *      props ( URL parameters)
         */

        // -- HOME --
        {
            path: '/',
            redirect: '/subjects'
        },

        // -- PUBLIC (no account needed) --
        {
            path: '/login',
            name: 'login',
            component: LoginView,
            meta: { hideHeader: true, public: true }
        },
        {
            path: '/register',
            name: 'register',
            component: RegisterView,
            meta: { hideHeader: true, public: true }
        },

        // -- STUDENT --
        {
            path: '/subjects',
            name: 'subjects',
            component: SubjectsView,
            meta: { role: 'student' }
        },
        {
            path: '/subjects/:id(\\d+)',
            name: 'subject-tutors',
            component: SubjectTutorsView,
            props: true,
            meta: { role: 'student' }
        },
        {
            path: '/tutors/:id(\\d+)',
            name: 'tutor-profile',
            component: TutorProfileView,
            props: true,
            meta: { role: 'student' }
        },
        {
            path: '/bookings',
            name: 'my-bookings',
            component: MyBookingsView,
            meta: { role: 'student' }
        },

        // -- TUTOR --
        {
            path: '/tutor/requests',
            name: 'tutor-requests',
            component: TutorRequestsView,
            meta: { role: 'tutor' }
        },
        {
            path: '/tutor/availabilities',
            name: 'tutor-availabilities',
            component: TutorAvailabilitiesView,
            meta: { role: 'tutor' }
        },
        {
            path: '/tutor/subjects',
            name: 'tutor-subjects',
            component: TutorSubjectsView,
            meta: { role: 'tutor' }
        },

        // -- ADMIN --
        {
            path: '/admin/subjects',
            name: 'admin-subjects',
            component: AdminSubjectsView,
            meta: { role: 'admin' }
        },

        // -- 404 --
        {
            path: '/:notFound(.*)*',
            name: 'not-found',
            component: NotFoundView,
            meta: { public: true }
        },
    ]
})

//-- GUARD: runs before every page change --
// meta.public = no account needed
// meta.role   = only this role can open the page
router.beforeEach((to) => {
    //expired or broken token -> forget it, the user is logged out
    if (localStorage.getItem('token') && !hasValidToken()) clearSession()

    const token = localStorage.getItem('token')
    const role = localStorage.getItem('role')

    //not logged in -> login page (except public pages)
    if (!token && !to.meta.public) return '/login'

    //already logged in -> no need for login/register
    if (token && (to.name === 'login' || to.name === 'register')) return homeByRole[role]

    //wrong role -> home page of my role
    if (to.meta.role && to.meta.role !== role) return homeByRole[role]

    //otherwise the page opens
})

export default router;