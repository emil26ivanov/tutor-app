<script setup>
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { login } from '@/js/api'
import { GraduationCap } from 'lucide-vue-next'

const router = useRouter()

const email = ref('')
const password = ref('')
const errors = ref({})
const error = ref('')

//user home by role
const homeByRole = {
    student: '/subjects',
    tutor: '/tutor/requests',
    admin: '/admin/subjects'
}

async function submit() {
    errors.value = {}
    error.value = ''

    try {
        const data = await login(email.value, password.value)
        //save token
        localStorage.setItem('token', data.token)
        localStorage.setItem('role', data.role)
        //go to the home page of the role
        router.push(homeByRole[data.role])
    } catch (e) {
        const status = e.response?.status
        //422 = empty fields
        if (status === 422) errors.value = e.response.data.errors
        //401 = wrong email or password
        else if (status === 401) error.value = e.response.data.error
        //server down or other error
        else error.value = 'Une erreur est survenue. Réessaie plus tard.'
    }
}
</script>

<template>
    <main class="login">
        <aside class="brand">
            <div class="logo">
                <div class="logo-mark">
                    <GraduationCap :size="20" />
                </div>
                <span>TutorApp</span>
            </div>

            <div class="pitch">
                <h2>Apprends avec les bons tuteurs.</h2>
                <p>Choisis une matière, trouve un tuteur et réserve un créneau en quelques clics.</p>
            </div>

            <p class="brand-footer">Projet de session · Programmation web</p>
        </aside>

        <section class="form-side">
            <form @submit.prevent="submit" novalidate>
                <div class="title">
                    <h1>Connexion</h1>
                    <p>Content de te revoir ! Entre tes informations pour continuer.</p>
                </div>

                <div class="field">
                    <label for="email">Courriel</label>
                    <input id="email" type="email" v-model="email" placeholder="lucas@example.com…" autocomplete="email">
                    <p v-if="errors.email" class="field-error">{{ errors.email }}</p>
                </div>

                <div class="field">
                    <label for="password">Mot de passe</label>
                    <input id="password" type="password" v-model="password" autocomplete="current-password">
                    <p v-if="errors.password" class="field-error">{{ errors.password }}</p>
                </div>

                <p v-if="error" class="alert">{{ error }}</p>

                <button type="submit">Se connecter</button>

                <p class="switch">
                    Pas encore de compte ?
                    <RouterLink to="/register">Créer un compte</RouterLink>
                </p>
            </form>
        </section>
    </main>
</template>

<style scoped>
/* page: 2 columns, full screen */
.login {
    display: grid;
    grid-template-columns: 1fr 1fr;
    min-height: 100vh;
}

/* -- LEFT: BRAND PANEL -- */
.brand {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 56px 64px;
    background: var(--primary);
    color: var(--primary-foreground);
}

.logo {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 600;
}

.logo-mark {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: var(--radius-md);
    background: rgb(255 255 255 / 0.18);
}

.pitch {
    display: flex;
    flex-direction: column;
    gap: var(--space-md);
    max-width: 640px;
}

.pitch h2 {
    font-size: 48px;
    line-height: 52px;
    letter-spacing: -0.03em;
}

.pitch p {
    font-size: 18px;
    line-height: 28px;
    opacity: 0.85;
}

.brand-footer {
    font-size: 14px;
    opacity: 0.7;
}

/* -- RIGHT: FORM -- */
.form-side {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--space-lg) var(--space-md);
}

form {
    width: 100%;
    max-width: 380px;
    display: flex;
    flex-direction: column;
    gap: var(--space-lg);
}

.title {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.title h1 {
    font-size: 30px;
    line-height: 36px;
}

.title p {
    font-size: 14px;
    color: var(--muted-foreground);
}

/* one field: label + input + error */
.field {
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
}

label {
    font-size: 14px;
    font-weight: 500;
    line-height: 1;
}

input {
    height: 36px;
    padding: 0 12px;
    font-size: 14px;
    border: 1px solid var(--input);
    border-radius: var(--radius-md);
    background: var(--background);
    box-shadow: var(--shadow-xs);
}

input::placeholder {
    color: var(--muted-foreground);
}

input:focus-visible {
    outline: none;
    border-color: var(--ring);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--ring) 40%, transparent);
}

.field-error {
    font-size: 14px;
    color: var(--destructive-text);
}

/* general error (wrong email or password) */
.alert {
    padding: 12px var(--space-md);
    font-size: 14px;
    color: var(--destructive-text);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
}

/* main button */
button {
    height: 40px;
    border: none;
    border-radius: var(--radius-md);
    background: var(--primary);
    color: var(--primary-foreground);
    font-size: 14px;
    font-weight: 500;
    transition: background 0.15s;
}

button:hover {
    background: color-mix(in srgb, var(--primary) 90%, black);
}

/* "Pas encore de compte ?" line */
.switch {
    text-align: center;
    font-size: 14px;
    color: var(--muted-foreground);
}

.switch a {
    font-weight: 500;
    color: var(--primary);
    text-decoration: underline;
    text-underline-offset: 3px;
}

/* -- MOBILE: blue band on top, form under -- */
@media (max-width: 860px) {
    .login {
        grid-template-columns: 1fr;
        grid-template-rows: auto 1fr;
    }

    .brand {
        gap: var(--space-md);
        padding: 48px var(--space-lg) var(--space-lg);
    }

    .pitch h2 {
        font-size: 30px;
        line-height: 36px;
    }

    .pitch p,
    .brand-footer {
        display: none;
    }

    .form-side {
        align-items: flex-start;
        padding: var(--space-lg) var(--space-md);
    }

    .title h1 {
        font-size: 20px;
        line-height: 28px;
    }

    /* 16px text (no iOS zoom) and bigger touch targets */
    input {
        height: 44px;
        font-size: 16px;
    }

    button {
        height: 44px;
    }
}
</style>
