<script setup lang="ts">
import { computed, nextTick, reactive, ref } from 'vue'
import { useRouter, withBase } from 'vitepress'
import { GAMES } from '@data/games'
import { getNotes } from '@data/notes'
import { LOCAL_GUIDES } from '@data/guides'
import GameCard from './GameCard.vue'
import { useLocale } from '../i18n'

const router = useRouter()
const { isEn, lp, pick } = useLocale()
const featured = GAMES.filter((g) => g.featured)
const notes = computed(() => getNotes(isEn.value))
const input = ref('')
const termEl = ref<HTMLElement | null>(null)
const history = ref<string[]>([])
let hIndex = -1

interface TermLine { id: number; html: string }
let seq = 1
function initialLines(): TermLine[] {
  return [
    { id: seq++, html: '<span class="tdim">IFPLAY ARCHIVE [Version 2.0] · Parchment Interpreter Ready.</span>' },
    { id: seq++, html: `<span class="tdim">${isEn.value ? 'Type <b class="tamber">help</b> for commands, or just look around.' : '输入 <b class="tamber">help</b> 查看指令，或直接四处看看。'}</span>` },
    { id: seq++, html: '<span class="tprompt">guest@ifplay:~$</span> <span class="tcmd">look</span>' },
    {
      id: seq++,
      html: isEn.value
        ? `<span class="troom">The Reading Room</span>\nYou are standing in a reading room built of words. To the east lies the <a class="tlink" href="${lp('/games/')}">game shelf</a>, to the north a <a class="tlink" href="${lp('/notes/')}">notes desk</a>, and south is a <a class="tlink" href="${lp('/guides/')}">workshop</a> stacked with authoring manuals.\nAn old terminal glows in the corner — there seems to be an old magic word on its screen…`
        : `<span class="troom">The Reading Room</span>\n你站在一间由文字砌成的藏书室里。东边通往 <a class="tlink" href="${lp('/games/')}">游戏库（Game Shelf）</a>，北边是 <a class="tlink" href="${lp('/notes/')}">笔记书桌（Notes Desk）</a>，南边的工作间堆满了 <a class="tlink" href="${lp('/guides/')}">创作手册（Manuals）</a>。\n角落里有一台还在发光的旧终端，屏幕上似乎藏着一句古老的魔法词……`
    }
  ]
}
const lines = reactive<TermLine[]>(initialLines())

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

  const en = isEn.value
  const lower = cmd.toLowerCase().replace(/\s+/g, ' ')
  if (lower === 'help' || lower === '?') {
    push(en
      ? `Available commands:
  <b class="tamber">look</b>       Inspect this reading room
  <b class="tamber">games</b>      Open the game library (${GAMES.length} local titles)
  <b class="tamber">lists</b>      Open curated rankings & reading lists (Top 50 / IFComp / XYZZY)
  <b class="tamber">notes</b>      List field notes on narrative and hypertext
  <b class="tamber">guides</b>     Open the authoring manual library
  <b class="tamber">play zork</b>  Play Zork I directly (also play monkey / anchor / galatea)
  <b class="tamber">random</b>     Pick a random story and play it
  <b class="tamber">map</b>        Open the maze map & notes tool
  <b class="tamber">clear</b>      Clear the terminal`
      : `可用指令：
  <b class="tamber">look</b>       查看这间藏书室
  <b class="tamber">games</b>      前往游戏库（${GAMES.length} 部本地馆藏）
  <b class="tamber">lists</b>      打开榜单与书单（Top 50 / IFComp / XYZZY 等）
  <b class="tamber">notes</b>      浏览叙事与超文本笔记
  <b class="tamber">guides</b>     打开引擎创作手册库
  <b class="tamber">play zork</b>  直接开始游玩 Zork I（也可 play monkey / anchor / galatea）
  <b class="tamber">random</b>     随机挑一部作品开玩
  <b class="tamber">map</b>        打开迷宫地图与笔记工具
  <b class="tamber">clear</b>      清屏`)
  } else if (lower === 'lists' || lower === 'rankings' || lower === 'top') {
    push(en ? 'Opening the curated rankings board…' : '正在打开榜单墙……')
    go(lp('/lists/'))
  } else if (lower === 'look' || lower === 'l' || lower === 'ls') {
    push(en
      ? `<span class="troom">The Reading Room</span>\nBookshelves line the walls beneath a map of the Great Underground Empire. A terminal flickers in the corner.\nObvious exits: <a class="tlink" href="${lp('/games/')}">game shelf</a> (east), <a class="tlink" href="${lp('/notes/')}">notes desk</a> (north), <a class="tlink" href="${lp('/guides/')}">workshop</a> (south).`
      : `<span class="troom">The Reading Room</span>\n书架空置在墙上，挂着一张大地下帝国的地图。终端屏幕在角落里闪烁。\n明显的出口有：<a class="tlink" href="${lp('/games/')}">game shelf</a>（东）、<a class="tlink" href="${lp('/notes/')}">notes desk</a>（北）、<a class="tlink" href="${lp('/guides/')}">workshop</a>（南）。`)
  } else if (lower === 'games' || lower === 'cd games') {
    push(en ? 'Opening the game shelf…' : '前往游戏库…')
    go(lp('/games/'))
  } else if (lower === 'notes' || lower === 'posts') {
    push((en ? 'Latest notes:' : '最近笔记：') + '<br>' + notes.value.map((n) => `  → <a class="tlink" href="${withBase(n.path)}">${n.title.replace(/</g, '&lt;')}</a>`).join('<br>'))
  } else if (lower === 'guides' || lower === 'cd guides') {
    go(lp('/guides/'))
  } else if (lower === 'map') {
    go(lp('/resources/') + '#map-tool')
  } else if (lower === 'clear' || lower === 'cls') {
    lines.splice(0)
  } else if (lower === 'xyzzy' || lower === 'plugh') {
    push(`<span class="tamber">${en ? 'A pale light flashes; somewhere a grate swings open… teleporting to Zork I.' : '一道微弱的白光闪过，空气中传来铁栅栏开启的声音……传送至 Zork I。'}</span>`)
    window.setTimeout(() => go(lp('/play/?game=zork1')), 850)
  } else if (lower === 'random' || lower === 'random game') {
    const g = GAMES[Math.floor(Math.random() * GAMES.length)]
    push(en ? `Rolling the dice: <span class="tamber">${g.title}</span> — entering the play room…` : `掷骰结果：<span class="tamber">${g.title}</span> —— 正在进入游玩室…`)
    window.setTimeout(() => go(lp(`/play/?game=${g.id}`)), 450)
  } else if (lower.startsWith('play')) {
    const arg = lower.replace(/^play\s*/, '')
    const g = GAMES.find((x) => x.id === arg || (arg && (x.id.startsWith(arg) || x.short.toLowerCase().includes(arg))))
    if (!arg) {
      push(en ? 'Which story? Try <b class="tamber">play zork</b>, <b class="tamber">play monkey</b>, <b class="tamber">play anchor</b> or <b class="tamber">play galatea</b>.' : '想玩哪一部？例如 <b class="tamber">play zork</b>、<b class="tamber">play monkey</b>、<b class="tamber">play anchor</b>、<b class="tamber">play galatea</b>。')
    } else if (g) {
      push(`${en ? 'Loading story file' : '载入故事文件'}: <span class="tdim">${g.story}</span><br><span class="tcmd">Starting ${g.short}…</span>`)
      window.setTimeout(() => go(lp(`/play/?game=${g.id}`)), 500)
    } else {
      push(en ? `No story matches “${esc}”. Try <b class="tamber">play zork</b> or <b class="tamber">games</b>.` : `找不到与 “${esc}” 匹配的故事。试试 <b class="tamber">play zork</b> 或 <b class="tamber">games</b>。`)
    }
  } else if (lower === 'whoami') {
    push('a curious reader, somewhere between parser and hypertext.')
  } else {
    push(en ? `I don’t understand “${esc}”. Type <b class="tamber">help</b> for commands, or try <b class="tamber">xyzzy</b>.` : `我不太理解 “${esc}”。输入 <b class="tamber">help</b> 查看指令，或输入 <b class="tamber">xyzzy</b> 看看会发生什么。`)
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
  go(lp(`/play/?game=${g.id}`))
}
</script>

