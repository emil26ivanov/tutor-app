<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import { ArrowLeft, Check } from 'lucide-vue-next'
import { getTutor, getTutorSubjects, getTutorAvailabilities, createBooking } from '@/js/api'
import { formatDay, formatTime } from '@/js/format'

//tutor id from the URL (props: true in the router)
const props = defineProps({
    id: { type: String, required: true }
})

const router = useRouter()
const route = useRoute()

//back to the tutors of the subject we came from (?subject=1), or to all subjects
const backLink = computed(() =>
    route.query.subject ? `/subjects/${route.query.subject}` : '/subjects'
)

//page data
const tutor = ref(null)
const subjects = ref([])
const slots = ref([])
const loading = ref(true)
const loadError = ref('')

//booking form
const selectedSlot = ref(null)
const subjectId = ref('')
const message = ref('')
const errors = ref({})
const error = ref('')

const initials = computed(() => tutor.value.first_name[0] + tutor.value.last_name[0])

//api calls in here
onMounted(async () => {
    try {
        tutor.value = await getTutor(props.id)
        subjects.value = await getTutorSubjects(props.id)
        slots.value = await getTutorAvailabilities(props.id)

        //pre-select the subject from the URL (?subject=1) if this tutor teaches it
        const fromUrl = subjects.value.find(s => s.id === Number(route.query.subject))
        if (fromUrl) subjectId.value = fromUrl.id
    } catch (e) {
        if (e.response?.status === 404) loadError.value = 'Tuteur introuvable.'
        else loadError.value = 'Impossible de charger le profil. Réessaie plus tard.'
    } finally {
        loading.value = false
    }
})

async function submit() {
    errors.value = {}
    error.value = ''

    try {
        await createBooking({
            availabilityId: selectedSlot.value,
            subjectId: subjectId.value,
            message: message.value
        })
        //booking sent, go see it
        router.push('/bookings')
    } catch (e) {
        const status = e.response?.status
        //422 = missing slot or subject
        if (status === 422) errors.value = e.response.data.errors
        //409 = someone booked it first, 404 = slot deleted
        else if (status === 409 || status === 404) error.value = e.response.data.error
        //401/403 = not logged in as a student
        else if (status === 401 || status === 403) error.value = 'Connecte-toi avec un compte élève pour réserver.'
        else error.value = 'Une erreur est survenue. Réessaie plus tard.'
    }
}
</script>

<template>
    <main class="container">
        <RouterLink :to="backLink" class="back">
            <ArrowLeft :size="16" />
            {{ route.query.subject ? 'Retour aux tuteurs' : 'Matières' }}
        </RouterLink>

        <p v-if="loading" class="message">Chargement…</p>
        <p v-else-if="loadError" class="message error">{{ loadError }}</p>

        <template v-else>
            <!-- tutor: avatar, name, subjects -->
            <section class="profile">
                <div class="avatar">{{ initials }}</div>
                <div>
                    <h1>{{ tutor.first_name }} {{ tutor.last_name }}</h1>
                    <div class="badges">
                        <span v-for="subject in subjects" :key="subject.id" class="badge">{{ subject.name }}</span>
                    </div>
                </div>
            </section>

            <div class="columns">
                <!-- free time slots -->
                <section class="card">
                    <div class="card-header">
                        <h2>Disponibilités</h2>
                        <p>Choisis un créneau libre.</p>
                    </div>

                    <p v-if="slots.length === 0" class="message">Aucun créneau libre pour l'instant.</p>

                    <div v-else class="slots">
                        <button
                            v-for="slot in slots"
                            :key="slot.id"
                            type="button"
                            class="slot"
                            :class="{ selected: selectedSlot === slot.id }"
                            @click="selectedSlot = slot.id"
                        >
                            <span class="slot-top">
                                <span>{{ formatDay(slot.start_at) }}</span>
                                <Check v-if="selectedSlot === slot.id" :size="16" />
                            </span>
                            <span class="mono">{{ formatTime(slot.start_at) }} – {{ formatTime(slot.end_at) }}</span>
                        </button>
                    </div>

                    <p v-if="errors.availabilityId" class="field-error">{{ errors.availabilityId }}</p>
                </section>

                <!-- booking form -->
                <form class="card booking" @submit.prevent="submit" novalidate>
                    <div class="card-header">
                        <h2>Réserver une séance</h2>
                        <p>Ta demande sera envoyée à {{ tutor.first_name }}, qui pourra l'accepter ou la refuser.</p>
                    </div>

                    <p v-if="error" class="alert">{{ error }}</p>

                    <div class="field">
                        <label for="subject">Matière</label>
                        <select id="subject" v-model="subjectId">
                            <option value="" disabled>Choisis une matière…</option>
                            <option v-for="subject in subjects" :key="subject.id" :value="subject.id">{{ subject.name }}</option>
                        </select>
                        <p v-if="errors.subjectId" class="field-error">{{ errors.subjectId }}</p>
                    </div>

                    <div class="field">
                        <label for="message">Message (optionnel)</label>
                        <textarea id="message" v-model="message" rows="3" placeholder="Explique ce dont tu as besoin…"></textarea>
                    </div>

                    <button type="submit" class="primary">Confirmer la réservation</button>
                </form>
            </div>
        </template>
    </main>
