<script setup>
import { ref, onMounted } from 'vue'
import { Plus, Trash2, Calendar, Clock } from 'lucide-vue-next'
import { getMyAvailabilities, addAvailability, deleteAvailability } from '@/js/api'
import { formatDay, formatTime } from '@/js/format'


const slots = ref([])
const loading = ref(true)
const loadError = ref('')
const listError = ref('')

const startAt = ref('')
const endAt = ref('')
const errors = ref({})
const error = ref('')

async function loadSlots() {
    try {
        slots.value = await getMyAvailabilities()
    } catch (e) {
        loadError.value = 'Impossible de charger tes créneaux. Réessaie plus tard.'
    } finally {
        loading.value = false
    }
}

onMounted(loadSlots)

async function add() {
    errors.value = {}
    error.value = ''

    try {
        await addAvailability(startAt.value, endAt.value)
        //clear the form and reload the list
        startAt.value = ''
        endAt.value = ''
        await loadSlots()
    } catch (e) {
        const status = e.response?.status
        //422 = missing, past or wrong dates
        if (status === 422) errors.value = e.response.data.errors
        //409 = overlaps another slot
        else if (status === 409) error.value = e.response.data.error
        else error.value = 'Une erreur est survenue. Réessaie plus tard.'
    }
}

async function remove(slot) {
    listError.value = ''
    if (!confirm(`Supprimer le créneau du ${formatDay(slot.start_at)} ?`)) return

    try {
        await deleteAvailability(slot.id)
        //remove it from the list
        slots.value = slots.value.filter(s => s.id !== slot.id)
    } catch (e) {
        //409 = a booking (even old) uses this slot
        if (e.response?.status === 409) listError.value = e.response.data.error
        else listError.value = 'Impossible de supprimer ce créneau. Réessaie plus tard.'
    }
}
</script>

<template>
    <main class="container">
        <header class="page-header">
            <h1>Mes disponibilités</h1>
            <p>Ajoute les créneaux où les élèves peuvent réserver une séance.</p>
        </header>

        <!-- add a slot -->
        <form class="card" @submit.prevent="add" novalidate>
            <div class="card-header">
                <h2>Ajouter un créneau</h2>
                <p>Le début doit être dans le futur et la fin après le début.</p>
            </div>

            <p v-if="error" class="alert">{{ error }}</p>

            <div class="add-row">
                <div class="field">
                    <label for="start">Début</label>
                    <input id="start" type="datetime-local" v-model="startAt">
                    <p v-if="errors.startAt" class="field-error">{{ errors.startAt }}</p>
                </div>

                <div class="field">
                    <label for="end">Fin</label>
                    <input id="end" type="datetime-local" v-model="endAt">
                    <p v-if="errors.endAt" class="field-error">{{ errors.endAt }}</p>
                </div>

                <button type="submit" class="primary">
                    <Plus :size="16" />
                    Ajouter le créneau
                </button>
            </div>
        </form>

        <!-- my slots -->
        <section class="slots">
            <div class="list-header">
                <h2>Mes créneaux</h2>
                <span v-if="!loading && !loadError">{{ slots.length }} créneaux</span>
            </div>

            <p v-if="loading" class="message">Chargement…</p>
            <p v-else-if="loadError" class="message error">{{ loadError }}</p>
            <p v-else-if="slots.length === 0" class="message">Aucun créneau. Ajoute ton premier créneau ci-dessus.</p>

            <template v-else>
                <p v-if="listError" class="alert">{{ listError }}</p>

                <ul class="list">
                    <li v-for="slot in slots" :key="slot.id" class="row">
                        <span class="when">
                            <Calendar :size="16" />
                            {{ formatDay(slot.start_at) }}
                        </span>
                        <span class="when mono">
                            <Clock :size="16" />
                            {{ formatTime(slot.start_at) }} – {{ formatTime(slot.end_at) }}
                        </span>

                        <span class="badge" :class="slot.status ? 'booked' : 'free'">
                            <span class="dot"></span>
                            {{ slot.status ? 'Réservé' : 'Libre' }}
                        </span>

                        <!-- only free slots can be deleted -->
                        <button v-if="!slot.status" class="delete" @click="remove(slot)">
                            <Trash2 :size="16" />
                            Supprimer
                        </button>
                    </li>
                </ul>

                <p class="note">Un créneau déjà réservé ne peut pas être supprimé.</p>
            </template>
        </section>
    </main>
</template>

<style scoped>
.container {
    display: flex;
    flex-direction: column;
    gap: var(--space-xl);
    max-width: 800px;
}

.page-header {
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
}

.page-header p {
    font-size: 18px;
    color: var(--muted-foreground);
}

/* -- ADD FORM -- */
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

.card-header h2,
.list-header h2 {
    font-size: 18px;
    line-height: 28px;
}

.card-header p {
    font-size: 14px;
    color: var(--muted-foreground);
}

/* start, end and button on one line */
.add-row {
    display: grid;
    grid-template-columns: 1fr 1fr auto;
    align-items: start;
    gap: 12px;
}

.field {
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
    min-width: 0;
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

input:focus-visible {
    outline: none;
    border-color: var(--ring);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--ring) 40%, transparent);
}

/* button lines up with the inputs (under the labels) */
.add-row .primary {
    margin-top: 22px;
}

.primary {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 36px;
    padding: 0 var(--space-md);
    border: none;
    border-radius: var(--radius-md);
    background: var(--primary);
    color: var(--primary-foreground);
    font-size: 14px;
    font-weight: 500;
    white-space: nowrap;
}

.primary:hover {
    background: color-mix(in srgb, var(--primary) 90%, black);
}

/* -- SLOT LIST -- */
.slots {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.list-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.list-header span {
    font-size: 14px;
    color: var(--muted-foreground);
}

.list {
    list-style: none;
    overflow: hidden;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: var(--radius-xl);
    box-shadow: var(--shadow-sm);
}

.row {
    display: flex;
    align-items: center;
    gap: 20px;
    padding: 14px 20px;
    border-bottom: 1px solid var(--border);
}

.row:last-child {
    border-bottom: none;
}

.when {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    font-size: 14px;
    font-weight: 500;
}

.when svg {
    color: var(--muted-foreground);
}

/* "Libre" / "Réservé" */
.badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-left: auto;
    padding: 2px var(--space-sm);
    border-radius: var(--radius-full);
    font-size: 12px;
    font-weight: 500;
}

.dot {
    width: 6px;
    height: 6px;
    border-radius: var(--radius-full);
    background: currentColor;
}

.free {
    background: var(--accepted-bg);
    color: var(--accepted-text);
}

.booked {
    background: var(--muted);
    color: var(--muted-foreground);
}

/* red ghost button */
.delete {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border: none;
    border-radius: var(--radius-md);
    background: transparent;
    color: var(--destructive-text);
    font-size: 14px;
    font-weight: 500;
}

.delete:hover {
    background: var(--declined-bg);
}

.note {
    font-size: 14px;
    color: var(--muted-foreground);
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
    background: var(--card);
}

/* -- MOBILE -- */
@media (max-width: 640px) {
    .page-header h1 {
        font-size: 30px;
        line-height: 36px;
    }

    .add-row {
        grid-template-columns: 1fr;
    }

    .add-row .primary {
        margin-top: 0;
        height: 44px;
    }

    input {
        height: 44px;
        font-size: 16px;
    }

    .row {
        flex-wrap: wrap;
        gap: var(--space-sm) var(--space-md);
    }
}
</style>
