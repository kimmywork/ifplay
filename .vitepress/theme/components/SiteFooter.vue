<script setup lang="ts">
import { useLocale } from '../i18n'

const { lp, pick } = useLocale()
</script>

<template>
  <footer class="site-footer">
    <div class="if-wrap footer-inner">
      <div class="footer-top">
        <div class="footer-brand">
          <div class="footer-title">IFplay <span class="if-mono footer-dot">·</span> <span class="footer-sub">Kimmy's IF Collection</span></div>
          <p class="footer-tag">Words into worlds. · Built with VitePress · Interpreter by Parchment</p>
        </div>
        <nav class="footer-links" :aria-label="pick('页脚导航', 'Footer links')">
          <a :href="lp('/games/')">{{ pick('游戏库', 'Games') }}</a>
          <a :href="lp('/lists/')">{{ pick('榜单与书单', 'Rankings & Lists') }}</a>
          <a :href="lp('/legal/#licenses')">{{ pick('游戏授权', 'Game Licenses') }}</a>
          <a :href="lp('/legal/#privacy')">{{ pick('隐私政策', 'Privacy Policy') }}</a>
          <a :href="lp('/legal/#takedown')">{{ pick('版权与侵权下架', 'Copyright & Takedown') }}</a>
          <a href="https://github.com/kimmywork/ifplay" target="_blank" rel="noopener">GitHub ↗</a>
          <a href="https://github.com/kimmywork/ifplay/issues" target="_blank" rel="noopener">Report / Takedown ↗</a>
        </nav>
      </div>
      <div class="footer-bottom">
        <span>© Kimmy · IFplay — {{ pick('非商业个人收藏站。游戏与第三方资源版权归各自权利人所有，权利方提出异议即予删除。', 'Non-commercial personal collection. Games and third-party assets belong to their respective rights holders and are removed upon request.') }}</span>
        <a :href="lp('/legal/')" class="footer-legal-link if-green">{{ pick('完整法律说明 →', 'Full legal notice →') }}</a>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer { border-top: 1px solid var(--if-line); background: var(--if-bg-soft); margin-top: 48px; }
.footer-inner { padding-top: 26px; padding-bottom: 28px; }
.footer-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 18px 32px; flex-wrap: wrap; }
.footer-brand { min-width: 0; }
.footer-title { font-family: "Noto Serif SC", Georgia, serif; font-weight: 700; font-size: 17px; color: var(--if-text); }
.footer-sub { font-weight: 500; font-size: 13px; color: var(--if-muted); }
.footer-dot { color: var(--if-brand); }
.footer-tag { font-size: 12px; color: var(--if-muted); margin: 6px 0 0; }
.footer-links { display: flex; flex-wrap: wrap; gap: 8px 20px; max-width: 620px; }
.footer-links a { font-size: 12.5px; color: var(--if-text-soft); text-decoration: none !important; }
.footer-links a:hover { color: var(--if-brand); }
.footer-bottom {
  margin-top: 18px; padding-top: 14px; border-top: 1px dashed var(--if-line);
  display: flex; justify-content: space-between; align-items: center; gap: 8px 20px; flex-wrap: wrap;
  font-size: 11.5px; color: var(--if-muted); line-height: 1.7;
}
.footer-legal-link { text-decoration: none !important; white-space: nowrap; }
@media (max-width: 640px) {
  .footer-inner { padding-top: 20px; padding-bottom: 24px; }
  .footer-links { gap: 8px 16px; }
  .footer-links a { font-size: 12.5px; padding: 3px 0; }
}
</style>
