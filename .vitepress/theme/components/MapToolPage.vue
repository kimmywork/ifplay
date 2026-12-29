<script setup lang="ts">
import MapTool from './MapTool.vue'
import { useLocale } from '../i18n'

const { lp, pick } = useLocale()
</script>

<template>
  <div class="maptool-page">
    <div class="if-page-head maptool-head">
      <div class="if-eyebrow">CARTOGRAPHY · MAP NOTES</div>
      <h1>{{ pick('迷宫地图与笔记工具', 'Maze Map & Notes Tool') }}</h1>
      <p>
        {{ pick(
          '边玩文字冒险边画地图。按 h j k l y u b n 在八个方向开房连线，名称取顶部输入框的值（留空自动用 Room #编号）；拖拽房间边缘或角上的圆点建立连接，点击连线可在两房之间插入新房间。',
          'Draw your map alongside any text adventure. Use h j k l y u b n to extend rooms in eight directions (names come from the input box, defaulting to Room #num). Drag edge/corner dots to connect rooms, or click a connection to insert a room in between.'
        ) }}
      </p>
      <div class="maptool-links">
        <a class="if-btn if-btn-secondary if-btn-sm" :href="lp('/play/')">▶ {{ pick('去游玩室边玩边画', 'Play side by side in the Play Room') }}</a>
        <a class="if-btn if-btn-ghost if-btn-sm" :href="lp('/legal/#privacy')">{{ pick('本地存储与隐私说明', 'Local storage & privacy') }}</a>
      </div>
    </div>

    <MapTool mode="full" />

    <div class="maptool-guide-grid">
      <div class="if-card mguide-card">
        <span class="if-pill if-pill-green if-mono">01 · h j k l y u b n</span>
        <h3>{{ pick('八向键盘铺图', 'Eight-direction keyboard mapping') }}</h3>
        <p>{{ pick('k 北、j 南、h 西、l 东；y 西北、u 东北、b 西南、n 东南。< 下层、> 上层。某方向已有出口时按键会顺着出口移动游标，方便在迷宫里穿梭。', 'k North, j South, h West, l East; y NW, u NE, b SW, n SE. < lower floor, > upper floor. If an exit exists, its key walks along it so you can navigate around loops.') }}</p>
      </div>
      <div class="if-card mguide-card">
        <span class="if-pill if-pill-amber if-mono">02 · Mouse / Touch</span>
        <h3>{{ pick('手柄拉线与中间插房', 'Drag-link & insert between rooms') }}</h3>
        <p>{{ pick('选中房间会显示边中点和角上的 8 个圆点：拖到另一间房直接连线，拖到空白处直接建新房。单击连线可插入中转房间（双击直接插入）。', 'A selected room shows 8 dots on edge midpoints and corners. Drag onto another room to link, or onto blank space to create a room. Click a line to insert a room (double-click inserts immediately).') }}</p>
      </div>
      <div class="if-card mguide-card">
        <span class="if-pill if-pill-green if-mono">03 · PNG / MD / TXT</span>
        <h3>{{ pick('导出图片与笔记文档', 'Export images and notes') }}</h3>
        <p>{{ pick('一键导出当前楼层的整张高清 PNG 图片；笔记（含全部房间、出口走向与手写备注）可导出为 Markdown 或纯文本 TXT。数据只存在你自己的浏览器本地。', 'Export the full visible floor as a crisp PNG, or download rooms, exits and your notes as Markdown or plain-text TXT. Everything stays in your own browser.') }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.maptool-page { max-width: 1520px; margin: 0 auto; padding: 0 28px 72px; }
.maptool-head { padding-top: 36px; padding-bottom: 20px; }
.maptool-links { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.maptool-guide-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-top: 22px; }
.mguide-card { padding: 20px; }
.mguide-card h3 { font-family: "Noto Serif SC", Georgia, serif; font-size: 17px; margin: 12px 0 8px; color: var(--if-text); }
.mguide-card p { font-size: 13px; line-height: 1.75; color: var(--if-muted); margin: 0; }

@media (max-width: 960px) {
  .maptool-guide-grid { grid-template-columns: 1fr; }
}
@media (max-width: 820px) {
  .maptool-page { padding: 0 18px 52px; }
  .maptool-head { padding-top: 24px; }
}
@media (max-width: 480px) {
  .maptool-page { padding: 0 12px 40px; }
  .maptool-guide-grid { gap: 12px; margin-top: 14px; }
  .mguide-card { padding: 16px; }
}
</style>
