<script setup lang="ts">
import { computed, ref } from 'vue'
import { useLocale } from '../i18n'
import { GAMES } from '@data/games'

const { isEn, lp, pick } = useLocale()
const filter = ref<'all' | 'cc' | 'freeware' | 'other'>('all')

const counts = computed(() => {
  const c = { all: GAMES.length, cc: 0, freeware: 0, other: 0 }
  for (const g of GAMES) {
    if (g.licenseKind === 'cc') c.cc++
    else if (g.licenseKind === 'freeware') c.freeware++
    else c.other++
  }
  return c
})

const filteredGames = computed(() => GAMES.filter(g => {
  if (filter.value === 'all') return true
  if (filter.value === 'other') return g.licenseKind !== 'cc' && g.licenseKind !== 'freeware'
  return g.licenseKind === filter.value
}))

function licClass(kind?: string) {
  if (kind === 'cc') return 'if-pill-green'
  if (kind === 'freeware') return 'if-pill-amber'
  return ''
}
</script>

<template>
  <div class="if-wrap legal-page">
    <header class="legal-hero">
      <div class="if-eyebrow" style="margin-bottom:10px;">LEGAL · PRIVACY · LICENSES · TAKEDOWN</div>
      <h1 class="legal-title">{{ pick('隐私、授权与版权声明', 'Privacy, Licensing & Copyright') }}</h1>
      <p class="legal-lead">
        {{ pick(
          '一句话版本：我们不收集也不保存你的任何数据，游戏存档只留在你自己的浏览器里；站内游戏内容收集自公开网络，版权归原作者所有，权利人提出删除要求时我们立即处理。',
          'The short version: we collect and store none of your data, game saves stay in your own browser, all game content comes from public online sources with copyright belonging to its respective owners, and we remove content promptly upon rights-holder request.'
        ) }}
      </p>
      <nav class="legal-toc" :aria-label="pick('本页目录', 'Sections on this page')">
        <a href="#privacy" class="if-pill">{{ pick('01 隐私政策', '01 Privacy Policy') }}</a>
        <a href="#licenses" class="if-pill">{{ pick('02 游戏授权清单', '02 Game Licenses') }}</a>
        <a href="#credits" class="if-pill">{{ pick('03 解释器、手册与引用', '03 Interpreter & Credits') }}</a>
        <a href="#takedown" class="if-pill">{{ pick('04 侵权与下架机制', '04 Copyright & Takedown') }}</a>
      </nav>
    </header>

    <section id="privacy" class="legal-section">
      <h2><span class="if-mono sec-num">01</span>{{ pick('隐私政策（极简版）', 'Privacy Policy (Minimal)') }}</h2>
      <div class="policy-card policy-green">
        <p class="policy-main">
          {{ pick(
            '除了你在玩游戏时会在你本地浏览器中保存游玩存档数据之外，本站不保存任何东西，也不收集任何东西。',
            'Other than game save data stored locally in your own browser while you play, this site does not store or collect anything.'
          ) }}
        </p>
        <ul class="clean-list">
          <li>{{ pick('存档数据存在哪？Parchment 解释器把自动存档/进度保存在你当前浏览器的本地存储（localStorage / IndexedDB）或你主动下载的 .glksave 文件中，不会发送给我们。', 'Where are saves kept? Parchment stores autosaves and progress in your browser’s local storage (localStorage / IndexedDB), or in .glksave files you download yourself. They are never sent to us.') }}</li>
          <li>{{ pick('如何删除本地数据？清除浏览器的站点数据、或删除下载的存档文件即可彻底移除，无需联系我们。', 'How to delete it? Clear your browser’s site data for this domain (or delete your downloaded save files) and it is gone. No request to us needed.') }}</li>
          <li>{{ pick('我们没有什么？本站是纯静态网页（GitHub Pages 托管），没有自建后端数据库、没有账号系统、没有自建游玩次数或评分统计，也不投放广告或使用追踪 Cookie。', 'What we do not run: this is a purely static site on GitHub Pages. There is no backend database, no user accounts, no server-side play-count or rating tracking, and no ads or tracking cookies from us.') }}</li>
        </ul>
        <p class="fine-print">
          {{ pick(
            '第三方基础服务提示：网站静态文件由 GitHub Pages 提供，页面字体样式表引自第三方字体 CDN。这些基础服务商在处理 HTTP 请求时可能会按其自身的隐私政策记录常规访问日志（如 IP 与请求时间），与本站代码无关。详见 ',
            'Third-party infrastructure note: static files are served by GitHub Pages and web fonts load from a third-party font CDN. Those infrastructure providers may log standard HTTP request metadata (such as IP addresses and timestamps) under their own privacy policies, not ours. See the '
          ) }}
          <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">GitHub General Privacy Statement ↗</a>。
        </p>
      </div>
    </section>

    <section id="licenses" class="legal-section">
      <h2><span class="if-mono sec-num">02</span>{{ pick('游戏授权状态与许可证说明', 'Game Licensing & License Labels') }}</h2>
      <p class="sec-intro">
        {{ pick(
          '本站为非商业个人收藏库，所有游戏故事文件均收集自作者官网、IF Archive、IFDB 等公开网络渠道。游戏库卡片与详情弹窗中会直接显示每部作品的授权标签。注意：「免费游玩（Freeware）」不等于放弃版权，也不等于开放再发行许可。',
          'This is a non-commercial personal collection; all story files were gathered from public online sources such as authors’ sites, IF Archive, and IFDB. License labels appear on game cards and detail modals. Note that “Freeware” does not mean public domain or unrestricted redistribution rights.'
        ) }}
      </p>

      <div class="license-grid">
        <div class="lic-type-card">
          <span class="if-pill if-pill-green">Creative Commons</span>
          <h3>{{ counts.cc }} {{ pick('部采用 CC 协议', 'titles under CC licenses') }}</h3>
          <ul class="clean-list small">
            <li><a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0 ↗</a>：Counterfeit Monkey（署名 + 相同方式共享）。</li>
            <li><a href="https://creativecommons.org/licenses/by-nc-sa/3.0/" target="_blank" rel="noopener">CC BY-NC-SA 3.0 ↗</a>：Blue Lacuna、Rover's Day Out（署名 + 非商业 + 相同方式共享）。</li>
            <li><a href="https://creativecommons.org/licenses/by-nc-nd/3.0/us/" target="_blank" rel="noopener">CC BY-NC-ND 3.0 US ↗</a>：Galatea（非商业、禁止演绎修改；IFDB 同时标注 Freeware）。本站原样、未修改、非商业分发。</li>
          </ul>
        </div>
        <div class="lic-type-card">
          <span class="if-pill if-pill-amber">Freeware / Promo</span>
          <h3>{{ counts.freeware }} {{ pick('部 Freeware 或官方免费版', 'freeware or official free releases') }}</h3>
          <p class="type-desc">{{ pick('作者或发行商明确免费提供的版本。例如 Anchorhead 的 1999 原始 Z-code 版（与 2018 商业彩绘重制版无关）、ZTUU（1997 年 Activision 免费宣传作）、Mini Zork（Infocom 官方压缩试玩版）以及 Dungeon（传统上允许非商业使用、禁止商用）。', 'Versions explicitly distributed free by authors or publishers — e.g. Anchorhead’s 1999 original Z-code release (distinct from the 2018 commercial remake), ZTUU (Activision’s 1997 free promo), Mini Zork (Infocom’s official sampler), and Dungeon (traditionally non-commercial use only).') }}</p>
        </div>
        <div class="lic-type-card">
          <span class="if-pill">Commercial / Unspecified</span>
          <h3>{{ counts.other }} {{ pick('部商业版权或许可未明确作品', 'commercial or license-unspecified titles') }}</h3>
          <p class="type-desc">
            {{ pick('包括 Zork、Planetfall、Enchanter 等 Infocom 商业作品（版权归 Infocom / Activision，2023 年起相关权利归 Microsoft 所有）。其中 Mini Zork II 社区重编译版与同人致敬作 Zorkian Stories 未找到明确许可声明，已标为 Unspecified，并适用下方的立即下架承诺。', 'Includes Zork, Planetfall, and Enchanter Infocom titles (© Infocom / Activision; related rights passed to Microsoft in 2023). Mini Zork II community recompilation and the fan tribute Zorkian Stories lack explicit license terms and are marked Unspecified — subject to immediate takedown below.') }}
          </p>
        </div>
      </div>

      <div class="zork-callout">
        <h3>{{ pick('关于 Zork I / II / III：MIT 开源的是 ZIL 源码，不是故事二进制文件', 'About Zork I / II / III: MIT covers the ZIL source code, not the story binaries') }}</h3>
        <p>
          {{ pick(
            '2025 年 11 月 20 日，微软开源办公室（OSPO）将 Zork I、II、III 的 ZIL 源代码以 MIT 许可证开放（官方源码库：',
            'On November 20, 2025, Microsoft’s Open Source Programs Office (OSPO) released the ZIL source code of Zork I, II and III under the MIT license (official source repositories: '
          ) }}
          <a href="https://github.com/historicalsource/zork1" target="_blank" rel="noopener">zork1</a>、
          <a href="https://github.com/historicalsource/zork2" target="_blank" rel="noopener">zork2</a>、
          <a href="https://github.com/historicalsource/zork3" target="_blank" rel="noopener">zork3</a>）。
        </p>
        <p>
          {{ pick(
            '但 MIT 许可证仅覆盖这些 ZIL 源代码文本，不自动授权 Infocom 原版编译后的 .z3 商业故事文件、说明书 PDF、包装插画或 Zork 相关商标——后者仍归 Infocom / Microsoft 专有（参考 Andrew Plotkin 在 eblong.com/infocom 的专门说明）。因此本站对这些 .z3 文件标注为 Commercial，而非 MIT。官方公告：',
            'However, MIT licensing applies only to that ZIL source code. It does not automatically license Infocom’s compiled proprietary .z3 story binaries, manual PDFs, cover artwork or trademarks — those remain proprietary to Infocom / Microsoft (see Andrew Plotkin’s note at eblong.com/infocom). Hence we label these .z3 files Commercial, not MIT. Official announcement: '
          ) }}
          <a href="https://opensource.microsoft.com/blog/2025/11/20/preserving-code-that-shaped-generations-zork-i-ii-and-iii-go-open-source" target="_blank" rel="noopener">Microsoft OSPO Announcement ↗</a>（源码说明亦见 <a href="https://eblong.com/infocom/" target="_blank" rel="noopener">eblong.com/infocom ↗</a>）。
        </p>
      </div>

      <div class="full-list-head">
        <h3>{{ pick(`全部 ${GAMES.length} 部本地游戏授权一览`, `Full License Index for All ${GAMES.length} Local Titles`) }}</h3>
        <div class="lic-filter-bar">
          <button v-for="f in (['all', 'cc', 'freeware', 'other'] as const)" :key="f" type="button" class="if-fpill" :class="{ active: filter === f }" @click="filter = f">
            {{ f === 'all' ? pick('全部', 'All') : f === 'cc' ? 'Creative Commons' : f === 'freeware' ? 'Freeware' : pick('商业 / 未明确', 'Commercial / Unspecified') }}
            ({{ f === 'all' ? counts.all : f === 'cc' ? counts.cc : f === 'freeware' ? counts.freeware : counts.other }})
          </button>
        </div>
      </div>

      <div class="table-scroll">
        <table class="lic-table">
          <thead>
            <tr>
              <th>{{ pick('作品', 'Title') }}</th>
              <th>{{ pick('作者 / 年份', 'Author / Year') }}</th>
              <th>License</th>
              <th>Links</th>
              <th>{{ pick('说明', 'Notes') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="g in filteredGames" :key="g.id">
              <td class="cell-title">{{ g.title }}</td>
              <td>{{ isEn ? (g.authorEn || g.author) : g.author }}<br><span class="muted">{{ g.year }}</span></td>
              <td><span class="if-pill" :class="licClass(g.licenseKind)">{{ g.license || 'Unspecified' }}</span></td>
              <td class="cell-links">
                <a v-if="g.ifdb" :href="g.ifdb" target="_blank" rel="noopener">IFDB ↗</a>
                <a v-if="g.sourceUrl" :href="g.sourceUrl" target="_blank" rel="noopener">Source ↗</a>
              </td>
              <td class="cell-note">{{ isEn ? (g.licenseNoteEn || g.licenseNote) : (g.licenseNote || g.licenseNoteEn) || '—' }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="lic-mobile-cards">
        <div v-for="g in filteredGames" :key="g.id" class="lic-m-card">
          <div class="lic-m-head">
            <strong>{{ g.title }}</strong>
            <span class="if-pill" :class="licClass(g.licenseKind)">{{ g.license || 'Unspecified' }}</span>
          </div>
          <div class="muted lic-m-author">{{ isEn ? (g.authorEn || g.author) : g.author }} · {{ g.year }}</div>
          <p v-if="g.licenseNote || g.licenseNoteEn" class="lic-m-note">{{ isEn ? (g.licenseNoteEn || g.licenseNote) : (g.licenseNote || g.licenseNoteEn) }}</p>
          <div class="cell-links">
            <a v-if="g.ifdb" :href="g.ifdb" target="_blank" rel="noopener">IFDB ↗</a>
            <a v-if="g.sourceUrl" :href="g.sourceUrl" target="_blank" rel="noopener">Source ↗</a>
            <a :href="lp(`/games/`)" class="if-green">{{ pick('回游戏库 →', 'Library →') }}</a>
          </div>
        </div>
      </div>
    </section>

    <section id="credits" class="legal-section">
      <h2><span class="if-mono sec-num">03</span>{{ pick('解释器、说明书 PDF、笔记与代码归属', 'Interpreter, Manuals, Notes & Site Code') }}</h2>
      <ul class="clean-list credits-list">
        <li>
          <strong>Parchment 浏览器解释器（MIT / BSD）</strong>：来自
          <a href="https://github.com/curiousdannii/parchment" target="_blank" rel="noopener">curiousdannii/parchment ↗</a>，依据其 MIT 与 BSD 许可证使用。完整第三方声明保存在
          <a href="/interpreter/NOTICE.txt" target="_blank">/interpreter/NOTICE.txt</a>。本站仅为支持 iframe 内自动游玩对调用参数做了少量本地适配，未改动其核心引擎授权。
        </li>
        <li>
          <strong>{{ pick('Infocom 说明书 PDF（man/*.pdf）', 'Infocom Manual PDFs (man/*.pdf)') }}</strong>：
          {{ pick('版权归 Infocom / Microsoft 所有。如上文所述，ZIL 源码的 MIT 开源并不包含说明书的版权；此处作为非商业历史资料供玩家查阅。', 'Copyright Infocom / Microsoft. As noted above, the MIT release of ZIL source code does not cover manual PDFs; they are made available here for non-commercial historical reference.') }}
        </li>
        <li>
          <strong>{{ pick('笔记与引用资料', 'Field Notes & Referenced Material') }}</strong>：
          {{ pick('本站原创笔记与导读文字版权归站点维护者所有（未另行声明开源许可，保留所有权利）。笔记中涉及的外部文本与资料——包括 Mark Bernstein 的《Patterns of Hypertext》、The People’s Republic of Interactive Fiction 的 Z-machine 速查卡、以及 Gotham Writers’ Workshop 角色问卷与普鲁斯特问卷——其权利归各自原作者与机构，本站仅作非商业导读与参考引用。', 'Original site notes and commentary © the site maintainer (all rights reserved; not separately licensed as open source). Third-party materials referenced in notes — including Mark Bernstein’s Patterns of Hypertext, The People’s Republic of Interactive Fiction’s Z-machine quick-reference card, and the Gotham Writers’ Workshop / Proust character questionnaires — belong to their respective authors and organizations and are referenced for non-commercial study only.') }}
        </li>
        <li>
          <strong>{{ pick('本站代码', 'Site Source Code') }}</strong>：
          {{ pick('使用 VitePress 构建，主题为本站定制。仓库地址', 'Built with VitePress with a custom theme. Repository:') }}
          <a href="https://github.com/kimmywork/ifplay" target="_blank" rel="noopener">github.com/kimmywork/ifplay ↗</a>。
          {{ pick('代码本身未另行选择开源许可证（保留所有权利）；其中第三方组件与游戏内容仍适用各自许可证。', 'Site code is not separately licensed under an open-source license (all rights reserved); third-party components and game content remain governed by their own licenses.') }}
        </li>
      </ul>
    </section>

    <section id="takedown" class="legal-section">
      <h2><span class="if-mono sec-num">04</span>{{ pick('版权声明与侵权下架承诺', 'Copyright Notice & Takedown Policy') }}</h2>
      <div class="takedown-card">
        <p>
          {{ pick(
            '本站所有游戏内容都是通过网络公开收集来的，仅用于个人兴趣收藏、非商业分享与交流。我们尊重所有作者与版权持有人的合法权利，也不主张任何第三方游戏的版权。',
            'All game content on this site was collected from publicly available sources on the internet and is shared solely for non-commercial, personal-interest archival purposes. We respect all authors’ and rights holders’ rights and claim no ownership over third-party games.'
          ) }}
        </p>
        <p>
          <strong>{{ pick('权利方要求即删（无需繁琐流程）：', 'Removed upon rights-holder request (no red tape):') }}</strong>
          {{ pick(
            '如果您是相关作品的作者、版权方或授权代理人，希望我们将某部游戏故事文件、说明书、图片或文字从本站撤下，只需通知我们即可。我们承诺在收到明确请求后及时删除（通常在 3–7 个工作日内处理完毕），不要求您提供复杂的法律公证材料，也不会提出异议。删除范围包括对应游戏文件、页面入口以及榜单中的「本站可玩」链接。',
            'If you are an author, rights holder, or authorized representative and would like any story file, manual, image, or text removed from this site, simply let us know. We will remove it promptly after receiving your clear request (typically within 3–7 business days), without requiring notarized legal paperwork and without contesting your request. Removal covers the story file, page entry, and any “playable here” links in our lists.'
          ) }}
        </p>
        <div class="takedown-actions">
          <a href="https://github.com/kimmywork/ifplay/issues/new" target="_blank" rel="noopener" class="if-btn if-btn-primary">
            {{ pick('提交下架 / 版权反馈 Issue', 'Open a Takedown / Copyright Issue') }} ↗
          </a>
          <a href="https://github.com/kimmywork/ifplay/issues" target="_blank" rel="noopener" class="if-btn if-btn-secondary">
            {{ pick('浏览现有 Issues', 'Browse Existing Issues') }} ↗
          </a>
        </div>
        <p class="fine-print">
          {{ pick(
            '提交方式：点击上方按钮新建 Issue，标题建议写 [Takedown] 作品英文名，正文简单说明您的身份/权利关系以及需要删除的作品名称或页面 URL 即可。注意：GitHub Issues 上的留言本身会在该平台上公开展示，请勿在留言中粘贴个人敏感证件信息。外部链接（如 IFDB、IF Archive 页面）指向第三方网站，其托管内容由对应网站自行负责，若您希望全网下架，建议同时联系原始分发站点。',
            'How to submit: click the button above to open a new issue titled e.g. “[Takedown] Game Title”, and briefly state your relationship to the work and the title or URL you want removed. Note that GitHub Issues posts are publicly visible on GitHub — do not paste sensitive personal ID documents. External links (e.g. IFDB or IF Archive pages) point to third-party sites whose hosted content is their own responsibility; for wider removal, please also contact the original distribution site.'
          ) }}
        </p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.legal-page { padding-top: 4px; padding-bottom: 48px; max-width: 1020px; margin-left: auto; margin-right: auto; }
.legal-title { font-family: "Noto Serif SC", Georgia, serif; font-size: clamp(25px, 3.6vw, 34px); margin: 6px 0 12px; letter-spacing: -0.02em; color: var(--if-text); }
.legal-lead { font-size: 14.5px; line-height: 1.85; color: var(--if-text-soft); margin: 0 0 18px; }
.legal-toc { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
.legal-toc a { text-decoration: none !important; color: var(--if-text-soft) !important; padding: 6px 12px; font-size: 12px; }
.legal-toc a:hover { border-color: var(--if-brand); color: var(--if-brand) !important; }

.legal-section { margin-top: 40px; scroll-margin-top: calc(var(--vp-nav-height, 64px) + 20px); }
.legal-section > h2 {
  font-family: "Noto Serif SC", Georgia, serif; font-size: 21px; color: var(--if-text); margin: 0 0 14px;
  display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
}
.sec-num { font-size: 13px; color: var(--if-brand); border: 1px solid var(--if-brand); border-radius: 6px; padding: 2px 8px; }
.sec-intro { font-size: 13.5px; line-height: 1.85; color: var(--if-muted); margin: 0 0 16px; }

.policy-card { background: var(--if-surface); border: 1px solid var(--if-line); border-radius: 12px; padding: 20px 22px; }
.policy-green { border-left: 4px solid var(--if-brand); }
.policy-main { font-size: 15px; font-weight: 600; color: var(--if-text); line-height: 1.8; margin: 0 0 14px; }

.clean-list { margin: 0 0 14px; padding-left: 20px; font-size: 13.5px; line-height: 1.85; color: var(--if-text-soft); }
.clean-list li { margin-bottom: 8px; }
.clean-list.small { font-size: 12.5px; margin-bottom: 0; }
.clean-list.credits-list { background: var(--if-surface); border: 1px solid var(--if-line); border-radius: 12px; padding: 18px 22px 18px 38px; margin-bottom: 0; }
.legal-section a:not(.if-btn) { color: var(--if-brand); overflow-wrap: anywhere; }

.fine-print { font-size: 12px; line-height: 1.8; color: var(--if-muted); margin: 10px 0 0; border-top: 1px dashed var(--if-line); padding-top: 12px; }

.license-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; margin-bottom: 14px; }
.lic-type-card { background: var(--if-surface); border: 1px solid var(--if-line); border-radius: 11px; padding: 16px 18px; }
.lic-type-card h3 { font-size: 15px; margin: 10px 0 8px; color: var(--if-text); }
.type-desc { font-size: 12.5px; line-height: 1.8; color: var(--if-muted); margin: 0; }

.zork-callout { border: 1px solid rgba(230, 184, 110, 0.35); background: var(--if-amber-soft); border-radius: 11px; padding: 16px 18px; margin-bottom: 22px; }
.zork-callout h3 { font-size: 14.5px; margin: 0 0 8px; color: var(--if-amber); }
.zork-callout p { font-size: 12.5px; line-height: 1.85; color: var(--if-text-soft); margin: 0 0 8px; }
.zork-callout p:last-child { margin-bottom: 0; }

.full-list-head { display: flex; flex-direction: column; gap: 10px; margin-bottom: 12px; }
.full-list-head h3 { font-size: 15.5px; margin: 0; color: var(--if-text); }
.lic-filter-bar { display: flex; gap: 6px; flex-wrap: wrap; }

.table-scroll { overflow-x: auto; border: 1px solid var(--if-line); border-radius: 10px; background: var(--if-surface); }
.lic-table { width: 100%; border-collapse: collapse; font-size: 12px; min-width: 820px; }
.lic-table th { text-align: left; padding: 10px 12px; background: var(--if-bg-soft); color: var(--if-muted); font-weight: 600; border-bottom: 1px solid var(--if-line); white-space: nowrap; }
.lic-table td { padding: 10px 12px; border-bottom: 1px solid var(--if-line); vertical-align: top; line-height: 1.6; color: var(--if-text-soft); }
.lic-table tr:last-child td { border-bottom: none; }
.cell-title { font-weight: 600; color: var(--if-text); min-width: 160px; }
.cell-note { min-width: 240px; font-size: 11.5px; color: var(--if-muted); }
.cell-links { white-space: nowrap; }
.cell-links a { margin-right: 10px; font-size: 11.5px; white-space: nowrap; }
.muted { color: var(--if-muted); font-size: 11.5px; }

.lic-mobile-cards { display: none; }

.takedown-card { background: var(--if-surface); border: 1px solid var(--if-brand); border-radius: 12px; padding: 20px 22px; }
.takedown-card p { font-size: 13.5px; line-height: 1.85; color: var(--if-text-soft); margin: 0 0 12px; }
.takedown-actions { display: flex; flex-wrap: wrap; gap: 10px; margin: 16px 0 8px; }
.takedown-actions a { text-decoration: none !important; font-size: 13px; padding: 10px 16px; }

@media (max-width: 720px) {
  .policy-card, .takedown-card { padding: 15px 15px; }
  .clean-list.credits-list { padding: 14px 14px 14px 28px; }
  .table-scroll { display: none; }
  .lic-mobile-cards { display: flex; flex-direction: column; gap: 10px; }
  .lic-m-card { border: 1px solid var(--if-line); background: var(--if-surface); border-radius: 10px; padding: 12px 13px; }
  .lic-m-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; flex-wrap: wrap; }
  .lic-m-head strong { font-size: 13.5px; color: var(--if-text); min-width: 0; overflow-wrap: break-word; }
  .lic-m-author { margin-top: 4px; }
  .lic-m-note { font-size: 11.5px; line-height: 1.7; color: var(--if-muted); margin: 6px 0; }
}
</style>
