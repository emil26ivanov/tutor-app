<script setup>
import { ref, computed, onMounted } from 'vue'
import { Plus, BookOpen, Trash2 } from 'lucide-vue-next'
import { getSubjects, getTutorSubjects, addMySubject, removeMySubject } from '@/js/api'
import { getUserId } from '@/js/auth'

const allSubjects = ref([])
const mySubjects = ref([])
const loading = ref(true)
const loadError = ref('')
const listError = ref('')

const subjectId = ref('')
const errors = ref({})
const error = ref('')

const available = computed(() =>
    allSubjects.value.filter(s => !mySubjects.value.some(m => m.id === s.id))
)

async function loadMySubjects() {
    mySubjects.value = await getTutorSubjects(getUserId())
}

onMounted(async () => {
    try {
        allSubjects.value = await getSubjects()
        await loadMySubjects()
    } catch (e) {
        loadError.value = 'Impossible de charger tes matières. Réessaie plus tard.'
    } finally {
        loading.value = false
    }
})

async function add() {
    errors.value = {}
    error.value = ''

    try {
        await addMySubject(subjectId.value)
        subjectId.value = ''
        await loadMySubjects()
    } catch (e) {
        const status = e.response?.status
        //422 = no subject chosen
        if (status === 422) errors.value = e.response.data.errors
        //409 = already taught, 404 = subject deleted
        else if (status === 409 || status === 404) error.value = e.response.data.error
        else error.value = 'Une erreur est survenue. Réessaie plus tard.'
    }
}

async function remove(subject) {
    listError.value = ''
    if (!confirm(`Retirer ${subject.name} de tes matières ?`)) return

    try {
        await removeMySubject(subject.id)
        mySubjects.value = mySubjects.value.filter(s => s.id !== subject.id)
    } catch (e) {
        listError.value = 'Impossible de retirer cette matière. Réessaie plus tard.'
    }
}
</script>

<template>
    <main class="container">
        <header class="page-header">
            <h1>Mes matières</h1>
            <p>Les élèves te trouvent dans les matières que tu enseignes.</p>
        </header>

        <p v-if="loading" class="message">Chargement…</p>
        <p v-else-if="loadError" class="message error">{{ loadError }}</p>

        <template v-else>
            <!-- add a subject -->
            <form class="add" @submit.prevent="add" novalidate>
                <p v-if="error" class="alert">{{ error }}</p>

                <div class="add-row">
                    <div class="field">
                        <label for="subject">Ajouter une matière</label>
                        <select id="subject" v-model="subjectId" :disabled="available.length === 0">
                            <option value="" disabled>
                                {{ available.length === 0 ? 'Tu enseignes déjà toutes les matières' : 'Choisis une matière…' }}
                            </option>
                            <option v-for="subject in available" :key="subject.id" :value="subject.id">
                                {{ subject.name }}
                            </option>
                        </select>
                        <p v-if="errors.subjectId" class="field-error">{{ errors.subjectId }}</p>
                    </div>

                    <button type="submit" class="primary" :disabled="available.length === 0">
                        <Plus :size="16" />
                        Ajouter
                    </button>
                </div>
            </form>

            <p v-if="listError" class="alert">{{ listError }}</p>

            <!-- nothing taught yet -->
            <div v-if="mySubjects.length === 0" class="empty">
                <h3>Aucune matière</h3>
                <p>Tu n'enseignes aucune matière. Ajoute-en une pour que les élèves te trouvent.</p>
            </div>

            <!-- my subjects -->
            <ul v-else class="list">
                <li v-for="subject in mySubjects" :key="subject.id" class="row">
                    <div class="icon-tile">
                        <BookOpen :size="16" />
                    </div>
                    <span class="name">{{ subject.name }}</span>
                    <button class="delete" @click="remove(subject)">
                        <Trash2 :size="16" />
                        Retirer
                    </button>
                </li>
            </ul>
        </template>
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
.add {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

/* select + button on one line */
.add-row {
    display: flex;
    align-items: flex-start;
    gap: 12px;
}

.field {
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
    width: 360px;
}

label {
    font-size: 14px;
    font-weight: 500;
    line-height: 1;
}

select {
    height: 36px;
    padding: 0 12px;
    font-size: 14px;
    border: 1px solid var(--input);
    border-radius: var(--radius-md);
    background: var(--background);
    box-shadow: var(--shadow-xs);
}

select:focus-visible {
    outline: none;
    border-color: var(--ring);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--ring) 40%, transparent);
}

/* button lines up with the select (under the label) */
.add-row .primary {
    margin-top: 22px;
}

.primary {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 36px;
    padding: 0 var(--space-md);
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

.primary:disabled,
select:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

/* -- LIST -- */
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
    gap: 12px;
    padding: 14px 20px;
    border-bottom: 1px solid var(--border);
}

.row:last-child {
    border-bottom: none;
}

.icon-tile {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: var(--radius-md);
    background: var(--primary-subtle);
    color: var(--primary);
}

.name {
    flex: 1;
    font-size: 14px;
    font-weight: 500;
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

/* empty state (dashed box) */
.empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-sm);
    padding: 40px var(--space-xl);
    border: 1px dashed var(--border);
    border-radius: var(--radius-xl);
    text-align: center;
}

.empty h3 {
    font-size: 18px;
}

.empty p {
    max-width: 380px;
    font-size: 14px;
    color: var(--muted-foreground);
}

/* -- MOBILE -- */
@media (max-width: 640px) {
    .page-header h1 {
        font-size: 30px;
        line-height: 36px;
    }

    .add-row {
        flex-direction: column;
        align-items: stretch;
    }

    .field {
        width: 100%;
    }

    select {
        height: 44px;
        font-size: 16px;
    }

    .add-row .primary {
        margin-top: 0;
        height: 44px;
        justify-content: center;
    }
}
</style>
