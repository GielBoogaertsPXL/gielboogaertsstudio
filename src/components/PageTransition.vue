<script setup>
import { useTransitionStore } from '@/stores/useTransitionStore'

const transitionStore = useTransitionStore()
</script>

<template>
  <div
      class="page-transition"
      :class="transitionStore.phase"
      aria-hidden="true"
  />
</template>


<style scoped>
.page-transition {
  position: fixed;
  inset: 0;
  background: #000;
  z-index: 9999;

  transform: translateY(-100%);
  pointer-events: none;
}

.page-transition.cover,
.page-transition.reveal {
  will-change: transform;
}

.page-transition.cover {
  transform: translateY(0);
  pointer-events: auto;

  transition: transform 0.5s
  cubic-bezier(0.76, 0, 0.24, 1);
}

.page-transition.reveal {
  transform: translateY(100%);
  pointer-events: auto;

  transition: transform 0.5s
  cubic-bezier(0.76, 0, 0.24, 1);
}

.page-transition.idle {
  transform: translateY(-100%);
  transition: none;
  will-change: auto;
}

@media (prefers-reduced-motion: reduce) {
  .page-transition {
    display: none;
  }
}
</style>
