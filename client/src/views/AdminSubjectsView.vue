<script setup>
import { ref, onMounted } from 'vue'
import { Plus, BookOpen, Pencil, Trash2 } from 'lucide-vue-next'
import { getSubjects, addSubject, updateSubject, deleteSubject } from '@/js/api'

const subjects = ref([])
const loading = ref(true)
const loadError = ref('')
const listError = ref('')

const newName = ref('')
const errors = ref({})
const error = ref('')

const editingId = ref(null)
const editName = ref('')
const editError = ref('')

onMounted(async () => {
    try {
        subjects.value = await getSubjects()
    } catch (e) {
        loadError.value = 'Impossible de charger les matières. Réessaie plus tard.'
    } finally {
        loading.value = false
    }
})

async function add() {
    errors.value = {}
    error.value = ''

    try {
        //the server sends back the new subject { id, name }
        const subject = await addSubject(newName.value)
        subjects.value.push(subject)
        newName.value = ''
    } catch (e) {
        const status = e.response?.status
        //422 = empty or too long
        if (status === 422) errors.value = e.response.data.errors
        //409 = already exists
        else if (status === 409) error.value = e.response.data.error
        else error.value = 'Une erreur est survenue. Réessaie plus tard.'
    }
}

function startEdit(subject) {
    editingId.value = subject.id
    editName.value = subject.name
    editError.value = ''
}

function cancelEdit() {
    editingId.value = null
    editError.value = ''
}

async function saveEdit(subject) {
    editError.value = ''

    try {
        const updated = await updateSubject(subject.id, editName.value)
        subject.name = updated.name
        editingId.value = null
    } catch (e) {
        const status = e.response?.status
        if (status === 422) editError.value = e.response.data.errors.name
        else if (status === 409 || status === 404) editError.value = e.response.data.error
        else editError.value = 'Une erreur est survenue. Réessaie plus tard.'
    }
}

async function remove(subject) {
    listError.value = ''
    if (!confirm(`Supprimer « ${subject.name} » ? Cette action est définitive.`)) return

    try {
        await deleteSubject(subject.id)
        subjects.value = subjects.value.filter(s => s.id !== subject.id)
    } catch (e) {
        //409 = bookings use this subject
        if (e.response?.status === 409) listError.value = `Impossible de supprimer « ${subject.name} » : ${e.response.data.error}`
        else listError.value = 'Impossible de supprimer cette matière. Réessaie plus tard.'
    }
}
</script>

<template>
    <main class="container">
        <header class="page-header">
            <h1>Gérer les matières</h1>
            <p>Ajoute, renomme ou supprime les matières offertes aux élèves.</p>
        </header>

        <!-- add a subject -->
        <form class="add" @submit.prevent="add" novalidate>
            <p v-if="error" class="alert">{{ error }}</p>

            <div class="add-row">
                <div class="field">
                    <label for="name">Nouvelle matière</label>
                    <input id="name" v-model="newName" placeholder="ex. Chimie…">
                    <p v-if="errors.name" class="field-error">{{ errors.name }}</p>
                </div>

                <button type="submit" class="primary">
                    <Plus :size="16" />
                    Ajouter la matière
                </button>
            </div>
        </form>

        <p v-if="loading" class="message">Chargement…</p>
        <p v-else-if="loadError" class="message error">{{ loadError }}</p>

        <template v-else>
            <p v-if="listError" class="alert">{{ listError }}</p>

            <!-- no subjects -->
            <div v-if="subjects.length === 0" class="empty">
                <h3>Aucune matière</h3>
                <p>Ajoute la première matière ci-dessus.</p>
            </div>

            <ul v-else class="list">
                <li v-for="subject in subjects" :key="subject.id" class="row">
                    <div class="icon-tile">
                        <BookOpen :size="16" />
                    </div>

                    <!-- editing this row -->
                    <form v-if="editingId === subject.id" class="edit" @submit.prevent="saveEdit(subject)" novalidate>
                        <div class="edit-field">
                            <input v-model="editName" aria-label="Nom de la matière">
                            <p v-if="editError" class="field-error">{{ editError }}</p>
                        </div>
                        <button type="button" class="outline" @click="cancelEdit">Annuler</button>
                        <button type="submit" class="primary small">Enregistrer</button>
                    </form>

                    <!-- normal row -->
                    <template v-else>
                        <span class="name">{{ subject.name }}</span>
                        <button class="outline" @click="startEdit(subject)">
                            <Pencil :size="16" />
                            Modifier
                        </button>
                        <button class="delete" @click="remove(subject)">
                            <Trash2 :size="16" />
                            Supprimer
                        </button>
                    </template>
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

/* button lines up with the input (under the label) */
.add-row .primary {
    margin-top: 22px;
}

/* -- BUTTONS -- */
.primary,
.outline,
.delete {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border-radius: var(--radius-md);
    font-size: 14px;
    font-weight: 500;
    white-space: nowrap;
}

.primary {
    height: 36px;
    padding: 0 var(--space-md);
    border: none;
    background: var(--primary);
    color: var(--primary-foreground);
}

.primary:hover {
    background: color-mix(in srgb, var(--primary) 90%, black);
}

.primary.small {
    height: 32px;
    padding: 0 12px;
}

.outline {
    height: 32px;
    padding: 0 12px;
    border: 1px solid var(--border);
    background: var(--background);
    box-shadow: var(--shadow-xs);
}

.outline:hover {
    background: var(--accent);
}

.delete {
    height: 32px;
    padding: 0 12px;
    border: none;
    background: transparent;
    color: var(--destructive-text);
}

.delete:hover {
    background: var(--declined-bg);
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
    flex-shrink: 0;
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

/* inline edit: input + Annuler + Enregistrer */
.edit {
    flex: 1;
    display: flex;
    align-items: flex-start;
    gap: var(--space-sm);
}

.edit-field {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.edit input {
    height: 32px;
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

    input {
        height: 44px;
        font-size: 16px;
    }

    .add-row .primary {
        margin-top: 0;
        height: 44px;
    }

    .row,
    .edit {
        flex-wrap: wrap;
    }

    .edit-field {
        flex-basis: 100%;
    }
}
</style>
