<script setup lang="ts">
import { nextTick, reactive, ref } from 'vue'
import { useRouter, withBase } from 'vitepress'
import { GAMES } from '@data/games'
import { NOTES } from '@data/notes'
import { LOCAL_GUIDES } from '@data/guides'
import GameCard from './GameCard.vue'

const router = useRouter()
const featured = GAMES.filter((g) => g.featured)
const input = ref('')
const termEl = ref<HTMLElement | null>(null)
const history = ref<string[]>([])
let hIndex = -1

interface TermLine { id: number; html: string }
let seq = 1
const lines = reactive<TermLine[]>([
  { id: seq++, html: '<span class="tdim">IFPLAY ARCHIVE [Version 2.0] · Parchment Interpreter Ready.</span>' },
  { id: seq++, html: '<span class="tdim">Type <b class="tamber">help</b> for commands, or just look around.</span>' },
  { id: seq++, html: '<span class="tprompt">guest@ifplay:~$</span> <span class="tcmd">look</span>' },
  {
    id: seq++,
    html: `<span class="troom">The Reading Room</span>\n你站在一间由文字砌成的藏书室里。东边通往 <a class="tlink" href="${withBase('/games/')}">游戏库（Game Shelf）</a>，北边是 <a class="tlink" href="${withBase('/notes/')}">笔记书桌（Notes Desk）</a>，南边的工作间堆满了 <a class="tlink" href="${withBase('/guides/')}">创作手册（Manuals）</a>。\n角落里有一台还在发光的旧终端，屏幕上似乎藏着一句古老的魔法词……`
  }
])

async function scrollBottom() {
  await nextTick()
  if (termEl.value) termEl.value.scrollTop = termEl.value.scrollHeight
}

function push(html: string) {
  lines.push({ id: seq++, html })
  if (lines.length > 80) lines.splice(0, lines.length - 80)
  scrollBottom()
}

function go(path: string) {
  router.go(path)
}

function runCommand(raw: string) {
  const cmd = raw.trim()
  if (!cmd) return
  const esc = cmd.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[c]!)
  push(`<span class="tprompt">guest@ifplay:~$</span> <span class="tcmd">${esc}</span>`)
  history.value.push(cmd)
  hIndex = history.value.length

  const lower = cmd.toLowerCase().replace(/\s+/g, ' ')
  if (lower === 'help' || lower === '?') {
    push(`可用指令：
  <b class="tamber">look</b>       查看这间藏书室
  <b class="tamber">games</b>      前往游戏库（18 部本地馆藏）
  <b class="tamber">notes</b>      浏览叙事与超文本笔记
  <b class="tamber">guides</b>     打开引擎创作手册库
  <b class="tamber">play zork</b>  直接开始游玩 Zork I（也可 play monkey / anchor / galatea）
  <b class="tamber">random</b>     随机挑一部作品开玩
  <b class="tamber">map</b>        打开迷宫地图与笔记工具
  <b class="tamber">clear</b>      清屏`)
  } else if (lower === 'look' || lower === 'l' || lower === 'ls') {
    push(`<span class="troom">The Reading Room</span>
书架空置在墙上，挂着一张大地下帝国的地图。终端屏幕在角落里闪烁。
明显的出口有：<a class="tlink" href="${withBase('/games/')}">game shelf</a>（东）、<a class="tlink" href="${withBase('/notes/')}">notes desk</a>（北）、<a class="tlink" href="${withBase('/guides/')}">workshop</a>（南）。`)
  } else if (lower === 'games' || lower === 'cd games') {
    push('前往 /games …')
    go('/games/')
  } else if (lower === 'notes' || lower === 'posts') {
    push('最近笔记：<br>' + NOTES.map((n) => `  → <a class="tlink" href="${withBase(n.path)}">${n.title.replace(/</g, '&lt;')}</a>`).join('<br>'))
  } else if (lower === 'guides' || lower === 'cd guides') {
    go('/guides/')
  } else if (lower === 'map') {
    go('/resources/#map-tool')
  } else if (lower === 'clear' || lower === 'cls') {
    lines.splice(0)
  } else if (lower === 'xyzzy' || lower === 'plugh') {
    push('<span class="tamber">一道微弱的白光闪过，空气中传来铁栅栏开启的声音……传送至 Zork I。</span>')
    window.setTimeout(() => go('/play/?game=zork1'), 850)
  } else if (lower === 'random' || lower === 'random game') {
    const g = GAMES[Math.floor(Math.random() * GAMES.length)]
    push(`掷骰结果：<span class="tamber">${g.title}</span> —— 正在进入游玩室…`)
    window.setTimeout(() => go(`/play/?game=${g.id}`), 450)
  } else if (lower.startsWith('play')) {
    const arg = lower.replace(/^play\s*/, '')
    const g = GAMES.find((x) => x.id === arg || (arg && (x.id.startsWith(arg) || x.short.toLowerCase().includes(arg))))
    if (!arg) {
      push('想玩哪一部？例如 <b class="tamber">play zork</b>、<b class="tamber">play monkey</b>、<b class="tamber">play anchor</b>、<b class="tamber">play galatea</b>。')
    } else if (g) {
      push(`载入故事文件：<span class="tdim">${g.story}</span><br><span class="tcmd">Starting ${g.short}…</span>`)
      window.setTimeout(() => go(`/play/?game=${g.id}`), 500)
    } else {
      push(`找不到与 “${esc}” 匹配的故事。试试 <b class="tamber">play zork</b> 或 <b class="tamber">games</b>。`)
    }
  } else if (lower === 'whoami') {
    push('a curious reader, somewhere between parser and hypertext.')
  } else {
    push(`我不太理解 “${esc}”。输入 <b class="tamber">help</b> 查看指令，或输入 <b class="tamber">xyzzy</b> 看看会发生什么。`)
  }
}

