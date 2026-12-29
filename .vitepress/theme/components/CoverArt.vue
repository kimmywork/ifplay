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
.cover-spy { background: radial-gradient(circle at 80% 15%, rgba(110, 175, 220, 0.18), transparent 60%), #101822; }
.cover-spy .cover-glyph { color: #8fc7f0; }
.cover-amber { background: linear-gradient(150deg, #261d10, #16130e); }
.cover-amber .cover-glyph { color: #f0b95e; }
.cover-prism { background: linear-gradient(135deg, rgba(139, 227, 168, 0.14), rgba(186, 130, 235, 0.16), rgba(235, 178, 110, 0.14)), #151923; }
.cover-prism .cover-glyph { color: #d7aef5; }
.cover-sea { background: radial-gradient(circle at 20% 80%, rgba(88, 186, 210, 0.2), transparent 65%), #0e1c22; }
.cover-sea .cover-glyph { color: #85d8ea; }
.cover-wizard { background: radial-gradient(circle at 75% 25%, rgba(169, 118, 238, 0.2), transparent 60%), #191426; }
.cover-wizard .cover-glyph { color: #c9a2ff; }
.cover-gostak { background: linear-gradient(155deg, #202414, #12150d); }
.cover-gostak .cover-glyph { color: #d2e27d; }
.cover-crimson { background: radial-gradient(circle at 30% 25%, rgba(232, 104, 102, 0.18), transparent 60%), #1f1215; }
.cover-crimson .cover-glyph { color: #f39490; }
.cover-space { background: radial-gradient(circle at 80% 20%, rgba(115, 135, 245, 0.2), transparent 55%), #101322; }
.cover-space .cover-glyph { color: #9fb1ff; }
.cover-rose { background: linear-gradient(160deg, #241522, #151015); }
.cover-rose .cover-glyph { color: #efa6d0; }
.cover-terminal { background: radial-gradient(circle at 20% 20%, rgba(139, 227, 168, 0.14), transparent 60%), #0b110e; }
.cover-road { background: linear-gradient(150deg, #1f221b, #111310); }
.cover-court { background: radial-gradient(circle at 75% 30%, rgba(232, 192, 104, 0.16), transparent 60%), #1e1911; }
.cover-court .cover-glyph { color: #f0cc7e; }
.cover-shadow { background: radial-gradient(circle at 30% 30%, rgba(126, 144, 160, 0.14), transparent 60%), #101316; }
.cover-dream { background: radial-gradient(circle at 70% 25%, rgba(139, 227, 168, 0.12), rgba(160, 130, 230, 0.16), transparent 70%), #141722; }
.cover-dream .cover-glyph { color: #b7d9ff; }
.cover-lagoon { background: radial-gradient(circle at 25% 70%, rgba(68, 198, 190, 0.2), transparent 60%), #0e1d1f; }
.cover-lagoon .cover-glyph { color: #7fe4dc; }
.cover-noir { background: linear-gradient(160deg, #1b1e20, #0e1012); }
.cover-noir .cover-glyph { color: #e2c792; }
</style>
