<script setup>
import { useI18n } from 'vue-i18n'
import { useSeoMeta } from '@unhead/vue'

const { t } = useI18n()

useSeoMeta({
  title: 'Not Found',
  description: 'The requested page could not be found.',
  robots: 'noindex, follow'
})
</script>
<template>
  <main>
    <h1>{{ t('notFound.title') }}</h1>
    <section>
      <p>{{ t('notFound.message') }}</p>
      <RouterLink
          class="no-underline"
          :to="{
    name: 'home',
    params: { lang: $route.params.lang || 'en' }
  }"
      >
        {{ t('notFound.button') }}
      </RouterLink>    </section>
  </main>
</template>

<style scoped>
main {
  flex: 1;
  display: flex;
  flex-direction: column;
}

section {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  width: 100%;
  flex: 1;
  padding: 1rem 0;
  margin-bottom: -10rem;
}

h1 {
  font: var(--headline);
  color: var(--primary-color);
  padding-left: 1rem;
  margin-top: 0.5rem;
  width: 80%;
}

p {
  font: var(--header-2);
  color: var(--dark-color);
  width: 65%;
}
</style>