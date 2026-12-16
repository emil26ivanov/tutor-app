//router stuff
import { createRouter, createWebHistory } from "vue-router";

//my pages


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
    ]
})

export default router;