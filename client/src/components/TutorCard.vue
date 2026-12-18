<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

//the tutor to show: { id, first_name, last_name }
//subjectId (optional): subject the student came from, to pre-select it on the profile
const props = defineProps({
    tutor: { type: Object, required: true },
    subjectId: { type: String, default: '' }
})

//"/tutors/2" or "/tutors/2?subject=1"
const profileLink = computed(() => ({
    path: `/tutors/${props.tutor.id}`,
    query: props.subjectId ? { subject: props.subjectId } : {}
}))

//"John Pork" -> "JP"
const initials = computed(() => props.tutor.first_name[0] + props.tutor.last_name[0])
</script>

<template>
    <article class="card">
        <div class="avatar">{{ initials }}</div>

        <h3>{{ tutor.first_name }} {{ tutor.last_name }}</h3>

        <RouterLink :to="profileLink" class="button">Voir le profil</RouterLink>
    </article>
</template>

<style scoped>
.card {
    display: flex;
    align-items: center;
    gap: var(--space-md);
    padding: 20px var(--space-lg);
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: var(--radius-xl);
    box-shadow: var(--shadow-sm);
}

/* circle with the initials */
.avatar {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 40px;
    height: 40px;
    border-radius: var(--radius-full);
    background: var(--primary-subtle);
    color: var(--primary-subtle-foreground);
    font-size: 14px;
    font-weight: 500;
}

/* name takes the free space, pushes the button right */
h3 {
    flex: 1;
    font-size: 16px;
    line-height: 20px;
}

/* outline button */
.button {
    padding: 8px var(--space-md);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--background);
    box-shadow: var(--shadow-xs);
    font-size: 14px;
    font-weight: 500;
    white-space: nowrap;
}

.button:hover {
    background: var(--accent);
}

/* mobile: button under the name, full width */
@media (max-width: 520px) {
    .card {
        flex-wrap: wrap;
        padding: 20px var(--space-md);
    }

    .button {
        width: 100%;
        padding: 12px;
        text-align: center;
    }
}
</style>