function submit() {
  runCommand(input.value)
  input.value = ''
}

function focusTerm(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  if (target?.tagName === 'A') return
  document.getElementById('hero-term-input')?.focus()
}

function onInputKeydown(e: KeyboardEvent) {
  if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (hIndex > 0) { hIndex--; input.value = history.value[hIndex] || '' }
  } else if (e.key === 'ArrowDown') {
    e.preventDefault()
    if (hIndex < history.value.length - 1) { hIndex++; input.value = history.value[hIndex] }
    else { hIndex = history.value.length; input.value = '' }
  }
}

function randomPlay() {
  const g = GAMES[Math.floor(Math.random() * GAMES.length)]
  go(`/play/?game=${g.id}`)
}
</script>

<template>
  <div class="home-page">
    <section class="hero">
      <div class="if-wrap hero-grid">
        <div>
          <div class="if-eyebrow">KIMMY'S IF COLLECTION · 交互小说藏书室</div>
          <h1 class="hero-title">Words into<br><em>worlds.</em></h1>
          <p class="hero-lead">收藏可以亲自踏入的故事，也收藏讲故事的方法。从 Infocom 的地下迷宫、Emily Short 的语言实验，到叙事学与超文本的阅读笔记。</p>
          <div class="hero-ctas">
            <a class="if-btn if-btn-primary" :href="withBase('/games/')">进入游戏库 <span class="if-mono">→</span></a>
            <button type="button" class="if-btn if-btn-secondary" @click="randomPlay">↻ 随机开一局</button>
            <a class="if-btn if-btn-ghost" :href="withBase('/notes/')">读最新笔记</a>
          </div>
          <div class="hero-stats">
            <div><div class="stat-num">{{ GAMES.length }}<small>部</small></div><div class="stat-label">本地可玩故事文件</div></div>
            <div><div class="stat-num">{{ LOCAL_GUIDES.length }}<small>份</small></div><div class="stat-label">本地手册与读物</div></div>
            <div><div class="stat-num">{{ String(NOTES.length).padStart(2, '0') }}<small>篇</small></div><div class="stat-label">叙事与创作笔记</div></div>
          </div>
        </div>

        <div>
          <div class="terminal-window">
            <div class="terminal-titlebar">
              <div class="win-dots"><i></i><i></i><i></i></div>
              <span>guest@if.kimmy.fun:~</span>
              <span class="if-mono online-dot">● READY</span>
            </div>
            <div ref="termEl" class="term-body" @click="focusTerm">
              <p v-for="l in lines" :key="l.id" class="term-line" v-html="l.html"></p>
            </div>
            <form class="term-input-row" @submit.prevent="submit">
              <span class="term-prompt">&gt;</span>
              <input
                id="hero-term-input"
                v-model="input"
                class="term-input"
                placeholder="输入指令，例如 play zork / random / help …"
                autocomplete="off"
                spellcheck="false"
                @keydown="onInputKeydown"
              >
            </form>
            <div class="term-chips">
              <span class="if-mono chips-label">TRY:</span>
              <button v-for="c in ['help', 'play zork', 'random', 'xyzzy']" :key="c" type="button" class="term-chip" @click="runCommand(c)">{{ c }}</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="if-section">
      <div class="if-wrap">
        <div class="section-head">
          <div>
            <div class="if-eyebrow" style="margin-bottom:8px;">CURATED SHELF</div>
            <h2 class="section-title">精选书架</h2>
            <p class="section-sub">四部风格迥异的作品：帝国迷宫、字母机关、哥特古宅与一场关于雕像的对话。</p>
          </div>
          <a class="link-more" :href="withBase('/games/')">浏览全部 {{ GAMES.length }} 部馆藏 →</a>
        </div>
        <div class="grid-4">
          <GameCard v-for="g in featured" :key="g.id" :game="g" />
        </div>
      </div>
    </section>

    <section class="if-section">
      <div class="if-wrap split-2">
        <div>
          <div class="section-head" style="margin-bottom:18px;">
            <div>
              <div class="if-eyebrow" style="margin-bottom:8px;">FIELD NOTES</div>
              <h2 class="section-title" style="font-size:26px;">田野笔记</h2>
            </div>
            <a class="link-more" :href="withBase('/notes/')">全部笔记 →</a>
          </div>
          <div class="note-list">
            <a v-for="p in NOTES" :key="p.slug" class="note-item" :href="withBase(p.path)">
              <div class="note-date">{{ p.date }} · {{ p.read }}</div>
              <h3>{{ p.title }}</h3>
              <p>{{ p.excerpt }}</p>
              <div class="tag-row"><span v-for="t in p.tags.slice(0, 4)" :key="t" class="if-pill">#{{ t }}</span></div>
            </a>
          </div>
        </div>

        <div>
          <div class="section-head" style="margin-bottom:18px;">
            <div>
              <div class="if-eyebrow amber-eyebrow" style="margin-bottom:8px;">WORKSHOP</div>
              <h2 class="section-title" style="font-size:26px;">工具箱与手册</h2>
            </div>
          </div>
          <div class="workshop-grid">
            <a class="workshop-card" :href="withBase('/guides/')"><span class="if-mono green-txt">INFORM 7</span><h4>自然语言写作</h4><p>Writing with Inform、Handbook 与 Borogove 在线编译器。</p></a>
            <a class="workshop-card" :href="withBase('/guides/')"><span class="if-mono green-txt">INFORM 6</span><h4>机器房底层</h4><p>DM4 设计师手册、IBG 与 Z-Machine 规范。</p></a>
            <a class="workshop-card" :href="withBase('/guides/')"><span class="if-mono green-txt">TADS 3</span><h4>面向对象世界</h4><p>adv3 与轻量路线教程本地归档。</p></a>
            <a class="workshop-card" :href="withBase('/guides/')"><span class="if-mono green-txt">THEORY</span><h4>理论与算法</h4><p>10 PRINT、IF Theory Reader 与超文本模式。</p></a>
          </div>
          <a class="map-banner" :href="withBase('/resources/') + '#map-tool'">
            <svg width="66" height="54" viewBox="0 0 66 54" fill="none">
              <rect x="3" y="18" width="20" height="16" rx="3" stroke="var(--if-brand)" stroke-width="1.5" fill="var(--if-surface)"/>
              <rect x="43" y="3" width="20" height="16" rx="3" stroke="var(--if-amber)" stroke-width="1.5" fill="var(--if-surface)"/>
              <rect x="43" y="35" width="20" height="16" rx="3" stroke="var(--if-brand)" stroke-width="1.5" fill="var(--if-surface)"/>
              <path d="M23 26h10v-15h10M33 26v17h10" stroke="var(--if-brand)" stroke-width="1.5"/>
            </svg>
            <div style="flex:1;">
              <h4>迷宫地图与笔记工具</h4>
              <p>标记房间、方位连接与上下层 Z 轴，数据存在你的浏览器本地。</p>
            </div>
            <span class="if-mono if-green">→</span>
          </a>
        </div>
      </div>
    </section>

    <div class="quote-bar">
      <div class="if-wrap">
        <blockquote>“You are in a maze of twisty little passages, all alike.”</blockquote>
        <div class="if-mono quote-cite">— COLOSSAL CAVE ADVENTURE · 1976</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-page { background: var(--if-bg); }
