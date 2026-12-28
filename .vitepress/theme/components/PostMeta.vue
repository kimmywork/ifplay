<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { useLocale } from '../i18n'

const { frontmatter, page } = useData()
const { lp, pick } = useLocale()
const isNote = computed(() => /(^|\/)notes\/[^/]+\.md$/.test(page.value.filePath || '') && !page.value.filePath?.endsWith('notes/index.md'))
const tags = computed(() => (Array.isArray(frontmatter.value.tags) ? frontmatter.value.tags : []))
const dateStr = computed(() => {
  const d = frontmatter.value.date
  if (!d) return ''
  if (typeof d === 'string') return d.slice(0, 10)
  return String(d).slice(0, 10)
})
</script>

<template>
  <div v-if="isNote" class="post-meta">
    <a class="back-link if-mono" :href="lp('/notes/')">{{ pick('← 返回全部笔记', '← Back to all notes') }}</a>
    <div class="meta-row">
      <span v-if="dateStr" class="if-mono date-text">{{ dateStr }}</span>
      <span v-if="frontmatter.category" class="if-pill if-pill-green">{{ frontmatter.category }}</span>
      <span v-for="t in tags" :key="t" class="if-pill">#{{ t }}</span>
    </div>
  </div>
</template>

<style scoped>
.post-meta { margin-bottom: 22px; padding-bottom: 18px; border-bottom: 1px solid var(--if-line); }
.back-link { display: inline-block; font-size: 11px; color: var(--if-muted); letter-spacing: 0.06em; margin-bottom: 10px; }
.back-link:hover { color: var(--if-brand); }
.meta-row { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.date-text { font-size: 12px; color: var(--if-amber); margin-right: 6px; }
</style>
