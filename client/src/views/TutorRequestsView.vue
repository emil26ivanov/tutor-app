<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { Check, X } from 'lucide-vue-next'
import { getMyBookings, acceptBooking, declineBooking } from '@/js/api'
import BookingCard from '@/components/BookingCard.vue'

const bookings = ref([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
    try {
        bookings.value = await getMyBookings()
    } catch (e) {
        error.value = 'Impossible de charger les demandes. Réessaie plus tard.'
    } finally {
        loading.value = false
    }
})

const pending = computed(() => bookings.value.filter(b => b.status === 'pending'))
const handled = computed(() => bookings.value.filter(b => b.status !== 'pending'))

async function accept(booking) {
    try {
        await acceptBooking(booking.id)
        booking.status = 'accepted'
    } catch (e) {
        alert("Impossible d'accepter cette demande. Réessaie plus tard.")
    }
}

async function decline(booking) {
    try {
        await declineBooking(booking.id)
        booking.status = 'declined'
    } catch (e) {
        alert('Impossible de refuser cette demande. Réessaie plus tard.')
    }
}
</script>

<template>
    <main class="container">
        <header class="page-header">
            <h1>Demandes de réservation</h1>
            <p>Accepte ou refuse les demandes de tes élèves.</p>
        </header>

        <p v-if="loading" class="message">Chargement…</p>
        <p v-else-if="error" class="message error">{{ error }}</p>

        <!-- no bookings at all -->
        <div v-else-if="bookings.length === 0" class="empty">
            <h3>Aucune demande</h3>
            <p>Ajoute des créneaux libres pour que les élèves puissent réserver.</p>
            <RouterLink to="/tutor/availabilities" class="primary">Gérer mes disponibilités</RouterLink>
        </div>

        <template v-else>
            <!-- waiting for an answer -->
            <section class="group">
                <h2>En attente <span>{{ pending.length }}</span></h2>

                <p v-if="pending.length === 0" class="message">Aucune demande en attente.</p>

                <BookingCard
                    v-for="booking in pending"
                    :key="booking.id"
                    :booking="booking"
                    person-prefix="Élève :"
                >
                    <button class="outline small" @click="decline(booking)">
                        <X :size="16" />
                        Refuser
                    </button>
                    <button class="primary small" @click="accept(booking)">
                        <Check :size="16" />
                        Accepter
                    </button>
                </BookingCard>
            </section>

            <!-- accepted, declined, cancelled -->
            <section v-if="handled.length > 0" class="group">
                <h2>Traitées <span>{{ handled.length }}</span></h2>

                <BookingCard
                    v-for="booking in handled"
                    :key="booking.id"
                    :booking="booking"
                    person-prefix="Élève :"
                />
            </section>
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

/* "En attente" / "Traitées" lists */
.group {
    display: flex;
    flex-direction: column;
    gap: var(--space-md);
}

.group h2 {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    font-size: 18px;
    line-height: 28px;
}

/* count next to the title */
.group h2 span {
    padding: 0 var(--space-sm);
    border-radius: var(--radius-full);
    background: var(--secondary);
    font-size: 12px;
    font-weight: 500;
    line-height: 20px;
}

@media (max-width: 640px) {
    .outline,
    .primary {
        flex: 1;
        justify-content: center;
        padding: 12px;
    }
}
</style>