<template>
  <div class="home-page">
    <section class="hero">
      <div class="if-wrap hero-grid">
        <div class="hero-copy">
          <div class="if-eyebrow">{{ pick("KIMMY'S IF COLLECTION · 交互小说藏书室", "KIMMY'S IF COLLECTION · INTERACTIVE FICTION ARCHIVE") }}</div>
          <h1 class="hero-title">Words into<br><em>worlds.</em></h1>
          <p class="hero-lead">{{ pick('收藏可以亲自踏入的故事，也收藏讲故事的方法。从 Infocom 的地下迷宫、Emily Short 的语言实验，到叙事学与超文本的阅读笔记。', 'A home for stories you can step inside — and for the craft of telling them. From Infocom’s underground mazes and Emily Short’s linguistic experiments to notes on narrative structure and hypertext.') }}</p>
          <div class="hero-ctas">
            <a class="if-btn if-btn-primary" :href="lp('/games/')">{{ pick('进入游戏库', 'Browse games') }} <span class="if-mono">→</span></a>
            <button type="button" class="if-btn if-btn-secondary" @click="randomPlay">↻ {{ pick('随机开一局', 'Random game') }}</button>
            <a class="if-btn if-btn-ghost" :href="lp('/notes/')">{{ pick('读最新笔记', 'Latest notes') }}</a>
          </div>
          <div class="hero-stats">
            <div><div class="stat-num">{{ GAMES.length }}<small>{{ pick('部', '') }}</small></div><div class="stat-label">{{ pick('本地可玩故事文件', 'Playable story files') }}</div></div>
            <div><div class="stat-num">{{ LOCAL_GUIDES.length }}<small>{{ pick('份', '') }}</small></div><div class="stat-label">{{ pick('本地手册与读物', 'Local manuals & essays') }}</div></div>
            <div><div class="stat-num">{{ String(notes.length).padStart(2, '0') }}<small>{{ pick('篇', '') }}</small></div><div class="stat-label">{{ pick('叙事与创作笔记', 'Narrative notes') }}</div></div>
          </div>
        </div>

        <div class="terminal-col">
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
                :placeholder="pick('输入指令，例如 play zork / random / help …', 'Try a command: play zork / random / help …')"
                autocomplete="off"
                autocapitalize="off"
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
            <h2 class="section-title">{{ pick('精选书架', 'Curated Shelf') }}</h2>
            <p class="section-sub">{{ pick('四部风格迥异的作品：帝国迷宫、字母机关、哥特古宅与一场关于雕像的对话。', 'Four distinct landmarks: an underground empire, letter-bending puzzles, a gothic mansion and a conversation with a statue.') }}</p>
          </div>
          <a class="link-more" :href="lp('/games/')">{{ pick(`浏览全部 ${GAMES.length} 部馆藏 →`, `All ${GAMES.length} stories →`) }}</a>
        </div>
        <div class="grid-4">
          <GameCard v-for="g in featured" :key="g.id" :game="g" />
        </div>
      </div>
    </section>

    <section class="if-section lists-strip-sec">
      <div class="if-wrap">
        <a class="lists-strip" :href="lp('/lists/')">
          <div class="lists-strip-main">
            <div class="if-eyebrow" style="margin-bottom:8px;">RANKINGS &amp; LISTS · TOP 50 / IFComp / XYZZY</div>
            <h2 class="lists-strip-title">{{ pick('不知道下一部玩什么？看五份公认榜单。', 'Not sure what to play next? Start with five trusted lists.') }}</h2>
            <p class="lists-strip-sub">{{ pick('2023 IF Top 50 社区票选 · IFComp 历届冠军 · XYZZY 最佳游戏 · Emily Short 与 Zarf 推荐书单。全部注明出处，本地可玩作品一键开玩。', '2023 IF Top 50 community poll · IFComp winners · XYZZY Best Game · curated picks from Emily Short and Zarf — sources cited, one-click play for hosted titles.') }}</p>
          </div>
          <span class="if-btn if-btn-primary lists-strip-btn">{{ pick('打开榜单', 'Explore lists') }} →</span>
        </a>
      </div>
    </section>

    <section class="if-section">
      <div class="if-wrap split-2">
        <div class="split-col">
          <div class="section-head" style="margin-bottom:18px;">
            <div>
              <div class="if-eyebrow" style="margin-bottom:8px;">FIELD NOTES</div>
              <h2 class="section-title" style="font-size:26px;">{{ pick('田野笔记', 'Field Notes') }}</h2>
            </div>
            <a class="link-more" :href="lp('/notes/')">{{ pick('全部笔记 →', 'All notes →') }}</a>
          </div>
          <div class="note-list">
            <a v-for="p in notes" :key="p.slug" class="note-item" :href="withBase(p.path)">
              <div class="note-date">{{ p.date }} · {{ p.read }}</div>
              <h3>{{ p.title }}</h3>
              <p>{{ p.excerpt }}</p>
              <div class="tag-row"><span v-for="t in p.tags.slice(0, 4)" :key="t" class="if-pill">#{{ t }}</span></div>
            </a>
          </div>
        </div>

        <div class="split-col">
          <div class="section-head" style="margin-bottom:18px;">
            <div>
              <div class="if-eyebrow amber-eyebrow" style="margin-bottom:8px;">WORKSHOP</div>
              <h2 class="section-title" style="font-size:26px;">{{ pick('工具箱与手册', 'Tools & Manuals') }}</h2>
            </div>
          </div>
          <div class="workshop-grid">
            <a class="workshop-card" :href="lp('/guides/')"><span class="if-mono green-txt">INFORM 7</span><h4>{{ pick('自然语言写作', 'Natural-language writing') }}</h4><p>{{ pick('Writing with Inform、Handbook 与 Borogove 在线编译器。', 'Writing with Inform, the Handbook, and the Borogove online IDE.') }}</p></a>
            <a class="workshop-card" :href="lp('/guides/')"><span class="if-mono green-txt">INFORM 6</span><h4>{{ pick('机器房底层', 'Under the hood') }}</h4><p>DM4, IBG {{ pick('与 Z-Machine 规范。', 'and the Z-Machine standards document.') }}</p></a>
            <a class="workshop-card" :href="lp('/guides/')"><span class="if-mono green-txt">TADS 3</span><h4>{{ pick('面向对象世界', 'Object-oriented worlds') }}</h4><p>{{ pick('adv3 与轻量路线教程本地归档。', 'Local archives for adv3 and lightweight T3 tutorials.') }}</p></a>
            <a class="workshop-card" :href="lp('/guides/')"><span class="if-mono green-txt">THEORY</span><h4>{{ pick('理论与算法', 'Theory & code') }}</h4><p>10 PRINT、IF Theory Reader {{ pick('与超文本模式。', 'and hypertext structures.') }}</p></a>
          </div>
          <a class="map-banner" :href="lp('/resources/') + '#map-tool'">
            <svg width="66" height="54" viewBox="0 0 66 54" fill="none" aria-hidden="true">
              <rect x="3" y="18" width="20" height="16" rx="3" stroke="var(--if-brand)" stroke-width="1.5" fill="var(--if-surface)"/>
              <rect x="43" y="3" width="20" height="16" rx="3" stroke="var(--if-amber)" stroke-width="1.5" fill="var(--if-surface)"/>
              <rect x="43" y="35" width="20" height="16" rx="3" stroke="var(--if-brand)" stroke-width="1.5" fill="var(--if-surface)"/>
              <path d="M23 26h10v-15h10M33 26v17h10" stroke="var(--if-brand)" stroke-width="1.5"/>
            </svg>
            <div style="flex:1;min-width:0;">
              <h4>{{ pick('迷宫地图与笔记工具', 'Maze Map & Notes Tool') }}</h4>
              <p>{{ pick('标记房间、方位连接与上下层 Z 轴，数据存在你的浏览器本地。', 'Map rooms, compass exits and Z-levels. Your map stays in your browser’s local storage.') }}</p>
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
.hero-grid { display: grid; grid-template-columns: minmax(0, 1.02fr) minmax(0, 1fr); gap: 52px; align-items: center; }
.hero-copy, .terminal-col, .split-col { min-width: 0; }
.hero-title {
  font-family: "Noto Serif SC", Georgia, serif; font-weight: 700;
  font-size: clamp(44px, 5.8vw, 76px); line-height: 1.08; letter-spacing: -0.035em;
  margin: 0 0 24px; color: var(--if-text);
}
.hero-title em { font-style: italic; color: var(--if-brand); font-weight: 600; }
.hero-lead { font-size: 16px; color: var(--if-text-soft); max-width: 520px; margin: 0 0 30px; line-height: 1.85; }
.hero-ctas { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 36px; }
.hero-stats { display: flex; gap: 32px; padding-top: 24px; border-top: 1px solid var(--if-line); max-width: 540px; flex-wrap: wrap; }
.stat-num { font-family: var(--vp-font-family-mono); font-size: 26px; font-weight: 600; color: var(--if-text); line-height: 1.2; }
.stat-num small { font-size: 12px; color: var(--if-muted); font-weight: 400; margin-left: 5px; }
.stat-label { font-size: 12.5px; color: var(--if-muted); margin-top: 4px; }

