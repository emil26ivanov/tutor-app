<script setup>
import { computed } from 'vue';
import { RouterLink, useRouter, useRoute } from 'vue-router';
import { GraduationCap } from 'lucide-vue-next';
import { homeByRole, clearSession } from '@/js/auth';

const router = useRouter()
const route = useRoute()

//role of the user ('student', 'tutor', 'admin' or null)
//localStorage is not reactive, so we read it again on every page change (route.fullPath)
const role = computed(() => {
    route.fullPath
    return localStorage.getItem('role')
})

//name saved at login ("Lucas Gagnon"), same trick as the role
const userName = computed(() => {
    route.fullPath
    return localStorage.getItem('name')
})

//logo goes to the home page of my role (login page if logged out)
const homeLink = computed(() => homeByRole[role.value] ?? '/login')

function handleDisconnect() {
    //remove token and role from localStorage
    clearSession()

    //redirect user to login page after dc
    router.push('/login')
}

</script>

<template>
    <header>
        <RouterLink :to="homeLink">
            <div>
                <GraduationCap></GraduationCap>
            </div>
            <span>TutorApp</span>
        </RouterLink>
        <nav>
            <!-- student -->
            <template v-if="role === 'student'">
                <RouterLink to="/subjects">Matières</RouterLink>
                <RouterLink to="/bookings">Mes réservations</RouterLink>
            </template>

            <!-- tutor -->
            <template v-else-if="role === 'tutor'">
                <RouterLink to="/tutor/requests">Demandes</RouterLink>
                <RouterLink to="/tutor/availabilities">Disponibilités</RouterLink>
                <RouterLink to="/tutor/subjects">Mes matières</RouterLink>
            </template>

            <!-- admin -->
            <template v-else-if="role === 'admin'">
                <RouterLink to="/admin/subjects">Matières</RouterLink>
            </template>
        </nav>
        <span v-if="role && userName" class="user">{{ userName }}</span>
        <button v-if="role" @click="handleDisconnect">Déconnexion</button>
        <RouterLink v-else to="/login" class="login-link">Se connecter</RouterLink>
    </header>
</template>

<style scoped>
header {
    position: sticky;
    top: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    gap: var(--space-xl);
    padding: 12px var(--space-xl);
    background: var(--background);
    border-bottom: 1px solid var(--border);
}

header > a {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 600;
    letter-spacing: -0.005em;
}

header > a > div {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: var(--radius-md);
    background: var(--primary);
    color: var(--primary-foreground);
}

header > a svg {
    width: 18px;
    height: 18px;
}

nav {
    display: flex;
    gap: var(--space-xs);
    margin-right: auto;
}

nav a {
    padding: 6px 12px;
    border-radius: var(--radius-md);
    font-size: 14px;
    font-weight: 500;
    color: var(--muted-foreground);
    transition: background 0.15s, color 0.15s;
}

nav a:hover {
    color: var(--foreground);
}

nav a.router-link-active {
    background: var(--accent);
    color: var(--foreground);
}

button {
    padding: 6px 12px;
    border: none;
    border-radius: var(--radius-md);
    background: transparent;
    font-size: 14px;
    font-weight: 500;
}

button:hover {
    background: var(--accent);
}

/* name of the logged in user */
.user {
    font-size: 14px;
    font-weight: 500;
    white-space: nowrap;
}

/* "Se connecter" when logged out */
.login-link {
    padding: 6px 12px;
    border-radius: var(--radius-md);
    font-size: 14px;
    font-weight: 500;
    color: var(--primary);
}

.login-link:hover {
    background: var(--accent);
}

/* mobile: no logo text, links scroll sideways if they don't fit */
@media (max-width: 640px) {
    header {
        gap: 12px;
        padding: 8px var(--space-md);
    }

    header > a > span,
    .user {
        display: none;
    }

    nav {
        flex: 1;
        min-width: 0;
        overflow-x: auto;
        scrollbar-width: none;
    }

    nav a,
    button,
    .login-link {
        padding: 10px;
        white-space: nowrap;
    }
}
</style>