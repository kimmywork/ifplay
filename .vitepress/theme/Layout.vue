<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import PostMeta from './components/PostMeta.vue'
import NotFoundPage from './components/NotFoundPage.vue'
</script>

<template>
  <DefaultTheme.Layout>
    <template #doc-before>
      <PostMeta />
    </template>
    <template #not-found>
      <NotFoundPage />
    </template>
  </DefaultTheme.Layout>
</template>
