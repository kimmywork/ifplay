<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import type { Game } from '@data/games'
import { findHintByGame } from '@data/games'
import CoverArt from './CoverArt.vue'

const props = defineProps<{ game: Game }>()
const showDetail = ref(false)
const playUrl = computed(() => withBase(`/play/?game=${props.game.id}`))
const fileUrl = computed(() => withBase(props.game.story))
const fileName = computed(() => props.game.story.split('/').pop() || '')
const hint = computed(() => findHintByGame(props.game.id))

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') showDetail.value = false
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <article class="game-card">
    <a :href="playUrl" class="cover-link" :title="`在线游玩 ${game.short}`">
      <CoverArt :game="game" />
    </a>
    <div class="game-body">
      <div class="game-meta">
        <span class="if-pill if-pill-green">{{ game.ver }}</span>
        <span class="if-mono muted-meta">{{ game.year }} · {{ game.fmt }}</span>
      </div>
      <h3 class="game-title">{{ game.title }}</h3>
      <p class="game-desc">{{ game.desc }}</p>
      <div class="game-actions">
        <a class="if-btn if-btn-primary if-btn-sm" :href="playUrl">▶ 在线游玩</a>
        <button type="button" class="if-btn if-btn-secondary if-btn-sm" @click="showDetail = true">详情</button>
        <span style="flex:1"></span>
        <a class="if-btn if-btn-ghost if-btn-sm if-mono" :href="fileUrl" :download="fileName" title="下载 story file">↓</a>
      </div>
    </div>

    <Teleport to="body">
      <div v-if="showDetail" class="modal-mask" @click.self="showDetail = false">
        <div class="modal" role="dialog" aria-modal="true" :aria-label="game.title">
          <div class="modal-head">
            <h2>{{ game.title }}</h2>
            <button type="button" class="modal-close" @click="showDetail = false">×</button>
          </div>
          <div class="modal-body">
            <CoverArt :game="game" style="border-radius:10px;border:1px solid var(--if-line);margin-bottom:18px;" />
            <p class="detail-desc">{{ game.desc }}</p>
            <div class="tag-row">
              <span v-for="t in game.tags" :key="t" class="if-pill">#{{ t }}</span>
            </div>
            <table class="meta-table">
              <tbody>
                <tr><td>AUTHOR</td><td>{{ game.author }}</td></tr>
                <tr><td>YEAR</td><td>{{ game.year }}</td></tr>
                <tr><td>FORMAT</td><td>{{ game.fmt }} · {{ game.ver }} · {{ game.serial }}</td></tr>
                <tr><td>STORY FILE</td><td class="if-mono small-cell">{{ game.story }}</td></tr>
                <tr v-if="hint"><td>INVISICLUES</td><td><a :href="withBase(`/play/?hint=${hint.id}`)" class="if-green">在线打开官方提示程序 →</a></td></tr>
              </tbody>
            </table>
            <p v-if="game.v6" class="v6-note">
              这是 V6 图形版 Blorb。浏览器内解释器对 V6 图形的支持有限；如画面异常，建议下载 story file 后用 Frotz 或 Lectrote 运行。
            </p>
            <div class="modal-actions">
              <a class="if-btn if-btn-primary" :href="playUrl">▶ 在线游玩</a>
              <a class="if-btn if-btn-secondary" :href="fileUrl" :download="fileName">↓ 下载故事文件</a>
              <a v-if="game.manual" class="if-btn if-btn-secondary" :href="withBase(game.manual)" target="_blank" rel="noopener">说明书 PDF</a>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </article>
</template>

<style scoped>
.game-card {
  background: var(--if-surface); border: 1px solid var(--if-line); border-radius: 13px;
  overflow: hidden; display: flex; flex-direction: column;
  transition: transform .2s ease, border-color .2s ease, box-shadow .2s ease;
}
.game-card:hover { transform: translateY(-3px); border-color: var(--if-brand); box-shadow: var(--if-shadow); }
.cover-link { display: block; color: inherit; }
.game-body { padding: 16px 18px 18px; display: flex; flex-direction: column; flex: 1; }
.game-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
.muted-meta { font-size: 11px; color: var(--if-muted); }
.game-title { font-family: "Noto Serif SC", serif; font-size: 17.5px; font-weight: 700; margin: 0 0 7px; line-height: 1.4; color: var(--if-text); }
.game-desc { font-size: 13px; color: var(--if-muted); line-height: 1.68; margin: 0 0 15px; flex: 1; }
.game-actions { display: flex; align-items: center; gap: 8px; padding-top: 12px; border-top: 1px solid var(--if-line); }

.modal-mask {
  position: fixed; inset: 0; background: rgba(5, 10, 7, 0.68); backdrop-filter: blur(5px);
  z-index: 300; display: flex; align-items: center; justify-content: center; padding: 24px;
}
.modal {
  background: var(--if-bg); border: 1px solid var(--if-line-strong); border-radius: 16px;
  max-width: 620px; width: 100%; max-height: 90vh; overflow-y: auto; box-shadow: var(--if-shadow);
}
.modal-head {
  display: flex; align-items: center; justify-content: space-between; padding: 18px 24px;
  border-bottom: 1px solid var(--if-line); position: sticky; top: 0; background: var(--if-bg); z-index: 2;
}
.modal-head h2 { margin: 0; font-family: "Noto Serif SC", serif; font-size: 20px; color: var(--if-text); line-height: 1.35; }
.modal-close { background: var(--if-surface); border: 1px solid var(--if-line); color: var(--if-text); width: 30px; height: 30px; border-radius: 7px; font-size: 18px; cursor: pointer; flex-shrink: 0; }
.modal-body { padding: 22px 24px 28px; }
.detail-desc { color: var(--if-text-soft); font-size: 14px; margin: 0 0 12px; }
.tag-row { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 18px; }
.meta-table { width: 100%; font-size: 12.5px; border-collapse: collapse; }
.meta-table td { padding: 7px 0; border-bottom: 1px solid var(--if-line); vertical-align: top; color: var(--if-text-soft); }
.meta-table td:first-child { color: var(--if-muted); width: 105px; font-family: var(--vp-font-family-mono); font-size: 11px; }
.small-cell { font-size: 11px; word-break: break-all; }
.v6-note { font-size: 12.5px; color: var(--if-amber); background: var(--if-amber-soft); padding: 10px 12px; border-radius: 8px; margin-top: 14px; }
.modal-actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 20px; }
</style>
