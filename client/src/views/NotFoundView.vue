<script setup>
import { RouterLink, useRouter } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'

const router = useRouter()
</script>

<template>
    <main class="not-found">
        <span class="code mono">Erreur 404</span>
        <p class="big">404</p>
        <h1>Page introuvable</h1>
        <p class="text">Cette page n'existe pas ou a été déplacée. Vérifie l'adresse, ou retourne à l'accueil.</p>

        <div class="actions">
            <button class="outline" @click="router.back()">
                <ArrowLeft :size="16" />
                Page précédente
            </button>
            <RouterLink to="/" class="primary">Retour à l'accueil</RouterLink>
        </div>
    </main>
</template>

<style scoped>
/* centered in the space under the header */
.not-found {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-md);
    min-height: calc(100vh - 57px);
    padding: var(--space-xl) var(--space-lg) 80px;
    text-align: center;
}

.code {
    padding: 4px 12px;
    border-radius: var(--radius-full);
    background: var(--primary-subtle);
    color: var(--primary-subtle-foreground);
    font-size: 13px;
    font-weight: 500;
}

.big {
    font-size: 120px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.05em;
    color: var(--primary);
}

.text {
    max-width: 440px;
    font-size: 18px;
    color: var(--muted-foreground);
}

.actions {
    display: flex;
    gap: 12px;
    margin-top: var(--space-sm);
}

.outline,
.primary {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 40px;
    padding: 0 var(--space-lg);
    border-radius: var(--radius-md);
    font-size: 14px;
    font-weight: 500;
}

.outline {
    border: 1px solid var(--border);
    background: var(--background);
    box-shadow: var(--shadow-xs);
}

.outline:hover {
    background: var(--accent);
}

.primary {
    background: var(--primary);
    color: var(--primary-foreground);
}

.primary:hover {
    background: color-mix(in srgb, var(--primary) 90%, black);
}

/* mobile: buttons stacked, main one on top */
@media (max-width: 640px) {
    .big {
        font-size: 88px;
    }

    .text {
        font-size: 16px;
    }

    .actions {
        flex-direction: column-reverse;
        width: 100%;
    }

    .outline,
    .primary {
        height: 44px;
    }
}
</style>
