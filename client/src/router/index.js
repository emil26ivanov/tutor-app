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
            meta: { hideHeader: true }
        },
        {
            path: '/register',
            name: 'register',
            component: RegisterView,
            meta: { hideHeader: true }
        },

        // -- STUDENT --
        {
            path: '/subjects',
            name: 'subjects',
            component: SubjectsView
        },
        {
            path: '/subjects/:id(\\d+)',
            name: 'subject-tutors',
            component: SubjectTutorsView,
            props: true
        },
        {
            path: '/tutors/:id(\\d+)',
            name: 'tutor-profile',
            component: TutorProfileView,
            props: true
        },
        {
            path: '/bookings',
            name: 'my-bookings',
            component: MyBookingsView
        },

        // -- TUTOR --
        {
            path: '/tutor/requests',
            name: 'tutor-requests',
            component: TutorRequestsView
        },
        {
            path: '/tutor/availabilities',
            name: 'tutor-availabilities',
            component: TutorAvailabilitiesView
        },
        {
            path: '/tutor/subjects',
            name: 'tutor-subjects',
            component: TutorSubjectsView
        },

        // -- ADMIN --
        {
            path: '/admin/subjects',
            name: 'admin-subjects',
            component: AdminSubjectsView
        },

        // -- 404 --
        {
            path: '/:notFound(.*)*',
            name: 'not-found',
            component: NotFoundView
        },
    ]
})

export default router;