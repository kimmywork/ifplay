<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import type { Game } from '@data/games'
import { findHintByGame } from '@data/games'
import CoverArt from './CoverArt.vue'
import { useLocale } from '../i18n'

const props = defineProps<{ game: Game }>()
const { isEn, lp, pick } = useLocale()
const showDetail = ref(false)
const playUrl = computed(() => lp(`/play/?game=${props.game.id}`))
const fileUrl = computed(() => withBase(props.game.story))
const fileName = computed(() => props.game.story.split('/').pop() || '')
const hint = computed(() => findHintByGame(props.game.id))
const desc = computed(() => (isEn.value ? props.game.descEn || props.game.desc : props.game.desc))
const tags = computed(() => (isEn.value ? props.game.tagsEn || props.game.tags : props.game.tags))
const author = computed(() => (isEn.value ? props.game.authorEn || props.game.author : props.game.author))
const licenseNote = computed(() => (isEn.value ? props.game.licenseNoteEn || props.game.licenseNote : props.game.licenseNote))
const licBadgeClass = computed(() => {
  if (props.game.licenseKind === 'cc') return 'if-pill-green'
  if (props.game.licenseKind === 'freeware') return 'if-pill-amber'
  return ''
})

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') showDetail.value = false
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <article class="game-card">
    <a :href="playUrl" class="cover-link" :title="pick(`在线游玩 ${game.short}`, `Play ${game.short}`)">
      <CoverArt :game="game" />
    </a>
    <div class="game-body">
      <div class="game-meta">
        <span class="if-pill if-pill-green">{{ game.ver }}</span>
        <span v-if="game.license" class="if-pill license-pill" :class="licBadgeClass">{{ game.license }}</span>
        <span class="if-mono muted-meta">{{ game.year }} · {{ game.fmt }}</span>
      </div>
      <h3 class="game-title">{{ game.title }}</h3>
      <p class="game-desc">{{ desc }}</p>
      <div class="game-actions">
        <a class="if-btn if-btn-primary if-btn-sm" :href="playUrl">▶ {{ pick('在线游玩', 'Play online') }}</a>
        <button type="button" class="if-btn if-btn-secondary if-btn-sm" @click="showDetail = true">{{ pick('详情', 'Details') }}</button>
        <span style="flex:1"></span>
        <a class="if-btn if-btn-ghost if-btn-sm if-mono dl-btn" :href="fileUrl" :download="fileName" :title="pick('下载故事文件', 'Download story file')" :aria-label="pick('下载故事文件', 'Download story file')">↓</a>
      </div>
    </div>

    <Teleport to="body">
      <div v-if="showDetail" class="modal-mask" @click.self="showDetail = false">
        <div class="modal" role="dialog" aria-modal="true" :aria-label="game.title">
          <div class="modal-head">
            <h2>{{ game.title }}</h2>
            <button type="button" class="modal-close" aria-label="Close" @click="showDetail = false">×</button>
          </div>
          <div class="modal-body">
            <CoverArt :game="game" style="border-radius:10px;border:1px solid var(--if-line);margin-bottom:18px;" />
            <p class="detail-desc">{{ desc }}</p>
            <div class="tag-row">
              <span v-for="t in tags" :key="t" class="if-pill">#{{ t }}</span>
            </div>
            <table class="meta-table">
              <tbody>
                <tr><td>AUTHOR</td><td>{{ author }}</td></tr>
                <tr><td>YEAR</td><td>{{ game.year }}<template v-if="game.time"> · {{ pick('参考时长', 'Est. time') }} {{ game.time }}</template></td></tr>
                <tr><td>FORMAT</td><td>{{ game.fmt }} · {{ game.ver }} · {{ game.serial }}</td></tr>
                <tr>
                  <td>LICENSE</td>
                  <td>
                    <span class="if-pill license-pill" :class="licBadgeClass">{{ game.license || 'Unspecified' }}</span>
                    <a :href="lp('/legal/#licenses')" class="if-green lic-more">{{ pick('详情', 'Details') }} →</a>
                  </td>
                </tr>
                <tr>
                  <td>LINKS</td>
                  <td class="source-links">
                    <a v-if="game.ifdb" :href="game.ifdb" target="_blank" rel="noopener">IFDB ↗</a>
                    <a v-if="game.sourceUrl" :href="game.sourceUrl" target="_blank" rel="noopener">{{ pick('下载来源 ↗', 'Source ↗') }}</a>
                    <a v-if="game.license && game.license.startsWith('CC ')" href="https://creativecommons.org/licenses/" target="_blank" rel="noopener">Creative Commons ↗</a>
                  </td>
                </tr>
                <tr><td>STORY FILE</td><td class="if-mono small-cell">{{ game.story }}</td></tr>
                <tr v-if="hint"><td>INVISICLUES</td><td><a :href="lp(`/play/?hint=${hint.id}`)" class="if-green">{{ pick('在线打开官方提示程序 →', 'Open official hints online →') }}</a></td></tr>
              </tbody>
            </table>
            <p v-if="licenseNote" class="license-note">{{ licenseNote }}</p>
            <p v-if="game.v6" class="v6-note">
              {{ pick('这是 V6 图形版 Blorb。浏览器内解释器对 V6 图形的支持有限；如画面异常，建议下载故事文件后用 Frotz 或 Lectrote 运行。', 'This is a V6 graphical Blorb file. Browser V6 graphics support is limited; download the story file and run it in Frotz or Lectrote for full graphics.') }}
            </p>
            <div class="modal-actions">
              <a class="if-btn if-btn-primary" :href="playUrl">▶ {{ pick('在线游玩', 'Play online') }}</a>
              <a class="if-btn if-btn-secondary" :href="fileUrl" :download="fileName">↓ {{ pick('下载故事文件', 'Download story file') }}</a>
              <a v-if="game.manual" class="if-btn if-btn-secondary" :href="withBase(game.manual)" target="_blank" rel="noopener">{{ pick('说明书 PDF', 'Manual PDF') }}</a>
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
  overflow: hidden; display: flex; flex-direction: column; min-width: 0;
  transition: transform .2s ease, border-color .2s ease, box-shadow .2s ease;
}
.game-card:hover { transform: translateY(-3px); border-color: var(--if-brand); box-shadow: var(--if-shadow); }
.cover-link { display: block; color: inherit; }
.game-body { padding: 16px 18px 18px; display: flex; flex-direction: column; flex: 1; }
.game-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
.muted-meta { font-size: 11px; color: var(--if-muted); }
.game-title { font-family: "Noto Serif SC", Georgia, serif; font-size: 17.5px; font-weight: 700; margin: 0 0 7px; line-height: 1.4; color: var(--if-text); overflow-wrap: break-word; }
.game-desc { font-size: 13px; color: var(--if-muted); line-height: 1.68; margin: 0 0 15px; flex: 1; }
.game-actions { display: flex; align-items: center; gap: 8px; padding-top: 12px; border-top: 1px solid var(--if-line); flex-wrap: wrap; }
.dl-btn { min-width: 32px; }

