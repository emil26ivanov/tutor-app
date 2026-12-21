<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import { getTutorsBySubject } from '@/js/api'
import TutorCard from '@/components/TutorCard.vue'

const props = defineProps({
    id: { type: String, required: true }
})

const tutors = ref([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
    try {
        //tutors who teach this subject
        tutors.value = await getTutorsBySubject(props.id)
    } catch (e) {
        error.value = 'Impossible de charger les tuteurs. Réessaie plus tard.'
    } finally {
        loading.value = false
    }
})
</script>

<template>
    <main class="container">
        <header class="page-header">
            <RouterLink to="/subjects" class="back">
                <ArrowLeft :size="16" />
                Toutes les matières
            </RouterLink>
            <h1>Tuteurs disponibles</h1>
            <p v-if="!loading && !error">
                {{ tutors.length }} {{ tutors.length > 1 ? 'tuteurs disponibles' : 'tuteur disponible' }}
            </p>
        </header>

        <p v-if="loading" class="message">Chargement…</p>
        <p v-else-if="error" class="message error">{{ error }}</p>

        <!-- nobody teaches this subject -->
        <div v-else-if="tutors.length === 0" class="empty">
            <h3>Aucun tuteur pour l'instant</h3>
            <p>Personne n'enseigne encore cette matière. Reviens plus tard ou choisis une autre matière.</p>
            <RouterLink to="/subjects" class="primary">Voir les autres matières</RouterLink>
        </div>

        <div v-else class="list">
            <TutorCard v-for="tutor in tutors" :key="tutor.id" :tutor="tutor" :subject-id="id" />
        </div>
    </main>
</template>

<style scoped>
/* back link stays on the left */
.page-header {
    align-items: flex-start;
}

.container {
    display: flex;
    flex-direction: column;
    gap: var(--space-xl);
    max-width: 800px;
}

.back {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: var(--space-sm);
    font-size: 14px;
    font-weight: 500;
    color: var(--muted-foreground);
}

.back:hover {
    color: var(--foreground);
}

.list {
    display: flex;
    flex-direction: column;
    gap: var(--space-md);
}
</style>
