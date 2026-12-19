<script setup>
import { Calendar, Clock, MessageSquare } from 'lucide-vue-next'
import { formatDay, formatTime } from '@/js/format'
import StatusBadge from '@/components/StatusBadge.vue'

//booking from /me/bookings:
//{ id, status, message, start_at, end_at, subject, first_name, last_name }
//first_name/last_name = the tutor (student page) or the student (tutor page)
defineProps({
    booking: { type: Object, required: true },
    //text before the name: "avec" for a student, "" for a tutor
    personPrefix: { type: String, default: 'avec' }
})
</script>

<template>
    <article class="card">
        <!-- subject + status -->
        <div class="top">
            <div>
                <h3>{{ booking.subject }}</h3>
                <p class="person">{{ personPrefix }} {{ booking.first_name }} {{ booking.last_name }}</p>
            </div>
            <StatusBadge :status="booking.status" />
        </div>

        <!-- date + time -->
        <div class="when">
            <span>
                <Calendar :size="16" />
                {{ formatDay(booking.start_at) }}
            </span>
            <span class="mono">
                <Clock :size="16" />
                {{ formatTime(booking.start_at) }} – {{ formatTime(booking.end_at) }}
            </span>
        </div>

        <!-- message from the student (optional) -->
        <p v-if="booking.message" class="message">
            <MessageSquare :size="16" />
            « {{ booking.message }} »
        </p>

        <!-- buttons from the page that uses the card (cancel, accept...) -->
        <div v-if="$slots.default" class="actions">
            <slot />
        </div>
    </article>
</template>

<style scoped>
.card {
    display: flex;
    flex-direction: column;
    gap: var(--space-md);
    padding: 20px var(--space-lg);
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: var(--radius-xl);
    box-shadow: var(--shadow-sm);
}

.top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
}

h3 {
    font-size: 16px;
    line-height: 20px;
}

.person {
    margin-top: 4px;
    font-size: 14px;
    color: var(--muted-foreground);
}

.when {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-md);
    font-size: 14px;
    font-weight: 500;
}

.when span {
    display: flex;
    align-items: center;
    gap: 6px;
}

.when svg,
.message svg {
    flex-shrink: 0;
    color: var(--muted-foreground);
}

.message {
    display: flex;
    gap: var(--space-sm);
    padding: 10px 12px;
    border-radius: var(--radius-md);
    background: var(--muted);
    font-size: 14px;
    color: var(--muted-foreground);
}

/* buttons at the bottom right, on a grey band */
.actions {
    display: flex;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: var(--space-sm);
    margin: 0 calc(-1 * var(--space-lg)) -20px;
    padding: 12px var(--space-lg);
    border-top: 1px solid var(--border);
    border-radius: 0 0 var(--radius-xl) var(--radius-xl);
    background: var(--muted);
}
</style>
