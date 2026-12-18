<script setup>
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { register } from '@/js/api'
import { GraduationCap, BookOpen, Check } from 'lucide-vue-next'

const router = useRouter()

const firstName = ref('')
const lastName = ref('')
const email = ref('')
const password = ref('')
const role = ref('student')
const errors = ref({})
const error = ref('')

async function submit() {
    errors.value = {}
    error.value = ''

    try {
        await register({
            firstName: firstName.value,
            lastName: lastName.value,
            email: email.value,
            password: password.value,
            role: role.value
        })
        //no token after register, so the user logs in
        router.push('/login')
    } catch (e) {
        const status = e.response?.status
        //422 = invalid fields
        if (status === 422) errors.value = e.response.data.errors
        //409 = email already used
        else if (status === 409) error.value = e.response.data.error
        //server down or other error
        else error.value = 'Une erreur est survenue. Réessaie plus tard.'
    }
}
</script>

<template>
    <main class="register">
        <!-- left: blue brand panel -->
        <aside class="brand">
            <div class="logo">
                <div class="logo-mark">
                    <GraduationCap :size="20" />
                </div>
                <span>TutorApp</span>
            </div>

            <div class="pitch">
                <h2>Rejoins TutorApp.</h2>
                <p>Élève : trouve de l'aide. Tuteur : partage ce que tu sais.</p>
            </div>

            <p class="brand-footer">Projet de session · Programmation web</p>
        </aside>

        <!-- right: register form -->
        <section class="form-side">
            <form @submit.prevent="submit" novalidate>
                <div class="title">
                    <h1>Créer un compte</h1>
                    <p>Quelques infos et c'est parti.</p>
                </div>

                <p v-if="error" class="alert">{{ error }}</p>

                <!-- first + last name side by side -->
                <div class="names">
                    <div class="field">
                        <label for="firstName">Prénom</label>
                        <input id="firstName" v-model="firstName" placeholder="Lucas…" autocomplete="given-name">
                        <p v-if="errors.firstName" class="field-error">{{ errors.firstName }}</p>
                    </div>

                    <div class="field">
                        <label for="lastName">Nom</label>
                        <input id="lastName" v-model="lastName" placeholder="Gagnon…" autocomplete="family-name">
                        <p v-if="errors.lastName" class="field-error">{{ errors.lastName }}</p>
                    </div>
                </div>

                <div class="field">
                    <label for="email">Courriel</label>
                    <input id="email" type="email" v-model="email" placeholder="lucas@example.com…" autocomplete="email">
                    <p v-if="errors.email" class="field-error">{{ errors.email }}</p>
                </div>

                <div class="field">
                    <label for="password">Mot de passe</label>
                    <input id="password" type="password" v-model="password" placeholder="8 caractères minimum…" autocomplete="new-password">
                    <p v-if="errors.password" class="field-error">{{ errors.password }}</p>
                </div>

                <!-- role: 2 radio tiles -->
                <fieldset class="field">
                    <legend>Je suis…</legend>
                    <div class="roles">
                        <label class="role">
                            <input type="radio" value="student" v-model="role">
                            <span class="role-top">
                                <BookOpen :size="20" />
                                <Check v-if="role === 'student'" :size="16" />
                            </span>
                            <strong>Élève</strong>
                            <small>Je cherche de l'aide</small>
                        </label>

                        <label class="role">
                            <input type="radio" value="tutor" v-model="role">
                            <span class="role-top">
                                <GraduationCap :size="20" />
                                <Check v-if="role === 'tutor'" :size="16" />
                            </span>
                            <strong>Tuteur</strong>
                            <small>J'offre des séances</small>
                        </label>
                    </div>
                    <p v-if="errors.role" class="field-error">{{ errors.role }}</p>
                </fieldset>

                <button type="submit">Créer mon compte</button>

                <p class="switch">
                    Déjà un compte ?
                    <RouterLink to="/login">Se connecter</RouterLink>
                </p>
            </form>
        </section>
    </main>
</template>

<style scoped>
/* page: 2 columns, full screen */
.register {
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
    .register {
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

/* -- REGISTER ONLY -- */

/* first + last name side by side */
.names {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
}

/* lets the 2 inputs shrink to fit the form width */
.names > .field {
    min-width: 0;
}

fieldset {
    border: none;
}

legend {
    margin-bottom: var(--space-sm);
    font-size: 14px;
    font-weight: 500;
}

/* role tiles */
.roles {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
}

.role {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 12px 14px;
    border: 1px solid var(--input);
    border-radius: var(--radius-md);
    color: var(--muted-foreground);
    cursor: pointer;
    line-height: 1.3;
}

/* hide the round radio, the whole tile is clickable */
.role input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
}

.role-top {
    display: flex;
    justify-content: space-between;
    margin-bottom: 2px;
}

.role strong {
    font-size: 14px;
    font-weight: 500;
    color: var(--foreground);
}

.role small {
    font-size: 12px;
}

/* selected tile */
.role:has(input:checked) {
    border: 1.5px solid var(--primary);
    background: var(--primary-subtle);
    color: var(--primary-subtle-foreground);
}

.role:has(input:checked) strong,
.role:has(input:checked) .role-top {
    color: var(--primary);
}

/* keyboard focus on a tile */
.role:has(input:focus-visible) {
    outline: 3px solid color-mix(in srgb, var(--ring) 50%, transparent);
    outline-offset: 2px;
}

@media (max-width: 860px) {
    .names {
        grid-template-columns: 1fr;
        gap: var(--space-lg);
    }
}
</style>
