<script setup lang="ts">
import { useLocale } from '../i18n'

const { lp, pick } = useLocale()
</script>

<template>
  <div class="if-wrap nf-page">
    <div class="if-card nf-box">
      <div class="if-mono nf-code">404 · IT IS PITCH BLACK.</div>
      <h1>You are likely to be eaten by a grue.</h1>
      <p class="if-muted">{{ pick('这一页不存在——也许入口被挪到了别处，也许这条岔路本就通向黑暗。', 'This page does not exist — the passage may have been rerouted, or this tunnel always led into darkness.') }}</p>
      <div class="nf-actions">
        <a class="if-btn if-btn-primary" :href="lp('/')">{{ pick('回到藏书室', 'Back to the reading room') }}</a>
        <a class="if-btn if-btn-secondary" :href="lp('/games/')">{{ pick('去游戏库', 'Browse games') }}</a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.nf-page { padding: 80px 28px 110px; display: flex; justify-content: center; }
.nf-box { max-width: 680px; padding: 38px; text-align: center; border-radius: 16px; }
.nf-code { color: var(--if-amber); font-size: 13px; letter-spacing: 0.08em; }
.nf-box h1 { font-family: "Noto Serif SC", Georgia, serif; font-size: clamp(22px, 4.5vw, 30px); margin: 16px 0 12px; color: var(--if-text); line-height: 1.3; }
.nf-box p { font-size: 14px; line-height: 1.7; }
.nf-actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-top: 26px; }

@media (max-width: 640px) {
  .nf-page { padding: 48px 18px 80px; }
  .nf-box { padding: 26px 20px; }
}
</style>