</template>

<style scoped>
.container {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-lg);
}

.back {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    font-weight: 500;
    color: var(--muted-foreground);
}

.back:hover {
    color: var(--foreground);
}

/* -- PROFILE -- */
.profile {
    display: flex;
    align-items: center;
    gap: 20px;
}

.avatar {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 64px;
    height: 64px;
    border-radius: var(--radius-full);
    background: var(--primary-subtle);
    color: var(--primary-subtle-foreground);
    font-size: 20px;
    font-weight: 600;
}

.badges {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: var(--space-sm);
}

.badge {
    padding: 2px var(--space-sm);
    border-radius: var(--radius-full);
    background: var(--secondary);
    font-size: 12px;
    font-weight: 500;
}

/* -- 2 COLUMNS: slots + form -- */
.columns {
    display: grid;
    grid-template-columns: 1fr 420px;
    align-items: start;
    gap: var(--space-lg);
    width: 100%;
}

.card {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: var(--space-lg);
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: var(--radius-xl);
    box-shadow: var(--shadow-sm);
}

.card-header {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.card-header h2 {
    font-size: 18px;
    line-height: 28px;
}

.card-header p {
    font-size: 14px;
    color: var(--muted-foreground);
}

/* -- SLOTS -- */
.slots {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

.slot {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
    min-width: 170px;
    padding: 10px 12px;
    white-space: nowrap;
    border: 1px solid var(--input);
    border-radius: var(--radius-md);
    background: var(--background);
    box-shadow: var(--shadow-xs);
    font-size: 14px;
    font-weight: 500;
    text-align: left;
}

.slot:hover {
    background: var(--accent);
}

.slot-top {
    display: flex;
    justify-content: space-between;
    width: 100%;
}

.slot .mono {
    font-size: 13px;
    color: var(--muted-foreground);
}

/* selected slot */
.slot.selected {
    border: 1.5px solid var(--primary);
    background: var(--primary-subtle);
    color: var(--primary-subtle-foreground);
}

.slot.selected .mono {
    color: var(--primary-subtle-foreground);
}

/* -- FORM -- */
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

select,
textarea {
    padding: 8px 12px;
    font-size: 14px;
    border: 1px solid var(--input);
    border-radius: var(--radius-md);
    background: var(--background);
    box-shadow: var(--shadow-xs);
}

select {
    height: 36px;
    padding-top: 0;
    padding-bottom: 0;
}

textarea {
    min-height: 80px;
    resize: vertical;
}

textarea::placeholder {
    color: var(--muted-foreground);
}

select:focus-visible,
textarea:focus-visible {
    outline: none;
    border-color: var(--ring);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--ring) 40%, transparent);
}

.primary {
    height: 40px;
    border: none;
    border-radius: var(--radius-md);
    background: var(--primary);
    color: var(--primary-foreground);
    font-size: 14px;
    font-weight: 500;
}

.primary:hover {
    background: color-mix(in srgb, var(--primary) 90%, black);
}

/* -- MESSAGES -- */
.message {
    color: var(--muted-foreground);
}

.message.error,
.field-error {
    color: var(--destructive-text);
}

.field-error {
    font-size: 14px;
}

.alert {
    padding: 12px var(--space-md);
    font-size: 14px;
    color: var(--destructive-text);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
}

/* -- MOBILE -- */
@media (max-width: 860px) {
    .columns {
        grid-template-columns: 1fr;
    }

    .slot {
        flex: 1;
        min-width: 140px;
    }

    select,
    textarea {
        font-size: 16px;
    }

    select,
    .primary {
        height: 44px;
    }
}
</style>
