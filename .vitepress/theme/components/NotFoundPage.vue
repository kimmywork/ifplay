<script setup lang="ts">
import { withBase } from 'vitepress'
</script>

<template>
  <div class="if-wrap nf-page">
    <div class="if-card nf-box">
      <div class="if-mono nf-code">404 · IT IS PITCH BLACK.</div>
      <h1>You are likely to be eaten by a grue.</h1>
      <p class="if-muted">这一页不存在——也许入口被挪到了别处，也许这条岔路本就通向黑暗。</p>
      <div class="nf-actions">
        <a class="if-btn if-btn-primary" :href="withBase('/')">回到藏书室</a>
        <a class="if-btn if-btn-secondary" :href="withBase('/games/')">去游戏库</a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.nf-page { padding: 80px 28px 110px; display: flex; justify-content: center; }
.nf-box { max-width: 680px; padding: 38px; text-align: center; border-radius: 16px; }
.nf-code { color: var(--if-amber); font-size: 13px; letter-spacing: 0.08em; }
.nf-box h1 { font-family: "Noto Serif SC", serif; font-size: 30px; margin: 16px 0 12px; color: var(--if-text); }
.nf-box p { font-size: 14px; }
.nf-actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-top: 26px; }
</style>
