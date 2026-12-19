<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { X } from 'lucide-vue-next'
import { getMyBookings, cancelBooking } from '@/js/api'
import BookingCard from '@/components/BookingCard.vue'

const bookings = ref([])
const loading = ref(true)
const error = ref('')

//load my bookings when the page opens
onMounted(async () => {
    try {
        bookings.value = await getMyBookings()
    } catch (e) {
        error.value = 'Impossible de charger tes réservations. Réessaie plus tard.'
    } finally {
        loading.value = false
    }
})

//the server only lets you cancel pending or accepted bookings
function canCancel(booking) {
    return booking.status === 'pending' || booking.status === 'accepted'
}

async function cancel(booking) {
    //ask first (destructive action)
    if (!confirm(`Annuler ta réservation en ${booking.subject} ?`)) return

    try {
        await cancelBooking(booking.id)
        //update the card without reloading the list
        booking.status = 'cancelled'
    } catch (e) {
        alert("Impossible d'annuler cette réservation. Réessaie plus tard.")
    }
}
</script>

<template>
    <main class="container">
        <header class="page-header">
            <h1>Mes réservations</h1>
            <p>Tes demandes de séances et leur statut.</p>
        </header>

        <p v-if="loading" class="message">Chargement…</p>
        <p v-else-if="error" class="message error">{{ error }}</p>

        <!-- no bookings yet -->
        <div v-else-if="bookings.length === 0" class="empty">
            <h3>Aucune réservation</h3>
            <p>Choisis une matière et un tuteur pour réserver ta première séance.</p>
            <RouterLink to="/subjects" class="primary">Voir les matières</RouterLink>
        </div>

        <div v-else class="list">
            <BookingCard v-for="booking in bookings" :key="booking.id" :booking="booking">
                <button v-if="canCancel(booking)" class="outline" @click="cancel(booking)">
                    <X :size="16" />
                    Annuler la réservation
                </button>
            </BookingCard>
        </div>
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

.list {
    display: flex;
    flex-direction: column;
    gap: var(--space-md);
}

/* white button with a border */
.outline {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--background);
    box-shadow: var(--shadow-xs);
    font-size: 14px;
    font-weight: 500;
}

.outline:hover {
    background: var(--accent);
}

/* loading, error */
.message {
    color: var(--muted-foreground);
}

.message.error {
    color: var(--destructive-text);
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

.primary {
    margin-top: var(--space-sm);
    padding: 8px var(--space-md);
    border-radius: var(--radius-md);
    background: var(--primary);
    color: var(--primary-foreground);
    font-size: 14px;
    font-weight: 500;
}

@media (max-width: 640px) {
    .page-header h1 {
        font-size: 30px;
        line-height: 36px;
    }

    .outline {
        flex: 1;
        justify-content: center;
        padding: 12px;
    }
}
</style>
