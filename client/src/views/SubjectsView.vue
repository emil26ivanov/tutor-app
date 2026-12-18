<script setup>
import { ref, onMounted } from 'vue'
import { getSubjects } from '@/js/api'
import SubjectCard from '@/components/SubjectCard.vue'

const subjects = ref([])
const loading = ref(true)
const error = ref('')

//load the subjects when the page opens
onMounted(async () => {
    try {
        subjects.value = await getSubjects()
    } catch (e) {
        error.value = 'Impossible de charger les matières. Réessaie plus tard.'
    } finally {
        loading.value = false
    }
})
</script>

<template>
    <main class="container">
        <!-- blue banner -->
        <section class="hero">
            <h1>Trouve ton tuteur</h1>
            <p>Choisis une matière pour voir les tuteurs, puis réserve un créneau libre.</p>
        </section>

        <!-- title + count -->
        <div class="section-title">
            <h2>Matières</h2>
            <span v-if="!loading && !error">{{ subjects.length }} matières</span>
        </div>

        <p v-if="loading" class="message">Chargement…</p>
        <p v-else-if="error" class="message error">{{ error }}</p>
        <p v-else-if="subjects.length === 0" class="message">Aucune matière pour l'instant.</p>

        <!-- subject cards -->
        <div v-else class="grid">
            <SubjectCard v-for="subject in subjects" :key="subject.id" :subject="subject" />
        </div>
    </main>
</template>

<style scoped>
.container {
    display: flex;
    flex-direction: column;
    gap: var(--space-xl);
}

/* blue banner */
.hero {
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
    padding: 44px var(--space-2xl);
    border-radius: var(--radius-xl);
    background: var(--primary);
    color: var(--primary-foreground);
}

.hero h1 {
    font-size: 48px;
    line-height: 52px;
    letter-spacing: -0.03em;
}

.hero p {
    font-size: 18px;
    line-height: 28px;
    opacity: 0.85;
}

/* "Matières" + count */
.section-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: calc(var(--space-md) - var(--space-xl));
}

.section-title h2 {
    font-size: 20px;
    line-height: 28px;
}

.section-title span {
    font-size: 14px;
    color: var(--muted-foreground);
}

/* 3 cards per row */
.grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--space-lg);
}

/* loading, error, empty */
.message {
    color: var(--muted-foreground);
}

.message.error {
    color: var(--destructive-text);
}

/* mobile: 1 card per row, smaller banner */
@media (max-width: 760px) {
    .hero {
        padding: var(--space-lg) 20px;
    }

    .hero h1 {
        font-size: 30px;
        line-height: 36px;
    }

    .hero p {
        font-size: 16px;
        line-height: 24px;
    }

    .grid {
        grid-template-columns: 1fr;
    }
}
</style>