.hero {
  position: relative; padding: 68px 0 60px; overflow: hidden;
  background:
    radial-gradient(ellipse 60% 55% at 82% 18%, var(--if-hero-glow), transparent 70%),
    radial-gradient(ellipse 45% 45% at 8% 90%, var(--if-amber-soft), transparent 70%);
}
.hero-grid { display: grid; grid-template-columns: 1.02fr 1fr; gap: 52px; align-items: center; }
.hero-title {
  font-family: "Noto Serif SC", Georgia, serif; font-weight: 700;
  font-size: clamp(44px, 5.8vw, 76px); line-height: 1.08; letter-spacing: -0.035em;
  margin: 0 0 24px; color: var(--if-text);
}
.hero-title em { font-style: italic; color: var(--if-brand); font-weight: 600; }
.hero-lead { font-size: 16px; color: var(--if-text-soft); max-width: 520px; margin: 0 0 30px; line-height: 1.85; }
.hero-ctas { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 36px; }
.hero-stats { display: flex; gap: 32px; padding-top: 24px; border-top: 1px solid var(--if-line); max-width: 540px; }
.stat-num { font-family: var(--vp-font-family-mono); font-size: 26px; font-weight: 600; color: var(--if-text); line-height: 1.2; }
.stat-num small { font-size: 12px; color: var(--if-muted); font-weight: 400; margin-left: 5px; }
.stat-label { font-size: 12.5px; color: var(--if-muted); margin-top: 4px; }

