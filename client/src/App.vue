<script setup>
import { RouterLink, RouterView, useRoute } from 'vue-router';
import SiteHeader from '@/components/SiteHeader.vue';

const route = useRoute();
</script>

<template>
  <SiteHeader v-if="!route.meta.hideHeader" />
  <RouterView />
</template>

<style scoped>
</style>
