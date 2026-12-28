<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { getNotes } from '@data/notes'
import { useLocale } from '../i18n'

const { isEn, pick } = useLocale()
const notes = computed(() => getNotes(isEn.value))
const selectedTag = ref('all')
const query = ref('')
const allTags = computed(() => ['all', ...new Set(notes.value.flatMap((p) => p.tags))])

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return notes.value.filter((p) => {
    if (selectedTag.value !== 'all' && !p.tags.includes(selectedTag.value)) return false
    if (q && !(p.title + ' ' + p.excerpt + ' ' + p.tags.join(' ')).toLowerCase().includes(q)) return false
    return true
  })
})
</script>

<template>
  <div class="if-wrap notes-page">
    <div class="if-page-head">
      <div class="if-eyebrow">NOTES &amp; RESEARCH</div>
      <h1>{{ pick('田野笔记', 'Field Notes') }}</h1>
      <p>{{ pick('叙事结构、超文本模式、角色塑造与 IF 游玩方法。每一篇都是可以独立阅读与链接的 Markdown 页面。', 'Narrative structures, hypertext patterns, character design and how to play IF. Each essay is an independent, linkable Markdown page.') }}</p>
    </div>

    <div class="if-filter-panel">
      <div class="search-row">
        <input v-model="query" class="note-search" :placeholder="pick('搜索标题或正文摘要…', 'Search titles or excerpts…')" aria-label="Search notes">
      </div>
      <div class="tag-row">
        <span class="filter-label">TAGS</span>
        <button
          v-for="t in allTags"
          :key="t"
          type="button"
          class="if-fpill"
          :class="{ active: selectedTag === t }"
          @click="selectedTag = t"
        >{{ t === 'all' ? pick('全部', 'All') : '#' + t }}</button>
      </div>
    </div>

    <div class="note-list">
      <a v-for="p in filtered" :key="p.slug" class="note-item" :href="withBase(p.path)">
        <div class="note-top">
          <span class="note-date">{{ p.date }} · {{ p.read }}</span>
          <span class="if-mono note-path">{{ p.path }}</span>
        </div>
        <h2>{{ p.title }}</h2>
        <p>{{ p.excerpt }}</p>
        <div class="tag-row"><span v-for="t in p.tags" :key="t" class="if-pill">#{{ t }}</span></div>
      </a>
      <div v-if="!filtered.length" class="empty-note if-muted">{{ pick('没有匹配标签与关键词的笔记。', 'No notes match the selected tag and search term.') }}</div>
    </div>
  </div>
</template>

<style scoped>
.notes-page { padding-bottom: 80px; }
.search-row { margin-bottom: 12px; }
.note-search {
  width: 100%; max-width: 360px; background: var(--if-bg); border: 1px solid var(--if-line-strong);
  border-radius: 8px; padding: 9px 12px; font-size: 14px; outline: none; color: var(--if-text);
}
.note-search:focus { border-color: var(--if-brand); }
.tag-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.filter-label { font-family: var(--vp-font-family-mono); font-size: 11px; color: var(--if-muted); margin-right: 4px; }
.note-list { background: var(--if-surface); border: 1px solid var(--if-line); border-radius: 14px; overflow: hidden; }
.note-item { display: block; padding: 26px 30px; border-bottom: 1px solid var(--if-line); color: var(--if-text); transition: background .15s; }
.note-item:last-child { border-bottom: 0; }
.note-item:hover { background: var(--if-surface-2); }
.note-top { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; }
.note-date { font-family: var(--vp-font-family-mono); font-size: 11.5px; color: var(--if-amber); }
.note-path { font-size: 11px; color: var(--if-muted); word-break: break-all; }
.note-item h2 { font-family: "Noto Serif SC", Georgia, serif; font-size: 22px; margin: 8px 0 10px; line-height: 1.38; letter-spacing: -0.015em; overflow-wrap: break-word; }
.note-item p { font-size: 14px; color: var(--if-muted); max-width: 840px; margin: 0 0 12px; line-height: 1.75; }
.empty-note { padding: 40px 20px; text-align: center; font-size: 14px; }

@media (max-width: 640px) {
  .note-item { padding: 20px 18px; }
  .note-item h2 { font-size: 19px; }
  .note-path { display: none; }
}
</style>