.terminal-window {
  background: var(--if-terminal); border: 1px solid rgba(139, 227, 168, 0.24); border-radius: 14px;
  box-shadow: var(--if-shadow); overflow: hidden; color: #dce8df; font-family: var(--vp-font-family-mono);
}
.terminal-titlebar {
  display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 11px 16px;
  background: rgba(255, 255, 255, 0.035); border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  font-size: 11.5px; color: #93a899;
}
.win-dots { display: flex; gap: 6px; flex-shrink: 0; }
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
.term-input { flex: 1; min-width: 0; background: transparent; border: 0; outline: 0; color: #eaf5ed; font-family: var(--vp-font-family-mono); font-size: 14px; caret-color: #8be3a8; }
.term-input::placeholder { color: #4c6454; }
.term-chips { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 11px 16px; border-top: 1px solid rgba(255, 255, 255, 0.07); background: rgba(255, 255, 255, 0.02); }
.chips-label { font-size: 10.5px; color: #7d9283; margin-right: 2px; }
.term-chip { background: rgba(139, 227, 168, 0.07); color: #9bd9b1; border: 1px solid rgba(139, 227, 168, 0.16); border-radius: 5px; padding: 4px 9px; font-family: var(--vp-font-family-mono); font-size: 11px; cursor: pointer; }
.term-chip:hover { background: rgba(139, 227, 168, 0.16); }

.if-section { padding: 54px 0; border-top: 1px solid var(--if-line); }
.section-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px 20px; margin-bottom: 26px; flex-wrap: wrap; }
.section-title { font-family: "Noto Serif SC", Georgia, serif; font-size: 30px; font-weight: 700; margin: 0; letter-spacing: -0.02em; color: var(--if-text); }
.section-sub { color: var(--if-muted); font-size: 14px; margin: 6px 0 0; }
.link-more { font-size: 13px; color: var(--if-brand); font-weight: 600; white-space: nowrap; }
.grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px; }

.split-2 { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 28px; align-items: start; }
.note-list { background: var(--if-surface); border: 1px solid var(--if-line); border-radius: 13px; overflow: hidden; }
.note-item { display: block; padding: 18px 22px; border-bottom: 1px solid var(--if-line); transition: background .15s; color: var(--if-text); }
.note-item:last-child { border-bottom: 0; }
.note-item:hover { background: var(--if-surface-2); }
.note-date { font-family: var(--vp-font-family-mono); font-size: 11.5px; color: var(--if-amber); }
.note-item h3 { font-family: "Noto Serif SC", Georgia, serif; font-size: 17px; margin: 5px 0 7px; font-weight: 700; line-height: 1.4; }
.note-item p { margin: 0 0 10px; font-size: 13px; color: var(--if-muted); }
.tag-row { display: flex; flex-wrap: wrap; gap: 6px; }
.amber-eyebrow { color: var(--if-amber); }
.amber-eyebrow::before { background: var(--if-amber); }

.workshop-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.workshop-card { background: var(--if-surface); border: 1px solid var(--if-line); border-radius: 11px; padding: 16px; transition: border-color .2s; color: var(--if-text); }
.workshop-card:hover { border-color: var(--if-brand); }
.workshop-card .if-mono { font-size: 11px; }
.green-txt { color: var(--if-brand); }
.workshop-card h4 { font-family: "Noto Serif SC", Georgia, serif; margin: 5px 0 4px; font-size: 16px; }
.workshop-card p { margin: 0; font-size: 12px; color: var(--if-muted); line-height: 1.55; }
.map-banner { margin-top: 14px; background: linear-gradient(120deg, var(--if-brand-soft), transparent 75%), var(--if-surface); border: 1px solid var(--if-line-strong); border-radius: 12px; padding: 18px 20px; display: flex; align-items: center; gap: 18px; color: var(--if-text); }
.map-banner svg { flex-shrink: 0; max-width: 56px; height: auto; }
.map-banner h4 { margin: 0 0 3px; font-family: "Noto Serif SC", Georgia, serif; font-size: 16px; }
.map-banner p { margin: 0; font-size: 12.5px; color: var(--if-muted); }

.quote-bar { border-top: 1px solid var(--if-line); padding: 34px 0 44px; text-align: center; }
.quote-bar blockquote { font-family: "Noto Serif SC", Georgia, serif; font-style: italic; font-size: 16px; margin: 0 0 8px; color: var(--if-text-soft); }
.quote-cite { font-size: 11px; color: var(--if-muted); }

.lists-strip-sec { padding: 10px 0 46px; border-top: 0; }
.lists-strip {
  display: flex; align-items: center; justify-content: space-between; gap: 18px 28px; flex-wrap: wrap;
  background: linear-gradient(120deg, var(--if-brand-soft), transparent 72%), var(--if-surface);
  border: 1px solid var(--if-line-strong); border-radius: 14px; padding: 24px 28px;
  text-decoration: none !important; color: var(--if-text); transition: border-color .2s;
}
.lists-strip:hover { border-color: var(--if-brand); }
.lists-strip-main { flex: 1; min-width: 240px; }
.lists-strip-title { font-family: "Noto Serif SC", Georgia, serif; font-size: 22px; margin: 0 0 8px; color: var(--if-text); letter-spacing: -0.01em; }
.lists-strip-sub { font-size: 13px; line-height: 1.75; color: var(--if-muted); margin: 0; }
.lists-strip-btn { flex-shrink: 0; white-space: nowrap; }
@media (max-width: 640px) {
  .lists-strip { padding: 18px 16px; }
  .lists-strip-title { font-size: 19px; }
  .lists-strip-btn { width: 100%; }
}

@media (max-width: 1080px) {
  .hero-grid { grid-template-columns: 1fr; gap: 34px; }
  .hero { padding-top: 44px; }
  .grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 760px) {
  .grid-4, .split-2 { grid-template-columns: 1fr; }
  .hero-stats { gap: 20px; }
  .section-head { align-items: flex-start; }
  .section-title { font-size: 25px; }
}
@media (max-width: 480px) {
  .hero { padding: 32px 0 36px; }
  .hero-title { font-size: 40px; }
  .hero-lead { font-size: 14.5px; line-height: 1.78; }
  .hero-ctas { gap: 8px; margin-bottom: 26px; }
  .hero-ctas .if-btn-primary, .hero-ctas .if-btn-secondary { flex: 1 1 auto; }
  .hero-stats { gap: 18px 22px; padding-top: 18px; }
  .stat-num { font-size: 23px; }
  .if-section { padding: 38px 0; }
  .term-body { height: 300px; padding: 14px 14px 6px; font-size: 12px; }
  .term-input-row { padding: 4px 14px 12px; }
  .note-item { padding: 15px 16px; }
  .note-item h3 { font-size: 15.5px; }
  .workshop-grid { grid-template-columns: 1fr; }
  .map-banner { padding: 15px 16px; gap: 12px; }
  .quote-bar blockquote { font-size: 14px; }
}
</style>
