<script setup lang="ts">
import type { Game } from '@data/games'

defineProps<{ game: Game }>()
</script>

<template>
  <div
    class="cover"
    :class="`cover-${game.cover || 'plain'}`"
  >
    <div class="cover-top">
      <span>{{ game.fmt.toUpperCase() }} · {{ game.ver }}</span>
      <span>{{ game.year }}</span>
    </div>

    <div v-if="game.id === 'monkey'" class="cover-art">
      <div class="cover-glyph amber">C O U N T E R F E I T</div>
      <div class="cover-title">
        <span class="strike">M</span><span class="patch">H</span>ONKEY
      </div>
      <div class="cover-sub">GLULX · A STORY ABOUT LETTERS</div>
    </div>

    <div v-else class="cover-art">
      <div class="cover-glyph">{{ game.glyph || '> PLAY' }}</div>
      <div class="cover-title" :class="{ small: game.short.length > 14 }">{{ game.short.toUpperCase() }}</div>
      <div class="cover-sub">{{ game.coverSub || game.author.toUpperCase() }}</div>
    </div>

    <pre class="cover-ascii">┌─┬─┐ ┌─┐
│ │ └─┼┼┤ +
└─┘   └─┘</pre>
  </div>
</template>

<style scoped>
.cover {
  height: 205px;
  position: relative;
  overflow: hidden;
  padding: 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-bottom: 1px solid var(--if-line);
  background: #121a15;
  color: #e8efe9;
}
.cover::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(145deg, transparent 45%, rgba(0, 0, 0, 0.24));
}
.cover-top {
  display: flex; justify-content: space-between; align-items: center;
  position: relative; z-index: 2;
  font-family: var(--vp-font-family-mono); font-size: 10.5px; letter-spacing: 0.08em;
  color: rgba(232, 239, 233, 0.66);
}
.cover-art { position: relative; z-index: 2; }
.cover-glyph { font-family: var(--vp-font-family-mono); font-size: 11.5px; color: #8be3a8; margin-bottom: 9px; }
.cover-title {
  font-family: "Noto Serif SC", Georgia, serif;
  font-size: 29px; font-weight: 800; line-height: 1.1; letter-spacing: 0.02em;
}
.cover-title.small { font-size: 23px; }
.cover-sub { font-family: var(--vp-font-family-mono); font-size: 10px; color: rgba(232, 239, 233, 0.64); margin-top: 8px; line-height: 1.4; }
.cover-ascii {
  position: absolute; right: -4px; bottom: 4px; margin: 0;
  font-family: var(--vp-font-family-mono); font-size: 11px; line-height: 1.2;
  color: rgba(139, 227, 168, 0.15); pointer-events: none; user-select: none;
}
.cover-zork { background: radial-gradient(circle at 75% 30%, rgba(139, 227, 168, 0.14), transparent 55%), #111c15; }
.cover-monkey { background: linear-gradient(135deg, #211d13 0%, #181811 100%); }
.cover-monkey .amber { color: #e6b86e; }
.cover-monkey .strike { text-decoration: line-through; text-decoration-color: #e6b86e; text-decoration-thickness: 3px; opacity: 0.45; }
.cover-monkey .patch { color: #e6b86e; display: inline-block; transform: rotate(-7deg) translateY(-1px); }
.cover-anchor { background: radial-gradient(circle at 50% 20%, rgba(213, 140, 118, 0.15), transparent 60%), #1a1314; }
.cover-anchor .cover-title { font-size: 27px; letter-spacing: 0.08em; color: #f0dfd9; }
.cover-galatea { background: radial-gradient(circle at 30% 30%, rgba(196, 211, 232, 0.14), transparent 60%), #141923; }
.cover-galatea .cover-title { font-style: italic; font-weight: 600; color: #e6ecf7; font-size: 30px; }
.cover-plain { background: linear-gradient(160deg, #17221c, #111713); }
</style>