.terminal-window {
  background: var(--if-terminal); border: 1px solid rgba(139, 227, 168, 0.24); border-radius: 14px;
  box-shadow: var(--if-shadow); overflow: hidden; color: #dce8df; font-family: var(--vp-font-family-mono);
}
.terminal-titlebar {
  display: flex; align-items: center; justify-content: space-between; padding: 11px 16px;
  background: rgba(255, 255, 255, 0.035); border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  font-size: 11.5px; color: #93a899;
}
.win-dots { display: flex; gap: 6px; }
.win-dots i { width: 10px; height: 10px; border-radius: 50%; display: block; }
.win-dots i:nth-child(1) { background: #d47d6b; } .win-dots i:nth-child(2) { background: #d6ae62; } .win-dots i:nth-child(3) { background: #74b888; }
.online-dot { color: #8be3a8; font-size: 10px; }
.term-body { padding: 20px 20px 8px; height: 352px; overflow-y: auto; font-size: 12.8px; line-height: 1.75; }
.term-body::-webkit-scrollbar { width: 6px; } .term-body::-webkit-scrollbar-thumb { background: #26362c; border-radius: 3px; }
.term-line { margin: 0 0 8px; white-space: pre-wrap; word-break: break-word; }
.term-body :deep(.tprompt) { color: #8be3a8; font-weight: 600; }
.term-body :deep(.tcmd) { color: #8be3a8; }
.term-body :deep(.tdim) { color: #7d9283; }
.term-body :deep(.tamber) { color: #e6b86e; font-weight: 500; }
.term-body :deep(.troom) { color: #8be3a8; font-weight: 600; }
.term-body :deep(.tlink) { color: #8be3a8; text-decoration: underline; text-underline-offset: 3px; }
.term-input-row { display: flex; align-items: center; gap: 8px; margin: 0; padding: 4px 20px 14px; }
.term-prompt { color: #8be3a8; font-weight: 600; }
.term-input { flex: 1; background: transparent; border: 0; outline: 0; color: #eaf5ed; font-family: var(--vp-font-family-mono); font-size: 13px; caret-color: #8be3a8; }
.term-input::placeholder { color: #4c6454; }
.term-chips { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 11px 16px; border-top: 1px solid rgba(255, 255, 255, 0.07); background: rgba(255, 255, 255, 0.02); }
.chips-label { font-size: 10.5px; color: #7d9283; margin-right: 2px; }
.term-chip { background: rgba(139, 227, 168, 0.07); color: #9bd9b1; border: 1px solid rgba(139, 227, 168, 0.16); border-radius: 5px; padding: 2px 8px; font-family: var(--vp-font-family-mono); font-size: 11px; cursor: pointer; }
.term-chip:hover { background: rgba(139, 227, 168, 0.16); }

.if-section { padding: 54px 0; border-top: 1px solid var(--if-line); }
.section-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 20px; margin-bottom: 26px; }
.section-title { font-family: "Noto Serif SC", serif; font-size: 30px; font-weight: 700; margin: 0; letter-spacing: -0.02em; color: var(--if-text); }
.section-sub { color: var(--if-muted); font-size: 14px; margin: 6px 0 0; }
.link-more { font-size: 13px; color: var(--if-brand); font-weight: 600; white-space: nowrap; }
.grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }

.split-2 { display: grid; grid-template-columns: 1.2fr 1fr; gap: 28px; align-items: start; }
.note-list { background: var(--if-surface); border: 1px solid var(--if-line); border-radius: 13px; overflow: hidden; }
.note-item { display: block; padding: 18px 22px; border-bottom: 1px solid var(--if-line); transition: background .15s; color: var(--if-text); }
.note-item:last-child { border-bottom: 0; }
.note-item:hover { background: var(--if-surface-2); }
.note-date { font-family: var(--vp-font-family-mono); font-size: 11.5px; color: var(--if-amber); }
.note-item h3 { font-family: "Noto Serif SC", serif; font-size: 17px; margin: 5px 0 7px; font-weight: 700; line-height: 1.4; }
.note-item p { margin: 0 0 10px; font-size: 13px; color: var(--if-muted); }
.tag-row { display: flex; flex-wrap: wrap; gap: 6px; }
.amber-eyebrow { color: var(--if-amber); }
.amber-eyebrow::before { background: var(--if-amber); }

.workshop-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.workshop-card { background: var(--if-surface); border: 1px solid var(--if-line); border-radius: 11px; padding: 16px; transition: border-color .2s; color: var(--if-text); }
.workshop-card:hover { border-color: var(--if-brand); }
.workshop-card .if-mono { font-size: 11px; }
.green-txt { color: var(--if-brand); }
.workshop-card h4 { font-family: "Noto Serif SC", serif; margin: 5px 0 4px; font-size: 16px; }
.workshop-card p { margin: 0; font-size: 12px; color: var(--if-muted); line-height: 1.55; }
.map-banner { margin-top: 14px; background: linear-gradient(120deg, var(--if-brand-soft), transparent 75%), var(--if-surface); border: 1px solid var(--if-line-strong); border-radius: 12px; padding: 18px 20px; display: flex; align-items: center; gap: 18px; color: var(--if-text); }
.map-banner svg { flex-shrink: 0; }
.map-banner h4 { margin: 0 0 3px; font-family: "Noto Serif SC", serif; font-size: 16px; }
.map-banner p { margin: 0; font-size: 12.5px; color: var(--if-muted); }

.quote-bar { border-top: 1px solid var(--if-line); padding: 34px 0 44px; text-align: center; }
.quote-bar blockquote { font-family: "Noto Serif SC", Georgia, serif; font-style: italic; font-size: 16px; margin: 0 0 8px; color: var(--if-text-soft); }
.quote-cite { font-size: 11px; color: var(--if-muted); }

@media (max-width: 1080px) {
  .hero-grid { grid-template-columns: 1fr; gap: 34px; }
  .hero { padding-top: 44px; }
  .grid-4 { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 760px) {
  .grid-4, .split-2 { grid-template-columns: 1fr; }
  .hero-stats { gap: 20px; }
  .section-head { flex-direction: column; align-items: flex-start; gap: 8px; }
}
</style>
