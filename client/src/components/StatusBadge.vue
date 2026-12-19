<script setup>
//booking status: pending, accepted, declined or cancelled
defineProps({
    status: { type: String, required: true }
})

//text shown for each status
const labels = {
    pending: 'En attente',
    accepted: 'Acceptée',
    declined: 'Refusée',
    cancelled: 'Annulée'
}
</script>

<template>
    <span class="badge" :class="status">
        <span class="dot"></span>
        {{ labels[status] ?? status }}
    </span>
</template>

<style scoped>
.badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 2px var(--space-sm);
    border-radius: var(--radius-full);
    font-size: 12px;
    font-weight: 500;
    white-space: nowrap;
}

/* small dot with the text color */
.dot {
    width: 6px;
    height: 6px;
    border-radius: var(--radius-full);
    background: currentColor;
}

/* colors from style.css */
.pending { background: var(--pending-bg); color: var(--pending-text); }
.accepted { background: var(--accepted-bg); color: var(--accepted-text); }
.declined { background: var(--declined-bg); color: var(--declined-text); }
.cancelled { background: var(--cancelled-bg); color: var(--cancelled-text); }
</style>
