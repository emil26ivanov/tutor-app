<script setup>
import { RouterLink } from 'vue-router'
import { BookOpen, ArrowRight } from 'lucide-vue-next'

//the subject to show: { id, name }
defineProps({
    subject: { type: Object, required: true }
})
</script>

<template>
    <RouterLink :to="`/subjects/${subject.id}`" class="card">
        <div class="icon-tile">
            <BookOpen :size="22" />
        </div>

        <h3>{{ subject.name }}</h3>

        <span class="more">
            Voir les tuteurs
            <ArrowRight :size="16" />
        </span>
    </RouterLink>
</template>

<style scoped>
.card {
    display: flex;
    flex-direction: column;
    gap: var(--space-md);
    padding: var(--space-lg);
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: var(--radius-xl);
    box-shadow: var(--shadow-sm);
    transition: box-shadow 0.15s;
}

.card:hover {
    box-shadow: var(--shadow-lg);
}

/* blue square with the icon */
.icon-tile {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border-radius: var(--radius-md);
    background: var(--primary-subtle);
    color: var(--primary);
}

h3 {
    font-size: 18px;
    line-height: 28px;
}

.more {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    font-weight: 500;
    color: var(--primary);
}
</style>