.modal-mask {
  position: fixed; inset: 0; background: rgba(5, 10, 7, 0.68); backdrop-filter: blur(5px);
  z-index: 300; display: flex; align-items: center; justify-content: center; padding: 16px;
}
.modal {
  background: var(--if-bg); border: 1px solid var(--if-line-strong); border-radius: 16px;
  max-width: 620px; width: 100%; max-height: 90vh; max-height: 90dvh; overflow-y: auto; box-shadow: var(--if-shadow);
}
.modal-head {
  display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 18px 24px;
  border-bottom: 1px solid var(--if-line); position: sticky; top: 0; background: var(--if-bg); z-index: 2;
}
.modal-head h2 { margin: 0; font-family: "Noto Serif SC", serif; font-size: 20px; color: var(--if-text); line-height: 1.35; }
.modal-close { background: var(--if-surface); border: 1px solid var(--if-line); color: var(--if-text); width: 34px; height: 34px; border-radius: 7px; font-size: 18px; cursor: pointer; flex-shrink: 0; }
.modal-body { padding: 22px 24px 28px; }
.detail-desc { color: var(--if-text-soft); font-size: 14px; margin: 0 0 12px; }
.tag-row { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 18px; }
.meta-table { width: 100%; font-size: 12.5px; border-collapse: collapse; }
.meta-table td { padding: 7px 0; border-bottom: 1px solid var(--if-line); vertical-align: top; color: var(--if-text-soft); }
.meta-table td:first-child { color: var(--if-muted); width: 105px; font-family: var(--vp-font-family-mono); font-size: 11px; }
.small-cell { font-size: 11px; word-break: break-all; }
.v6-note { font-size: 12.5px; color: var(--if-amber); background: var(--if-amber-soft); padding: 10px 12px; border-radius: 8px; margin-top: 14px; }
.modal-actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 20px; }
.license-pill { font-size: 10.5px; }
.lic-more { font-size: 11.5px; margin-left: 8px; white-space: nowrap; }
.source-links { display: flex; flex-wrap: wrap; gap: 6px 16px; }
.source-links a { color: var(--if-brand); font-size: 12px; white-space: nowrap; }
.license-note { font-size: 12px; line-height: 1.7; color: var(--if-muted); background: var(--if-surface); border: 1px solid var(--if-line); border-radius: 8px; padding: 10px 12px; margin: 14px 0 0; }

@media (max-width: 640px) {
  .modal-head { padding: 14px 16px; }
  .modal-head h2 { font-size: 17px; }
  .modal-body { padding: 16px; }
  .modal-actions .if-btn { width: 100%; }
}
</style>
