<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import {
  DIR_META, HANDLES, KEY_TO_DIR, LEGACY_DISMISS_KEY, LEGACY_STORAGE_KEY, MAP_STORAGE_KEY,
  ROOM_H, ROOM_W, allocateRoomName, clamp, cloneDoc, connectRooms, createEmptyMap,
  computeVisualEdges, disconnectRooms, findFreeSpot, insertRoomBetween, makeId,
  nextAvailableRoomNum, nextOccupiedLayer, overlapsRoom, parseImportedMapJson, pickExtremalRoom, planRoomDeletion,
  fuzzyFilterRooms, sanitizeMapDoc, sanitizeRooms, serializeLegacyRooms, snap, stepDirection, wrapRoomName,
  type DeletionOutcome, type DirCode, type MapDoc, type MapRoom, type VisualEdge
} from '../utils/mapModel'
import { downloadBlob, downloadMapPng, downloadNotes } from '../utils/mapExport'
import { useLocale } from '../i18n'

const props = withDefaults(defineProps<{
  mode?: 'docked' | 'full'
  gameId?: string
  gameTitle?: string
}>(), {
  mode: 'full',
  gameId: undefined,
  gameTitle: undefined
})

const { isEn, pick } = useLocale()
const uid = 'mt' + (getCurrentInstance()?.uid ?? Math.floor(Math.random() * 1e6))

// ---------------------------------------------------------------------------
// State & persistence
// ---------------------------------------------------------------------------
const rootRef = ref<HTMLElement | null>(null)
const svgRef = ref<SVGSVGElement | null>(null)
const nameInputRef = ref<HTMLInputElement | null>(null)
const roomNameEditRef = ref<HTMLInputElement | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)

const maps = ref<MapDoc[]>([])
const activeMapId = ref('')
const activeByContext = reactive<Record<string, string>>({})
const selectedId = ref<string | null>(null)
const selectedEdge = ref<{ key: string; sourceId: string; targetId: string; dirCode: DirCode } | null>(null)
const nameInput = ref('')
const autoFocusName = ref(false)
const bidirectionalLinks = ref(true)
const afterCreatePending = ref(false)
const confirmDelete = ref(false)
const deletePlan = ref<DeletionOutcome | null>(null)
const noteDraftOpen = ref(false)
const noteDraft = ref('')
const noteInputRef = ref<HTMLTextAreaElement | null>(null)
const gotoOpen = ref(false)
const gotoQuery = ref('')
const gotoActiveIdx = ref(0)
const gotoInputRef = ref<HTMLInputElement | null>(null)
const flashCrossExits = ref(false)
let flashTimer: ReturnType<typeof setTimeout> | null = null
const showHelp = ref(false)
const isInteracting = ref(false)

const past = ref<string[]>([])
const future = ref<string[]>([])
let saveTimer: ReturnType<typeof setTimeout> | null = null
let deleteTimer: ReturnType<typeof setTimeout> | null = null
let toastTimer: ReturnType<typeof setTimeout> | null = null
const toastMsg = ref('')

const contextKey = computed(() => (props.gameId ? `game:${props.gameId}` : 'standalone'))

function emptyDoc(): MapDoc {
  return createEmptyMap('Untitled', undefined, false)
}

const doc = computed<MapDoc>(() => maps.value.find((m) => m.id === activeMapId.value) || emptyDoc())
const visibleRooms = computed(() => doc.value.rooms.filter((r) => r.z === doc.value.viewLayer))
const layers = computed(() => {
  const set = new Set(doc.value.rooms.map((r) => r.z))
  set.add(doc.value.viewLayer)
  return Array.from(set).sort((a, b) => a - b)
})
const selectedRoom = computed(() => doc.value.rooms.find((r) => r.id === selectedId.value) || null)
const nextRoomNumPreview = computed(() => nextAvailableRoomNum(doc.value))
const namePlaceholder = computed(() => `Room #${nextRoomNumPreview.value}`)
const visualEdges = computed(() => computeVisualEdges(doc.value.rooms, doc.value.viewLayer))

const selectedEdgeInfo = computed(() => {
  if (!selectedEdge.value) return null
  const live = visualEdges.value.find((e) => e.key === selectedEdge.value!.key)
  if (!live) return null
  const src = doc.value.rooms.find((r) => r.id === live.sourceId)
  const dst = doc.value.rooms.find((r) => r.id === live.targetId)
  return { edge: live, sourceName: src?.name || '?', targetName: dst?.name || '?' }
})

const sortedMapsForPicker = computed(() => {
  const ctxGame = props.gameId
  return [...maps.value].sort((a, b) => {
    const aMatch = ctxGame ? a.gameId === ctxGame : !a.gameId
    const bMatch = ctxGame ? b.gameId === ctxGame : !b.gameId
    if (aMatch !== bMatch) return aMatch ? -1 : 1
    return b.updatedAt - a.updatedAt
  })
})

const mapTitleModel = computed({
  get: () => doc.value.title,
  set: (v: string) => { doc.value.title = v }
})

const selectedNameModel = computed({
  get: () => selectedRoom.value?.name ?? '',
  set: (v: string) => {
    const r = selectedRoom.value
    if (r) { r.name = v; doc.value.updatedAt = Date.now() }
  }
})

const selectedNotesModel = computed({
  get: () => selectedRoom.value?.notes ?? '',
  set: (v: string) => {
    const r = selectedRoom.value
    if (r) { r.notes = v; doc.value.updatedAt = Date.now() }
  }
})

function showToast(msg: string) {
  toastMsg.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toastMsg.value = '' }, 3200)
}

function saveNow() {
  if (typeof window === 'undefined') return
  try {
    const payload = { version: 2, maps: maps.value, activeByContext: { ...activeByContext } }
    localStorage.setItem(MAP_STORAGE_KEY, JSON.stringify(payload))
  } catch (_) {
    showToast(pick('浏览器本地存储已满，请先导出 JSON 备份。', 'Browser storage is full. Please export a JSON backup.'))
  }
}

function scheduleSave() {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(saveNow, 150)
}

watch(maps, () => { scheduleSave() }, { deep: true })

// ---------------------------------------------------------------------------
// History (undo / redo)
// ---------------------------------------------------------------------------
interface Snapshot { rooms: MapRoom[]; nextRoomNum: number; viewLayer: number }

function takeSnapshot(): Snapshot {
  return {
    rooms: JSON.parse(JSON.stringify(doc.value.rooms)) as MapRoom[],
    nextRoomNum: doc.value.nextRoomNum,
    viewLayer: doc.value.viewLayer
  }
}

function pushHistory() {
  past.value.push(JSON.stringify(takeSnapshot()))
  if (past.value.length > 60) past.value.shift()
  future.value = []
}

function applySnapshot(snapObj: Snapshot) {
  const target = maps.value.find((m) => m.id === doc.value.id)
  if (!target) return
  target.rooms = JSON.parse(JSON.stringify(snapObj.rooms)) as MapRoom[]
  target.nextRoomNum = snapObj.nextRoomNum
  target.viewLayer = snapObj.viewLayer
  target.updatedAt = Date.now()
  if (selectedId.value && !target.rooms.some((r) => r.id === selectedId.value)) {
    selectedId.value = target.rooms.find((r) => r.z === target.viewLayer)?.id || null
  }
}

function undo() {
  if (!past.value.length) return
  const prev = past.value.pop()!
  future.value.push(JSON.stringify(takeSnapshot()))
  applySnapshot(JSON.parse(prev) as Snapshot)
  showToast(pick('已撤销', 'Undone'))
}

function redo() {
  if (!future.value.length) return
  const nextS = future.value.pop()!
  past.value.push(JSON.stringify(takeSnapshot()))
  applySnapshot(JSON.parse(nextS) as Snapshot)
  showToast(pick('已重做', 'Redone'))
}

// ---------------------------------------------------------------------------
// Map switching / creation / legacy migration
// ---------------------------------------------------------------------------
function setActiveMap(id: string) {
  if (!maps.value.some((m) => m.id === id)) return
  activeMapId.value = id
  activeByContext[contextKey.value] = id
  selectedEdge.value = null
  confirmDelete.value = false
  const target = doc.value
  const inLayer = target.rooms.find((r) => r.z === target.viewLayer)
  selectedId.value = inLayer ? inLayer.id : (target.rooms[0]?.id ?? null)
  if (!inLayer && target.rooms[0]) target.viewLayer = target.rooms[0].z
  scheduleSave()
  nextTick(fitView)
}

watch(activeMapId, (id) => {
  if (id) {
    activeByContext[contextKey.value] = id
    scheduleSave()
  }
})

function resolveMapForContext(forceSwitch = false) {
  const ctx = contextKey.value
  const savedId = activeByContext[ctx]
  if (savedId && maps.value.some((m) => m.id === savedId)) {
    if (forceSwitch || activeMapId.value !== savedId) setActiveMap(savedId)
    return
  }
  const matching = maps.value
    .filter((m) => (props.gameId ? m.gameId === props.gameId : !m.gameId))
    .sort((a, b) => b.updatedAt - a.updatedAt)[0]
  if (matching) {
    setActiveMap(matching.id)
    return
  }
  // Create a fresh per-game (or default) map with a Start room.
  const title = props.gameTitle ? `${props.gameTitle}` : pick('我的迷宫地图', 'My Adventure Map')
  const created = createEmptyMap(uniqueTitle(title), props.gameId, true)
  maps.value.push(created)
  setActiveMap(created.id)
  nextTick(fitView)
}

function uniqueTitle(base: string): string {
  if (!maps.value.some((m) => m.title === base)) return base
  let i = 2
  while (maps.value.some((m) => m.title === `${base} (${i})`)) i++
  return `${base} (${i})`
}

function createNewMap() {
  const baseTitle = props.gameTitle
    ? `${props.gameTitle} · ${pick('地图', 'Map')}`
    : pick('未命名地图', 'Untitled Map')
  const firstName = nameInput.value.trim() || 'Start'
  const created = createEmptyMap(uniqueTitle(baseTitle), props.gameId, true)
  created.rooms[0].name = firstName
  maps.value.push(created)
  nameInput.value = ''
  past.value = []
  future.value = []
  setActiveMap(created.id)
  showToast(pick(`已新建地图「${created.title}」`, `Created map "${created.title}"`))
}

// Legacy localStorage import
const legacyCount = ref(0)
const showLegacyBanner = ref(false)

function checkLegacyStorage() {
  try {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY)
    if (!raw) return
    const arr = JSON.parse(raw)
    if (Array.isArray(arr) && arr.length > 0) {
      legacyCount.value = arr.length
      showLegacyBanner.value = localStorage.getItem(LEGACY_DISMISS_KEY) !== '1'
    }
  } catch (_) { /* ignore */ }
}

function dismissLegacyBanner() {
  showLegacyBanner.value = false
  try { localStorage.setItem(LEGACY_DISMISS_KEY, '1') } catch (_) { /* ignore */ }
}

function importLegacyBrowserMap() {
  try {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY)
    const arr = raw ? JSON.parse(raw) : null
    const rooms = sanitizeRooms(arr)
    if (!rooms.length) {
      showToast(pick('没有发现可导入的旧版房间数据。', 'No legacy room data found to import.'))
      return
    }
    const zList = Array.from(new Set(rooms.map((r) => r.z))).sort((a, b) => a - b)
    const imported: MapDoc = {
      id: makeId(),
      title: uniqueTitle(pick('旧版地图导入', 'Legacy Map Import')),
      ...(props.gameId ? { gameId: props.gameId } : {}),
      nextRoomNum: 1,
      viewLayer: zList.includes(0) ? 0 : (zList[0] ?? 0),
      rooms,
      updatedAt: Date.now()
    }
    maps.value.push(imported)
    dismissLegacyBanner()
    past.value = []
    future.value = []
    setActiveMap(imported.id)
    showToast(pick(`已导入 ${rooms.length} 个房间（原旧版数据未改动）`, `Imported ${rooms.length} rooms (original data untouched)`))
  } catch (_) {
    showToast(pick('旧版地图数据格式无法解析。', 'Could not parse legacy map data.'))
  }
}

// ---------------------------------------------------------------------------
// Direction stepping & room creation
// ---------------------------------------------------------------------------
function focusNameInputForNew() {
  afterCreatePending.value = true
  nextTick(() => {
    nameInputRef.value?.focus()
    nameInputRef.value?.select()
  })
}

function handleDirection(dirCode: DirCode) {
  isInteracting.value = false
  confirmDelete.value = false
  const srcId = selectedRoom.value && selectedRoom.value.z === doc.value.viewLayer ? selectedRoom.value.id : null
  const res = stepDirection(doc.value, srcId, dirCode, nameInput.value, bidirectionalLinks.value)
  const meta = DIR_META[dirCode]

  if (res.action === 'moved') {
    // Follow existing exit without creating a room; keep typed name input intact.
    const target = maps.value.find((m) => m.id === doc.value.id)
    if (target) {
      target.viewLayer = res.nextLayer
      target.updatedAt = Date.now()
    }
    selectedId.value = res.roomId
    showToast(pick(`沿 ${meta.name} 出口移动到「${res.connectedName}」`, `Moved via ${meta.name} exit to "${res.connectedName}"`))
    scheduleEnsureVisible(res.roomId)
    return
  }

  if (res.action === 'created-root') {
    pushHistory()
    applyResultDoc(res.doc)
    selectedId.value = res.roomId
    nameInput.value = ''
    showToast(pick(`已创建房间「${roomNameOf(res.roomId)}」`, `Created room "${roomNameOf(res.roomId)}"`))
    scheduleEnsureVisible(res.roomId)
    if (autoFocusName.value) focusNameInputForNew()
    return
  }

  if (res.action === 'connected-existing') {
    pushHistory()
    applyResultDoc(res.doc)
    selectedId.value = res.roomId
    // Keep typed name for a future new room since no new room was created.
    showToast(pick(`目标格已有房间，已连接并选中「${res.connectedName}」`, `Connected to existing room "${res.connectedName}"`))
    scheduleEnsureVisible(res.roomId)
    return
  }

  pushHistory()
  applyResultDoc(res.doc)
  selectedId.value = res.roomId
  nameInput.value = ''
  scheduleEnsureVisible(res.roomId)
  if (res.action === 'created') {
    const fromName = srcId ? doc.value.rooms.find((r) => r.id === srcId)?.name : ''
    const short = DIR_META[dirCode].short
    showToast(fromName
      ? pick(`从「${fromName}」向 ${short} 建了「${roomNameOf(res.roomId)}」`, `Created "${roomNameOf(res.roomId)}" ${meta.name} of "${fromName}"`)
      : pick(`已创建「${roomNameOf(res.roomId)}」`, `Created "${roomNameOf(res.roomId)}"`))
  }
  if (autoFocusName.value) focusNameInputForNew()
}

function ensureRoomVisible(roomId: string) {
  const r = doc.value.rooms.find((x) => x.id === roomId && x.z === doc.value.viewLayer)
  if (!r || viewportW.value <= 0 || viewportH.value <= 0) return
  const z = zoom.value
  const sx = r.x * z + panX.value + viewportW.value / 2
  const sy = r.y * z + panY.value + viewportH.value / 2
  const padX = Math.min(viewportW.value * 0.3, (ROOM_W / 2) * z + 70)
  const padY = Math.min(viewportH.value * 0.3, (ROOM_H / 2) * z + 56)
  let dx = 0, dy = 0
  if (sx < padX) dx = padX - sx
  else if (sx > viewportW.value - padX) dx = viewportW.value - padX - sx
  if (sy < padY) dy = padY - sy
  else if (sy > viewportH.value - padY) dy = viewportH.value - padY - sy
  if (dx || dy) { panX.value += dx; panY.value += dy }
}

function scheduleEnsureVisible(roomId: string) {
  nextTick(() => ensureRoomVisible(roomId))
}

function applyResultDoc(nextDoc: MapDoc) {
  const idx = maps.value.findIndex((m) => m.id === nextDoc.id)
  if (idx >= 0) maps.value[idx] = nextDoc
}

function roomNameOf(id: string | null): string {
  if (!id) return ''
  return doc.value.rooms.find((r) => r.id === id)?.name || ''
}

function onNameEnter(e: KeyboardEvent) {
  e.preventDefault()
  if (afterCreatePending.value && selectedRoom.value) {
    const nm = nameInput.value.trim()
    if (nm && nm !== selectedRoom.value.name) {
      pushHistory()
      selectedRoom.value.name = nm
      doc.value.updatedAt = Date.now()
      showToast(pick(`当前房间已命名为「${nm}」`, `Named current room "${nm}"`))
    } else {
      showToast(pick(`保留默认名称「${selectedRoom.value.name}」`, `Keeping "${selectedRoom.value.name}"`))
    }
  }
  if (afterCreatePending.value) nameInput.value = ''
  afterCreatePending.value = false
  nameInputRef.value?.blur()
  mapActive.value = true
  rootRef.value?.focus({ preventScroll: true })
}

function onNameEscape(e: KeyboardEvent) {
  e.preventDefault()
  afterCreatePending.value = false
  nameInput.value = ''
  ;(e.target as HTMLInputElement).blur()
  rootRef.value?.focus({ preventScroll: true })
}

// ---------------------------------------------------------------------------
// Edges: click to insert room, delete link
// ---------------------------------------------------------------------------
function onEdgeClick(e: VisualEdge) {
  mapActive.value = true
  selectedEdge.value = { key: e.key, sourceId: e.sourceId, targetId: e.targetId, dirCode: e.dirCode }
  confirmDelete.value = false
}

function insertOnSelectedEdge() {
  const info = selectedEdgeInfo.value
  if (!info) return
  pushHistory()
  const res = insertRoomBetween(doc.value, info.edge.sourceId, info.edge.targetId, info.edge.dirCode, nameInput.value)
  if (res.roomId) {
    applyResultDoc(res.doc)
    selectedId.value = res.roomId
    nameInput.value = ''
    selectedEdge.value = null
    showToast(pick(`已在连线中插入「${res.roomName}」`, `Inserted "${res.roomName}" on connection`))
    if (autoFocusName.value) focusNameInputForNew()
  }
}

function removeSelectedEdge() {
  const info = selectedEdgeInfo.value
  if (!info) return
  pushHistory()
  applyResultDoc(disconnectRooms(doc.value, info.edge.sourceId, info.edge.targetId, info.edge.dirCode, true))
  selectedEdge.value = null
  showToast(pick('已断开该连线（可撤销）', 'Connection removed (undoable)'))
}

// ---------------------------------------------------------------------------
// Selected room editing
// ---------------------------------------------------------------------------
function removeExit(roomId: string, targetId: string, dir: string) {
  const dc = (Object.keys(DIR_META) as DirCode[]).find((k) => DIR_META[k].name === dir)
  if (!dc) return
  pushHistory()
  const copy = cloneDoc(doc.value)
  disconnectRooms(copy, roomId, targetId, dc, false)
  applyResultDoc(copy)
}

function jumpToExitTarget(targetId: string) {
  const t = doc.value.rooms.find((r) => r.id === targetId)
  if (!t) return
  selectedId.value = t.id
  if (doc.value.viewLayer !== t.z) doc.value.viewLayer = t.z
  selectedEdge.value = null
}

function closeDeleteConfirm() {
  if (deleteTimer) clearTimeout(deleteTimer)
  confirmDelete.value = false
  deletePlan.value = null
}

function askDeleteRoom() {
  const r = selectedRoom.value
  if (!r) return
  if (confirmDelete.value && deletePlan.value && deletePlan.value.tier !== 'blocked') {
    executeConfirmedDelete()
    return
  }
  const plan = planRoomDeletion(doc.value, r.id)
  confirmDelete.value = true
  deletePlan.value = plan
  selectedEdge.value = null
  if (deleteTimer) clearTimeout(deleteTimer)
  deleteTimer = setTimeout(() => closeDeleteConfirm(), 12000)
}

function executeConfirmedDelete() {
  if (!confirmDelete.value || !deletePlan.value || deletePlan.value.tier === 'blocked') return
  const r = selectedRoom.value
  if (!r) { closeDeleteConfirm(); return }
  const out = planRoomDeletion(doc.value, r.id)
  if (!out.removed) { deletePlan.value = out; return }
  pushHistory()
  applyResultDoc(out.nextDoc)
  selectedId.value = out.nextSelectedId
  closeDeleteConfirm()
  if (out.changedLayer) nextTick(fitView)
  else if (out.nextSelectedId) scheduleEnsureVisible(out.nextSelectedId)
  if (out.bridged) {
    showToast(pick(`已删除「${r.name}」，并自动连通「${out.bridgeUName}」⇄「${out.bridgeDName}」（可撤销）`, `Deleted "${r.name}" and bridged "${out.bridgeUName}" ↔ "${out.bridgeDName}" (undoable)`))
  } else {
    showToast(pick(`已删除「${r.name}」及相关连线（可撤销 Ctrl+Z）`, `Deleted "${r.name}" and its links (Ctrl+Z to undo)`))
  }
  focusMapRoot()
}

function jumpToCrossExits() {
  closeDeleteConfirm()
  flashCrossExits.value = true
  if (flashTimer) clearTimeout(flashTimer)
  flashTimer = setTimeout(() => { flashCrossExits.value = false }, 2600)
  nextTick(() => {
    const chip = rootRef.value?.querySelector('.mt-exit-chip[data-cross="1"]')
    chip?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  })
  showToast(pick('请在右侧出口列表删除部分跨层出口后再删除该房间', 'Remove some cross-layer exits in the list first, then delete the room'))
  focusMapRoot()
}

function centerOnRoom(r: MapRoom | null | undefined) {
  if (!r) { fitView(); return }
  if (doc.value.viewLayer !== r.z) doc.value.viewLayer = r.z
  selectedId.value = r.id
  panX.value = -r.x * zoom.value
  panY.value = -r.y * zoom.value
}

function focusMapRoot() {
  nextTick(() => {
    mapActive.value = true
    rootRef.value?.focus({ preventScroll: true })
  })
}

function editSelectedName() {
  if (!selectedRoom.value) return
  nextTick(() => {
    roomNameEditRef.value?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    roomNameEditRef.value?.focus({ preventScroll: true })
    roomNameEditRef.value?.select()
  })
}

function onRoomNameEditDone() {
  roomNameEditRef.value?.blur()
  focusMapRoot()
}

const gotoResults = computed(() => fuzzyFilterRooms(doc.value.rooms, gotoQuery.value).slice(0, 30))

watch(gotoQuery, () => { gotoActiveIdx.value = 0 })

function closeOtherPopups() {
  closeDeleteConfirm()
  noteDraftOpen.value = false
  gotoOpen.value = false
}

function openNoteDraft() {
  if (!selectedRoom.value) return
  closeOtherPopups()
  showHelp.value = false
  noteDraft.value = ''
  noteDraftOpen.value = true
  nextTick(() => noteInputRef.value?.focus())
}

function saveNoteDraft() {
  if (!noteDraftOpen.value) return
  const txt = noteDraft.value.trim()
  const r = selectedRoom.value
  noteDraftOpen.value = false
  noteDraft.value = ''
  if (txt && r) {
    pushHistory()
    r.notes = r.notes.trim() ? r.notes.replace(/\s+$/, '') + '\n\n' + txt : txt
    doc.value.updatedAt = Date.now()
    showToast(pick(`已为「${r.name}」追加一条笔记`, `Added a note to "${r.name}"`))
  } else {
    showToast(pick('笔记为空，已取消', 'Empty note — cancelled'))
  }
  focusMapRoot()
}

function cancelNoteDraft() {
  noteDraftOpen.value = false
  noteDraft.value = ''
  focusMapRoot()
}

function openGoto() {
  closeOtherPopups()
  showHelp.value = false
  gotoQuery.value = ''
  gotoActiveIdx.value = 0
  gotoOpen.value = true
  nextTick(() => gotoInputRef.value?.focus())
}

function closeGoto(restoreFocus = true) {
  gotoOpen.value = false
  gotoQuery.value = ''
  if (restoreFocus) focusMapRoot()
}

function gotoMove(delta: number) {
  const n = gotoResults.value.length
  if (!n) return
  gotoActiveIdx.value = ((gotoActiveIdx.value + delta) % n + n) % n
}

function jumpToGotoRoom(r?: MapRoom) {
  const target = r || gotoResults.value[gotoActiveIdx.value]
  if (!target) return
  closeGoto(false)
  selectedEdge.value = null
  nextTick(() => {
    centerOnRoom(target)
    focusMapRoot()
  })
  showToast(pick(`已跳转到 L${target.z}「${target.name}」`, `Jumped to L${target.z} "${target.name}"`))
}

function jumpExtremal(side: 'top' | 'left' | 'bottom' | 'right') {
  const target = pickExtremalRoom(visibleRooms.value, side, selectedId.value)
  if (!target) { showToast(pick('当前楼层还没有房间', 'No rooms on this floor')); return }
  selectedId.value = target.id
  centerOnRoom(target)
  const labelZh = { top: '最上方', left: '最左侧', bottom: '最下方', right: '最右侧' }[side]
  const labelEn = { top: 'Topmost', left: 'Leftmost', bottom: 'Bottommost', right: 'Rightmost' }[side]
  showToast(pick(`已跳到${labelZh}房间「${target.name}」`, `${labelEn}: "${target.name}"`))
}

// ---------------------------------------------------------------------------
// Pan & zoom on canvas
// ---------------------------------------------------------------------------
const viewportW = ref(900)
const viewportH = ref(460)
const zoom = ref(1)
const panX = ref(0)
const panY = ref(0)

const worldTransform = computed(() => `translate(${(viewportW.value / 2 + panX.value).toFixed(1)} ${(viewportH.value / 2 + panY.value).toFixed(1)}) scale(${zoom.value.toFixed(4)})`)

function clientToWorld(clientX: number, clientY: number) {
  const svg = svgRef.value
  if (!svg) return { x: 0, y: 0 }
  const rect = svg.getBoundingClientRect()
  const sx = clientX - rect.left
  const sy = clientY - rect.top
  return {
    x: (sx - viewportW.value / 2 - panX.value) / zoom.value,
    y: (sy - viewportH.value / 2 - panY.value) / zoom.value
  }
}

function fitView() {
  const rooms = visibleRooms.value
  if (!rooms.length) {
    zoom.value = 1
    panX.value = 0
    panY.value = 0
    return
  }
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
  for (const r of rooms) {
    minX = Math.min(minX, r.x - ROOM_W / 2)
    maxX = Math.max(maxX, r.x + ROOM_W / 2)
    minY = Math.min(minY, r.y - ROOM_H / 2)
    maxY = Math.max(maxY, r.y + ROOM_H / 2)
  }
  const w = Math.max(220, maxX - minX + 110)
  const h = Math.max(160, maxY - minY + 110)
  const z = clamp(Math.min(viewportW.value / w, viewportH.value / h), 0.3, 1.35)
  zoom.value = Number(z.toFixed(4))
  panX.value = -((minX + maxX) / 2) * z
  panY.value = -((minY + maxY) / 2) * z
}

function zoomBy(factor: number) {
  const nz = clamp(zoom.value * factor, 0.3, 2.8)
  zoom.value = Number(nz.toFixed(4))
}

function onWheel(e: WheelEvent) {
  mapActive.value = true
  const svg = svgRef.value
  if (!svg) return
  const rect = svg.getBoundingClientRect()
  const px = e.clientX - rect.left - viewportW.value / 2
  const py = e.clientY - rect.top - viewportH.value / 2
  const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12
  const nz = clamp(zoom.value * factor, 0.3, 2.8)
  panX.value = px - ((px - panX.value) / zoom.value) * nz
  panY.value = py - ((py - panY.value) / zoom.value) * nz
  zoom.value = Number(nz.toFixed(4))
}

let panDrag: { sx: number, sy: number, px: number, py: number, moved: boolean } | null = null

function startPan(e: PointerEvent) {
  mapActive.value = true
  if (e.button !== 0) return
  panDrag = { sx: e.clientX, sy: e.clientY, px: panX.value, py: panY.value, moved: false }
  isInteracting.value = true
  window.addEventListener('pointermove', onPanMove)
  window.addEventListener('pointerup', onPanEnd)
}

function onPanMove(e: PointerEvent) {
  if (!panDrag) return
  const dx = e.clientX - panDrag.sx
  const dy = e.clientY - panDrag.sy
  if (Math.hypot(dx, dy) > 3) panDrag.moved = true
  panX.value = panDrag.px + dx
  panY.value = panDrag.py + dy
}

function onPanEnd() {
  const wasClick = panDrag && !panDrag.moved
  panDrag = null
  isInteracting.value = false
  if (wasClick) {
    selectedEdge.value = null
    confirmDelete.value = false
  }
  window.removeEventListener('pointermove', onPanMove)
  window.removeEventListener('pointerup', onPanEnd)
}

// ---------------------------------------------------------------------------
// Drag room body to reposition
// ---------------------------------------------------------------------------
let roomDrag: { id: string, sx: number, sy: number, rx: number, ry: number, moved: boolean } | null = null

function onRoomPointerDown(r: MapRoom, e: PointerEvent) {
  if (e.button !== 0) return
  mapActive.value = true
  selectedId.value = r.id
  selectedEdge.value = null
  confirmDelete.value = false
  roomDrag = { id: r.id, sx: e.clientX, sy: e.clientY, rx: r.x, ry: r.y, moved: false }
  isInteracting.value = true
  window.addEventListener('pointermove', onRoomDragMove)
  window.addEventListener('pointerup', onRoomDragEnd)
}

function onRoomDragMove(e: PointerEvent) {
  if (!roomDrag) return
  const dx = (e.clientX - roomDrag.sx) / zoom.value
  const dy = (e.clientY - roomDrag.sy) / zoom.value
  if (!roomDrag.moved && Math.hypot(dx, dy) > 4) {
    pushHistory()
    roomDrag.moved = true
  }
  if (roomDrag.moved) {
    const r = doc.value.rooms.find((x) => x.id === roomDrag!.id)
    if (r) {
      r.x = snap(roomDrag.rx + dx)
      r.y = snap(roomDrag.ry + dy)
      doc.value.updatedAt = Date.now()
    }
  }
}

function onRoomDragEnd() {
  roomDrag = null
  isInteracting.value = false
  window.removeEventListener('pointermove', onRoomDragMove)
  window.removeEventListener('pointerup', onRoomDragEnd)
}

// ---------------------------------------------------------------------------
// Drag from edge midpoint / corner handle to draw a connection
// ---------------------------------------------------------------------------
const linkDrag = ref<{ sourceId: string, dirCode: DirCode, hx: number, hy: number, wx: number, wy: number, overId: string | null } | null>(null)

function handleScreenPoint(room: MapRoom, dirCode: DirCode) {
  const h = HANDLES.find((x) => x.dirCode === dirCode)!
  return { hx: room.x + h.cx, hy: room.y + h.cy }
}

function startHandleDrag(r: MapRoom, dirCode: DirCode, e: PointerEvent) {
  if (e.button !== 0) return
  e.preventDefault()
  e.stopPropagation()
  mapActive.value = true
  selectedId.value = r.id
  selectedEdge.value = null
  const { hx, hy } = handleScreenPoint(r, dirCode)
  linkDrag.value = { sourceId: r.id, dirCode, hx, hy, wx: hx, wy: hy, overId: null }
  isInteracting.value = true
  window.addEventListener('pointermove', onLinkDragMove)
  window.addEventListener('pointerup', onLinkDragEnd)
  window.addEventListener('pointercancel', onLinkDragCancel)
}

function roomUnderPoint(wx: number, wy: number, excludeId: string) {
  for (const r of visibleRooms.value) {
    if (r.id === excludeId) continue
    if (Math.abs(wx - r.x) <= ROOM_W / 2 && Math.abs(wy - r.y) <= ROOM_H / 2) return r
  }
  return null
}

function onLinkDragMove(e: PointerEvent) {
  if (!linkDrag.value) return
  const pt = clientToWorld(e.clientX, e.clientY)
  const over = roomUnderPoint(pt.x, pt.y, linkDrag.value.sourceId)
  linkDrag.value.wx = pt.x
  linkDrag.value.wy = pt.y
  linkDrag.value.overId = over ? over.id : null
}

function cleanupLinkDragListeners() {
  window.removeEventListener('pointermove', onLinkDragMove)
  window.removeEventListener('pointerup', onLinkDragEnd)
  window.removeEventListener('pointercancel', onLinkDragCancel)
}

function onLinkDragCancel() {
  linkDrag.value = null
  isInteracting.value = false
  cleanupLinkDragListeners()
}

function onLinkDragEnd(e: PointerEvent) {
  const d = linkDrag.value
  linkDrag.value = null
  isInteracting.value = false
  cleanupLinkDragListeners()
  if (!d) return

  const pt = clientToWorld(e.clientX, e.clientY)
  if (Math.hypot(pt.x - d.hx, pt.y - d.hy) < 22) return // bare click on handle -> ignore

  const over = d.overId ? doc.value.rooms.find((r) => r.id === d.overId) : roomUnderPoint(pt.x, pt.y, d.sourceId)
  pushHistory()

  if (over) {
    const copy = cloneDoc(doc.value)
    const conn = connectRooms(copy, d.sourceId, over.id, d.dirCode, bidirectionalLinks.value)
    applyResultDoc(copy)
    selectedId.value = d.sourceId
    const short = DIR_META[d.dirCode].short
    showToast(conn.reciprocalAdded || !bidirectionalLinks.value
      ? pick(`已连线：${short} → 「${over.name}」`, `Linked ${short} → "${over.name}"`)
      : pick(`已连接（单向，目标反向口已占用）到「${over.name}」`, `Linked to "${over.name}" (one-way)`))
    return
  }

  // Dropped on empty space: create a new room right there and connect it from the handle direction.
  const copy = cloneDoc(doc.value)
  const src = copy.rooms.find((r) => r.id === d.sourceId)
  const z = src ? src.z : doc.value.viewLayer
  let nx = snap(pt.x)
  let ny = snap(pt.y)
  if (copy.rooms.some((r) => overlapsRoom(r, nx, ny, z))) {
    const spot = findFreeSpot(copy.rooms, nx, ny, z)
    nx = spot.x
    ny = spot.y
  }
  const name = allocateRoomName(copy, nameInput.value)
  const newRoom: MapRoom = { id: makeId(), name, notes: '', exits: [], x: nx, y: ny, z }
  copy.rooms.push(newRoom)
  connectRooms(copy, d.sourceId, newRoom.id, d.dirCode, bidirectionalLinks.value)
  copy.viewLayer = z
  applyResultDoc(copy)
  selectedId.value = newRoom.id
  nameInput.value = ''
  showToast(pick(`拉线新建了「${name}」（${DIR_META[d.dirCode].short}）`, `Drag-linked new room "${name}" (${DIR_META[d.dirCode].short})`))
  if (autoFocusName.value) focusNameInputForNew()
}

// ---------------------------------------------------------------------------
// Layers
// ---------------------------------------------------------------------------
function changeViewLayer(z: number) {
  const target = doc.value
  target.viewLayer = z
  target.updatedAt = Date.now()
  if (!selectedRoom.value || selectedRoom.value.z !== z) {
    selectedId.value = target.rooms.find((r) => r.z === z)?.id ?? null
  }
  selectedEdge.value = null
  nextTick(fitView)
}

function stepLayer(delta: number) {
  const nz = nextOccupiedLayer(doc.value.rooms, doc.value.viewLayer, delta)
  if (nz === null) {
    showToast(delta > 0
      ? pick(`已是最高有房间的楼层（L${doc.value.viewLayer}），按 > 可建更高层`, `Highest floor with rooms (L${doc.value.viewLayer}). Press > to build higher.`)
      : pick(`已是最低有房间的楼层（L${doc.value.viewLayer}），按 < 可建更低层`, `Lowest floor with rooms (L${doc.value.viewLayer}). Press < to build lower.`))
    return
  }
  changeViewLayer(nz)
}

// ---------------------------------------------------------------------------
// Import / export
// ---------------------------------------------------------------------------
function triggerImport() {
  fileInputRef.value?.click()
}

async function onImportFile(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  try {
    const text = await file.text()
    const imported = parseImportedMapJson(text, file.name.replace(/\.json$/i, ''))
    imported.title = uniqueTitle(imported.title)
    maps.value.push(imported)
    past.value = []
    future.value = []
    setActiveMap(imported.id)
    showToast(pick(`已导入 ${imported.rooms.length} 个房间`, `Imported ${imported.rooms.length} rooms`))
  } catch (err) {
    showToast((err as Error).message || pick('导入失败：文件格式不正确', 'Import failed: invalid file'))
  }
}

function exportJson() {
  downloadBlob(new Blob([serializeLegacyRooms(doc.value)], { type: 'application/json;charset=utf-8' }), 'if_map_data.json')
  showToast(pick('已导出 JSON 备份（兼容旧版格式）', 'Exported JSON backup (legacy-compatible)'))
}

function exportPng() {
  if (!visibleRooms.value.length) {
    showToast(pick('当前楼层还没有房间可导出', 'No rooms on this layer to export'))
    return
  }
  const dark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  downloadMapPng(cloneDoc(doc.value), doc.value.viewLayer, dark)
    .then(() => showToast(pick('已导出整张地图 PNG 图片', 'Exported full map as PNG')))
    .catch(() => showToast(pick('PNG 导出失败，请重试', 'PNG export failed, please retry')))
}

function exportNotes(format: 'md' | 'txt') {
  downloadNotes(cloneDoc(doc.value), format, isEn.value ? 'en' : 'zh')
  showToast(pick(`已导出 ${format.toUpperCase()} 地图笔记`, `Exported ${format.toUpperCase()} map notes`))
}

// ---------------------------------------------------------------------------
// Keyboard handling & focus isolation with Parchment
// ---------------------------------------------------------------------------
const mapActive = ref(false)
const inputFocused = ref(false)

function isTextInput(el: Element | null): boolean {
  if (!el) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (el as HTMLElement).isContentEditable
}

const hotkeyState = computed<'ready' | 'suspended' | 'typing'>(() => {
  if (inputFocused.value) return 'typing'
  return mapActive.value ? 'ready' : 'suspended'
})

const hotkeyLabel = computed(() => {
  if (hotkeyState.value === 'typing') return pick('输入中 · 方向键已暂停', 'Typing · arrows paused')
  if (hotkeyState.value === 'suspended') return pick('快捷键挂起 · 点击地图激活', 'Hotkeys paused · click map to activate')
  return pick('方向键就绪 hjklyubn', 'Hotkeys ready: hjklyubn')
})

const PAN_STEP = 70

function onKeydown(e: KeyboardEvent) {
  // Never intercept IME composition (Chinese/Japanese input candidates).
  if (e.isComposing || (e as KeyboardEvent & { keyCode?: number }).keyCode === 229) return

  // ---- Modal / popup layer priority (only inside the map area) ----
  if (confirmDelete.value && deletePlan.value) {
    if (e.key === 'Escape') { e.preventDefault(); closeDeleteConfirm(); return }
    if ((e.key === 'Enter' || e.key === 'Delete') && !e.ctrlKey && !e.metaKey) {
      e.preventDefault()
      e.stopPropagation()
      executeConfirmedDelete()
    }
    return
  }
  if (noteDraftOpen.value) {
    if (e.key === 'Escape') { e.preventDefault(); cancelNoteDraft(); return }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); saveNoteDraft(); return }
    return
  }
  if (gotoOpen.value) {
    if (e.key === 'Escape') { e.preventDefault(); closeGoto(); return }
    if (e.key === 'ArrowDown') { e.preventDefault(); gotoMove(1); return }
    if (e.key === 'ArrowUp') { e.preventDefault(); gotoMove(-1); return }
    if (e.key === 'Enter') { e.preventDefault(); jumpToGotoRoom(); return }
    return
  }
  if (showHelp.value) {
    if (e.key === 'Escape' || e.key === '?') { e.preventDefault(); showHelp.value = false }
    return
  }

  // Allow Esc to blur focused input and return keyboard control to map.
  if (e.key === 'Escape' && isTextInput(document.activeElement)) {
    (document.activeElement as HTMLElement).blur()
    mapActive.value = true
    rootRef.value?.focus({ preventScroll: true })
    return
  }

  if (!mapActive.value) return
  if (!rootRef.value || !rootRef.value.getClientRects().length) return // hidden via v-show
  if (isTextInput(document.activeElement)) return

  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
    e.preventDefault()
    undo()
    return
  }
  if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
    e.preventDefault()
    redo()
    return
  }

  const code = e.code || ''

  // Extremal room jump: Shift+WASD or Alt/Option+WASD (physical key codes -> immune to capitals & Mac ∑/å/ß chars).
  const extMap: Record<string, 'top' | 'left' | 'bottom' | 'right'> = { KeyW: 'top', KeyA: 'left', KeyS: 'bottom', KeyD: 'right' }
  if ((e.shiftKey || e.altKey) && !e.ctrlKey && !e.metaKey && extMap[code]) {
    e.preventDefault()
    jumpExtremal(extMap[code])
    return
  }

  if (e.ctrlKey || e.metaKey || e.altKey) return

  if (e.key === 'Escape') {
    if (linkDrag.value) onLinkDragCancel()
    selectedEdge.value = null
    closeDeleteConfirm()
    noteDraftOpen.value = false
    gotoOpen.value = false
    return
  }
  if (e.key === '?' || (code === 'Slash' && e.shiftKey)) {
    e.preventDefault()
    showHelp.value = true
    return
  }
  if (e.key === 'PageUp' || e.key === ']') {
    e.preventDefault()
    stepLayer(1)
    return
  }
  if (e.key === 'PageDown' || e.key === '[') {
    e.preventDefault()
    stepLayer(-1)
    return
  }
  if (e.key === '>') {
    e.preventDefault()
    handleDirection('up')
    return
  }
  if (e.key === '<') {
    e.preventDefault()
    handleDirection('down')
    return
  }

  // Pan viewport with arrow keys or WASD (does NOT move selection).
  const panMap: Record<string, [number, number]> = {
    ArrowUp: [0, 1], KeyW: [0, 1],
    ArrowDown: [0, -1], KeyS: [0, -1],
    ArrowLeft: [1, 0], KeyA: [1, 0],
    ArrowRight: [-1, 0], KeyD: [-1, 0]
  }
  const pk = panMap[e.key] || panMap[code]
  if (pk) {
    e.preventDefault()
    panX.value += pk[0] * PAN_STEP
    panY.value += pk[1] * PAN_STEP
    return
  }

  // Zoom with = / -
  if (e.key === '=' || e.key === '+' || code === 'Equal' || code === 'NumpadAdd') {
    e.preventDefault()
    zoomBy(1.15)
    return
  }
  if (e.key === '-' || e.key === '_' || code === 'Minus' || code === 'NumpadSubtract') {
    e.preventDefault()
    zoomBy(1 / 1.15)
    return
  }
  if (e.key === ' ' || code === 'Space') {
    e.preventDefault()
    centerOnRoom(selectedRoom.value)
    return
  }
  if (e.key === 'Enter') {
    e.preventDefault()
    editSelectedName()
    return
  }
  // Mac main-key "delete" emits Backspace; full-size/Mac Fn+Delete emits Delete. Support both on canvas only.
  if (e.key === 'Delete' || e.key === 'Backspace') {
    e.preventDefault()
    askDeleteRoom()
    return
  }
  if (e.key === "'" || code === 'Quote') {
    e.preventDefault()
    openNoteDraft()
    return
  }
  if (code === 'KeyG') {
    e.preventDefault()
    openGoto()
    return
  }

  if (!e.shiftKey) {
    const dc = KEY_TO_DIR[e.key.toLowerCase()]
    if (dc) {
      e.preventDefault()
      handleDirection(dc)
    }
  }
}

function onDocumentPointerDown(e: PointerEvent) {
  const target = e.target as Node | null
  if (rootRef.value && target && !rootRef.value.contains(target)) {
    mapActive.value = false
  }
}

function onWindowBlur() {
  // Clicking into the Parchment iframe blurs the parent window -> suspend map hotkeys immediately.
  mapActive.value = false
}

function onFocusIn(e: FocusEvent) {
  inputFocused.value = isTextInput(e.target as Element)
}

function onFocusOut() {
  setTimeout(() => { inputFocused.value = isTextInput(document.activeElement) }, 0)
}

function onStorage(e: StorageEvent) {
  if (e.key !== MAP_STORAGE_KEY || !e.newValue || isInteracting.value) return
  try {
    const parsed = JSON.parse(e.newValue)
    if (Array.isArray(parsed.maps)) {
      maps.value = parsed.maps.map(sanitizeMapDoc).filter((m): m is MapDoc => !!m)
    }
  } catch (_) { /* ignore */ }
}

// ---------------------------------------------------------------------------
// Lifecycle
// ---------------------------------------------------------------------------
let resizeObserver: ResizeObserver | null = null
let watchStop: (() => void) | null = null

onMounted(() => {
  // Load stored maps safely.
  try {
    const raw = localStorage.getItem(MAP_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && Array.isArray(parsed.maps)) {
        maps.value = parsed.maps.map(sanitizeMapDoc).filter((m): m is MapDoc => !!m)
        if (parsed.activeByContext && typeof parsed.activeByContext === 'object') {
          Object.assign(activeByContext, parsed.activeByContext)
        }
      }
    }
    autoFocusName.value = localStorage.getItem('ifplay-map-autofocus') === '1'
  } catch (_) { /* ignore */ }

  resolveMapForContext(true)
  checkLegacyStorage()

  nextTick(() => {
    if (svgRef.value) {
      const rect = svgRef.value.getBoundingClientRect()
      if (rect.width > 0) viewportW.value = rect.width
      if (rect.height > 0) viewportH.value = rect.height
      fitView()
      resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const w = entry.contentRect.width
          const h = entry.contentRect.height
          if (w > 0 && h > 0) {
            viewportW.value = w
            viewportH.value = h
          }
        }
      })
      resizeObserver.observe(svgRef.value)
    }
  })

  watch(() => props.gameId, () => {
    resolveMapForContext(true)
  })

  watch(autoFocusName, (v) => {
    try { localStorage.setItem('ifplay-map-autofocus', v ? '1' : '0') } catch (_) { /* ignore */ }
  })

  window.addEventListener('keydown', onKeydown)
  window.addEventListener('blur', onWindowBlur)
  window.addEventListener('storage', onStorage)
  document.addEventListener('pointerdown', onDocumentPointerDown)
  document.addEventListener('focusin', onFocusIn)
  document.addEventListener('focusout', onFocusOut)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('blur', onWindowBlur)
  window.removeEventListener('storage', onStorage)
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  document.removeEventListener('focusin', onFocusIn)
  document.removeEventListener('focusout', onFocusOut)
  if (resizeObserver) resizeObserver.disconnect()
  if (saveTimer) { clearTimeout(saveTimer); saveNow() }
  if (deleteTimer) clearTimeout(deleteTimer)
  if (flashTimer) clearTimeout(flashTimer)
  if (toastTimer) clearTimeout(toastTimer)
  cleanupLinkDragListeners()
  window.removeEventListener('pointermove', onRoomDragMove)
  window.removeEventListener('pointerup', onRoomDragEnd)
  window.removeEventListener('pointermove', onPanMove)
  window.removeEventListener('pointerup', onPanEnd)
  watchStop?.()
})

// Compass display layout (3x3 grid around center)
const COMPASS_BUTTONS: Array<{ dir: DirCode, cls: string }> = [
  { dir: 'nw', cls: 'c-nw' }, { dir: 'n', cls: 'c-n' }, { dir: 'ne', cls: 'c-ne' },
  { dir: 'w', cls: 'c-w' }, { dir: 'e', cls: 'c-e' },
  { dir: 'sw', cls: 'c-sw' }, { dir: 's', cls: 'c-s' }, { dir: 'se', cls: 'c-se' }
]

function compassTitle(dc: DirCode): string {
  const m = DIR_META[dc]
  return pick(`${m.zh}（快捷键 ${m.key || ''}）`, `${m.name} (key ${m.key || ''})`)
}

// Expose helpers for parent components.
defineExpose({ fitView, handleDirection })
</script>

<template>
  <div
    ref="rootRef"
    class="maptool"
    :class="`is-${mode}`"
    tabindex="-1"
    data-testid="maptool"
    :data-map-active="mapActive ? '1' : '0'"
    :data-input-focused="inputFocused ? '1' : '0'"
    @pointerdown="mapActive = true"
  >
    <!-- Legacy import notice -->
    <div v-if="showLegacyBanner" class="mt-legacy-banner">
      <span>{{ pick(`检测到旧版地图数据（${legacyCount} 个房间）。`, `Found legacy map data (${legacyCount} rooms).`) }}</span>
      <div class="mt-legacy-actions">
        <button type="button" class="if-btn if-btn-primary if-btn-sm" @click="importLegacyBrowserMap">{{ pick('导入副本（不覆盖原数据）', 'Import copy (keep original)') }}</button>
        <button type="button" class="if-btn if-btn-ghost if-btn-sm" @click="dismissLegacyBanner">{{ pick('忽略', 'Dismiss') }}</button>
      </div>
    </div>

    <!-- Map selector & layer bar -->
    <div class="mt-bar mt-bar-maps">
      <label class="mt-sr-only" :for="'mt-map-select-' + uid">{{ pick('选择地图', 'Select map') }}</label>
      <select :id="'mt-map-select-' + uid" v-model="activeMapId" class="mt-select map-picker-select" :title="pick('切换地图（不同游戏自动分开存图）', 'Switch map (saved separately per game)')">        <option v-for="m in sortedMapsForPicker" :key="m.id" :value="m.id">
          {{ m.title }} ({{ m.rooms.length }})
        </option>
      </select>
      <button type="button" class="if-btn if-btn-secondary if-btn-sm" title="New map" @click="createNewMap">＋ {{ mode === 'full' ? pick('新建地图', 'New Map') : pick('新图', 'New') }}</button>

      <div class="mt-layer-box" :title="pick('切换当前查看的楼层（PageUp / PageDown）', 'Switch visible floor (PageUp / PageDown)')">
        <button type="button" class="mt-mini-btn" @click="stepLayer(-1)" :aria-label="pick('下一层', 'Floor below')">‹</button>
        <div class="mt-layer-pills">
          <button
            v-for="z in layers"
            :key="z"
            type="button"
            class="mt-layer-pill"
            :class="{ active: z === doc.viewLayer }"
            @click="changeViewLayer(z)"
          >L{{ z }}</button>
        </div>
        <button type="button" class="mt-mini-btn" @click="stepLayer(1)" :aria-label="pick('上一层', 'Floor above')">›</button>
      </div>
    </div>

    <!-- Name input + undo/import/export bar -->
    <div class="mt-bar mt-bar-name">
      <div class="mt-name-field">
        <label class="mt-field-label" :for="'mt-name-' + uid">{{ pick('名称', 'Name') }}</label>
        <input
          :id="'mt-name-' + uid"
          ref="nameInputRef"
          v-model="nameInput"
          class="mt-input mt-name-input"
          type="text"
          :placeholder="namePlaceholder"
          :title="pick('填好后按方向键建房间；留空则自动用 Room #编号，绝不拼接方向词。回车确认并返回画布。', 'Fill in and press a direction key; leave blank for Room #num. Never appends direction words. Enter returns to canvas.')"
          @keydown.enter.stop="onNameEnter"
          @keydown.esc.stop="onNameEscape"
        />
      </div>
      <div class="mt-undo-group">
        <button type="button" class="mt-mini-btn" :disabled="!past.length" @click="undo" :title="pick('撤销 (Ctrl+Z)', 'Undo (Ctrl+Z)')">↶</button>
        <button type="button" class="mt-mini-btn" :disabled="!future.length" @click="redo" :title="pick('重做 (Ctrl+Y)', 'Redo (Ctrl+Y)')">↷</button>
      </div>
    </div>

    <!-- Compass + options -->
    <div class="mt-compass-row">
      <div class="mt-compass" role="group" :aria-label="pick('方向罗盘', 'Compass')">
        <button
          v-for="b in COMPASS_BUTTONS"
          :key="b.dir"
          type="button"
          class="mt-compass-btn"
          :class="b.cls"
          :title="compassTitle(b.dir)"
          @click="handleDirection(b.dir)"
        >
          <span class="mc-label">{{ DIR_META[b.dir].short }}</span>
          <kbd class="mc-key">{{ DIR_META[b.dir].key }}</kbd>
        </button>
        <button type="button" class="mt-compass-center" :title="pick('适应当前楼层全部房间', 'Fit all rooms on this layer')" @click="fitView">⌖</button>
      </div>

      <div class="mt-compass-side">
        <div class="mt-v-buttons">
          <button type="button" class="if-btn if-btn-secondary if-btn-sm" title="Upper floor (>)" @click="handleDirection('up')">↑ {{ pick('上层', 'Up') }} <kbd>&gt;</kbd></button>
          <button type="button" class="if-btn if-btn-secondary if-btn-sm" title="Lower floor (<)" @click="handleDirection('down')">↓ {{ pick('下层', 'Down') }} <kbd>&lt;</kbd></button>
        </div>
        <label class="mt-check" :title="pick('每次新建房间后自动把光标放进名称框，输入名字回车改名，直接回车保留默认名', 'After each new room, focus the name input: type a name + Enter to rename, or Enter to keep Room #num')">
          <input type="checkbox" v-model="autoFocusName" />
          <span>{{ pick('建房后输入名称', 'Name after build') }}</span>
        </label>
        <label class="mt-check" :title="pick('新建/拉线连接时自动补上反向出口；取消勾选可画单向通道', 'Automatically add reverse exit when connecting; uncheck for one-way passages')">
          <input type="checkbox" v-model="bidirectionalLinks" />
          <span>{{ pick('双向连接', 'Two-way links') }}</span>
        </label>
        <div class="mt-status-pill" :class="`is-${hotkeyState}`">
          <span class="mt-status-dot"></span>
          <span>{{ hotkeyLabel }}</span>
        </div>
      </div>
    </div>

    <!-- Edge action bar (shown when a connection line is clicked) -->
    <div v-if="selectedEdgeInfo" class="mt-edge-bar" data-testid="edge-bar">
      <div class="mt-edge-desc">
        <span class="if-mono">{{ selectedEdgeInfo.edge.bidirectional ? '↔' : '→' }}</span>
        <strong>{{ selectedEdgeInfo.sourceName }}</strong>
        <span class="mt-edge-dir if-mono">{{ DIR_META[selectedEdgeInfo.edge.dirCode].name }}</span>
        <strong>{{ selectedEdgeInfo.targetName }}</strong>
      </div>
      <div class="mt-edge-actions">
        <button type="button" class="if-btn if-btn-primary if-btn-sm" data-testid="insert-room-btn" @click="insertOnSelectedEdge">
          ＋ {{ pick('在此插入房间', 'Insert room here') }}
        </button>
        <button type="button" class="if-btn if-btn-secondary if-btn-sm" @click="removeSelectedEdge">{{ pick('断开连线', 'Disconnect') }}</button>
        <button type="button" class="if-btn if-btn-ghost if-btn-sm" @click="selectedEdge = null">✕</button>
      </div>
    </div>

    <!-- Canvas + side inspector -->
    <div class="mt-body">
      <div class="mt-canvas-col">
        <div class="mt-canvas-wrap" :class="{ 'is-linking': !!linkDrag }">
          <svg
            ref="svgRef"
            class="mt-svg"
            :viewBox="`0 0 ${viewportW} ${viewportH}`"
            @wheel.prevent="onWheel"
            role="img"
            :aria-label="pick('房间布局地图画布', 'Room layout map canvas')"
          >
            <defs>
              <pattern :id="uid + '-grid'" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="1.2" cy="1.2" r="1" class="mt-grid-dot" />
              </pattern>
              <marker :id="uid + '-arrow'" markerWidth="9" markerHeight="9" refX="7.5" refY="4.5" orient="auto-start-reverse" markerUnits="userSpaceOnUse">
                <path d="M0,0.8 L8.5,4.5 L0,8.2 Z" class="mt-arrow-head" />
              </marker>
              <marker :id="uid + '-preview-arrow'" markerWidth="9" markerHeight="9" refX="7.5" refY="4.5" orient="auto" markerUnits="userSpaceOnUse">
                <path d="M0,0.8 L8.5,4.5 L0,8.2 Z" class="mt-preview-head" />
              </marker>
            </defs>

            <g :transform="worldTransform">
              <!-- Infinite-feel gridded pan surface -->
              <rect x="-50000" y="-50000" width="100000" height="100000" :fill="`url(#${uid}-grid)`" class="mt-pan-surface" @pointerdown="startPan" />

              <!-- Edges -->
              <g
                v-for="e in visualEdges"
                :key="e.key"
                class="mt-edge"
                :class="{ 'is-selected': selectedEdge?.key === e.key }"
                :data-source="e.sourceId"
                :data-target="e.targetId"
                @click.stop="onEdgeClick(e)"
                @dblclick.stop="onEdgeClick(e); insertOnSelectedEdge()"
              >
                <path :d="e.d" class="mt-edge-hit" fill="none" />
                <path
                  :d="e.d"
                  class="mt-edge-line"
                  fill="none"
                  :marker-end="`url(#${uid}-arrow)`"
                  :marker-start="e.bidirectional ? `url(#${uid}-arrow)` : undefined"
                />
                <g class="mt-edge-badge" :transform="`translate(${e.midX} ${e.midY})`">
                  <rect :x="-Math.max(28, e.label.length * 8 + 12) / 2" y="-10" :width="Math.max(28, e.label.length * 8 + 12)" height="20" rx="6" />
                  <text y="4" text-anchor="middle">{{ e.label }}</text>
                </g>
              </g>

              <!-- Live link-drag preview -->
              <line
                v-if="linkDrag"
                :x1="linkDrag.hx"
                :y1="linkDrag.hy"
                :x2="linkDrag.wx"
                :y2="linkDrag.wy"
                class="mt-preview-line"
                :marker-end="`url(#${uid}-preview-arrow)`"
              />

              <!-- Rooms -->
              <g
                v-for="r in visibleRooms"
                :key="r.id"
                class="mt-room"
                :class="{ 'is-selected': r.id === selectedId, 'is-drop-target': linkDrag && linkDrag.overId === r.id }"
                :transform="`translate(${r.x - ROOM_W / 2} ${r.y - ROOM_H / 2})`"
                :data-room-id="r.id"
                :data-room-name="r.name"
                @pointerdown.stop="onRoomPointerDown(r, $event)"
                @dblclick.stop="editSelectedName"
              >
                <rect class="mt-room-box" width="152" height="60" rx="11" />
                <text class="mt-room-text" text-anchor="middle">
                  <tspan
                    v-for="(ln, idx) in wrapRoomName(r.name, 19, 2)"
                    :key="idx"
                    :x="76"
                    :y="wrapRoomName(r.name, 19, 2).length === 1 ? 35 : (idx === 0 ? 27 : 43)"
                  >{{ ln }}</tspan>
                </text>
                <circle v-if="r.notes && r.notes.trim()" class="mt-note-dot" cx="139" cy="10" r="3.5">
                  <title>{{ pick('有笔记', 'Has notes') }}</title>
                </circle>

                <!-- 8 drag handles: 4 edge midpoints + 4 corners -->
                <g class="mt-handles">
                  <g
                    v-for="h in HANDLES"
                    :key="h.dirCode"
                    class="mt-handle-g"
                    :data-handle="h.dirCode"
                    @pointerdown.stop="startHandleDrag(r, h.dirCode, $event)"
                  >
                    <circle class="mt-handle-hit" :cx="h.cx + ROOM_W / 2" :cy="h.cy + ROOM_H / 2" r="14" />
                    <circle class="mt-handle" :cx="h.cx + ROOM_W / 2" :cy="h.cy + ROOM_H / 2" r="6" />
                  </g>
                </g>
              </g>
            </g>
          </svg>

          <!-- Empty state hint (non-blocking, pointer-events none) -->
          <div v-if="!visibleRooms.length" class="mt-empty-hint">
            <p>{{ pick(`当前层 L${doc.viewLayer} 还没有房间。`, `No rooms on layer L${doc.viewLayer} yet.`) }}</p>
            <button type="button" class="if-btn if-btn-primary if-btn-sm" @click.stop="handleDirection('n')">
              ＋ {{ pick('在此层创建第一个房间', 'Create first room on this layer') }}
            </button>
          </div>

          <!-- Canvas zoom controls (only inside map canvas, never over Parchment) -->
          <div class="mt-zoom-ctrl">
            <button type="button" title="Zoom in" @click.stop="zoomBy(1.2)">＋</button>
            <span class="if-mono">{{ Math.round(zoom * 100) }}%</span>
            <button type="button" title="Zoom out" @click.stop="zoomBy(1 / 1.2)">－</button>
            <button type="button" class="fit-btn" @click.stop="fitView">{{ pick('适应全图', 'Fit') }}</button>
          </div>

          <div v-if="toastMsg" class="mt-toast" role="status">{{ toastMsg }}</div>

          <!-- Help card overlay inside map canvas only -->
          <div v-if="showHelp" class="mt-help-card" data-testid="help-panel" @pointerdown.stop>
            <div class="mt-help-head">
              <strong>{{ pick('快捷键与鼠标操作', 'Keyboard & Mouse Guide') }}</strong>
              <button type="button" @click="showHelp = false">✕</button>
            </div>
            <div class="mt-help-grid">
              <div class="mt-help-group">
                <h4>{{ pick('建房与移动', 'Build & Move') }}</h4>
                <p><kbd>k</kbd><kbd>j</kbd><kbd>h</kbd><kbd>l</kbd> {{ pick('北 / 南 / 西 / 东（八向 hjklyubn）', 'North / South / West / East (hjklyubn)') }}</p>
                <p><kbd>y</kbd><kbd>u</kbd><kbd>b</kbd><kbd>n</kbd> {{ pick('西北 / 东北 / 西南 / 东南', 'NW / NE / SW / SE') }}</p>
                <p><kbd>&gt;</kbd> / <kbd>&lt;</kbd> {{ pick('建上层 / 下层房间并连线', 'Create upper / lower floor room') }}</p>
                <p><kbd>[</kbd> / <kbd>]</kbd> {{ pick('在上下相邻的有房楼层间导航', 'Previous / next floor with rooms') }}</p>
                <p><small>{{ pick('某方向已有出口时按 hjklyubn 会沿出口移动选中房间。', 'With an existing exit, hjklyubn follows it instead of building.') }}</small></p>
              </div>
              <div class="mt-help-group">
                <h4>{{ pick('画布视野', 'Canvas View') }}</h4>
                <p><kbd>方向键</kbd> / <kbd>WASD</kbd> {{ pick('平移画布（不移动选中房间）', 'Pan canvas (does not move selection)') }}</p>
                <p><kbd>Shift/Alt</kbd>+<kbd>WASD</kbd> {{ pick('跳到最上/左/下/右的房间并选中', 'Jump to top/left/bottom/right-most room') }}</p>
                <p><kbd>Space</kbd> {{ pick('以当前选中房间为中心居中', 'Center on selected room') }}</p>
                <p><kbd>=</kbd> / <kbd>-</kbd> {{ pick('放大 / 缩小画布', 'Zoom in / out') }}</p>
                <p><kbd>Ctrl+Z</kbd> / <kbd>Ctrl+Y</kbd> {{ pick('撤销 / 重做', 'Undo / Redo') }}</p>
              </div>
              <div class="mt-help-group">
                <h4>{{ pick('房间与笔记', 'Rooms & Notes') }}</h4>
                <p><kbd>Enter</kbd> {{ pick('编辑选中房间名称', 'Edit selected room name') }}</p>
                <p><kbd>'</kbd> {{ pick('追加一条新笔记（Ctrl+Enter 保存）', 'Add a note (Ctrl+Enter saves)') }}</p>
                <p><kbd>g</kbd> {{ pick('模糊搜索并跳转到全局房间', 'Fuzzy-find & jump to any room') }}</p>
                <p><kbd>Delete</kbd> / <kbd>Backspace</kbd> {{ pick('删除选中房间（弹确认提醒）', 'Delete room (with confirmation)') }}</p>
                <p><kbd>?</kbd> {{ pick('打开 / 关闭本帮助', 'Open / close this guide') }}</p>
              </div>
              <div class="mt-help-group">
                <h4>{{ pick('鼠标操作', 'Mouse') }}</h4>
                <p>{{ pick('拖拽房间边缘/角的圆点到其他房间连线；拖到空白处建房并连线。', 'Drag edge/corner dots onto rooms to link, or drop on blank space to create & link.') }}</p>
                <p>{{ pick('单击连线可插入新房间（双击直接插入）；拖拽房间本体移动位置。', 'Click a link to insert a room (double-click inserts); drag room body to move.') }}</p>
                <p><small>{{ pick('跨层通道咽喉房会拦截删除以防断连；删除后会自动选中最近房间或切到最近有房层。', 'Cross-layer choke points are protected from deletion; focus moves to the nearest room or floor after deletion.') }}</small></p>
              </div>
            </div>
            <p class="mt-help-note">{{ pick('提示：字母快捷键需在非中文输入法候选状态下使用（建议切英文输入法）；正在输入框打字或点击游戏画面时不会触发地图快捷键。', 'Tip: letter hotkeys require English input mode (not inside IME candidate composition); hotkeys are inactive while typing in inputs or playing in Parchment.') }}</p>
          </div>

          <!-- Delete confirm / cross-layer guard card (inside map canvas only) -->
          <div v-if="confirmDelete && deletePlan" class="mt-pop-card mt-delete-card" data-testid="delete-confirm-card" @pointerdown.stop>
            <template v-if="deletePlan.tier === 'blocked'">
              <div class="mt-pop-title">⚠ {{ pick(`不能删除「${selectedRoom?.name || ''}」`, `Cannot delete "${selectedRoom?.name || ''}"`) }}</div>
              <p class="mt-pop-desc">
                {{ pick(
                  `它连接了上层 ${deletePlan.upperCount} 个、下层 ${deletePlan.lowerCount} 个房间，是跨层通路咽喉：直接删除会让原本相连的上下层房间失去通路（例如「${deletePlan.sampleFromName}」将无法到达「${deletePlan.sampleToName}」）。`,
                  `It links ${deletePlan.upperCount} upper and ${deletePlan.lowerCount} lower room(s) and acts as a cross-floor bridge: deleting it would disconnect previously reachable floors (e.g. "${deletePlan.sampleFromName}" could no longer reach "${deletePlan.sampleToName}").`
                ) }}
              </p>
              <p class="mt-pop-hint">{{ pick('建议：先在下方「跨层出口」列表手动删掉部分 Up/Down 出口，再删除该房间。', 'Tip: manually remove some Up/Down exits below first, then delete this room.') }}</p>
              <div class="mt-pop-actions">
                <button type="button" class="if-btn if-btn-primary if-btn-sm" data-testid="locate-cross-exits" @click="jumpToCrossExits">{{ pick('定位跨层出口', 'Locate cross-layer exits') }}</button>
                <button type="button" class="if-btn if-btn-secondary if-btn-sm" @click="closeDeleteConfirm">{{ pick('关闭 (Esc)', 'Close (Esc)') }}</button>
              </div>
            </template>
            <template v-else>
              <div class="mt-pop-title">{{ pick(`删除「${selectedRoom?.name || ''}」？`, `Delete "${selectedRoom?.name || ''}"?`) }}</div>
              <p v-if="deletePlan.bridged" class="mt-pop-desc">
                {{ pick(
                  `将自动把上层「${deletePlan.bridgeUName}」与下层「${deletePlan.bridgeDName}」直接连通（${deletePlan.bridgeDirZh}）。`,
                  `Upper room "${deletePlan.bridgeUName}" and lower room "${deletePlan.bridgeDName}" will be connected directly.`
                ) }}
              </p>
              <p v-else class="mt-pop-desc">{{ pick('会一并清理相关连线；删除后可按 Ctrl+Z 撤销。', 'Related links will be removed. Ctrl+Z undoes it.') }}</p>
              <div class="mt-pop-actions">
                <button type="button" class="if-btn if-btn-primary if-btn-sm" data-testid="confirm-delete-btn" @click="executeConfirmedDelete">{{ pick('确认删除 (Enter)', 'Confirm (Enter)') }}</button>
                <button type="button" class="if-btn if-btn-secondary if-btn-sm" @click="closeDeleteConfirm">{{ pick('取消 (Esc)', 'Cancel (Esc)') }}</button>
              </div>
            </template>
          </div>

          <!-- Goto palette (inside map canvas only) -->
          <div v-if="gotoOpen" class="mt-pop-card mt-goto-card" data-testid="goto-palette" @pointerdown.stop>
            <div class="mt-pop-title">{{ pick('跳转到房间（跨所有楼层模糊搜索）', 'Go to Room (fuzzy across all floors)') }}</div>
            <input
              ref="gotoInputRef"
              v-model="gotoQuery"
              class="mt-input goto-input"
              type="text"
              data-testid="goto-input"
              :placeholder="pick('输入房间名或备注关键词… ↑↓ 选择，Enter 跳转', 'Type room name or note keyword… ↑↓ select, Enter jump')"
            />
            <div v-if="gotoResults.length" class="goto-list">
              <button
                v-for="(r, i) in gotoResults"
                :key="r.id"
                type="button"
                class="goto-item"
                :class="{ 'is-active': i === gotoActiveIdx }"
                :data-room-id="r.id"
                @mouseenter="gotoActiveIdx = i"
                @click="jumpToGotoRoom(r)"
              >
                <span class="goto-layer if-mono">L{{ r.z }}</span>
                <span class="goto-name">{{ r.name }}</span>
              </button>
            </div>
            <p v-else class="mt-pop-hint">{{ pick('没有匹配的房间', 'No matching rooms') }}</p>
          </div>

          <!-- Append-note composer (inside map canvas only) -->
          <div v-if="noteDraftOpen" class="mt-pop-card mt-note-card" data-testid="note-composer" @pointerdown.stop>
            <div class="mt-pop-title">{{ pick(`为「${selectedRoom?.name || ''}」添加新笔记`, `Add note to "${selectedRoom?.name || ''}"`) }}</div>
            <textarea
              ref="noteInputRef"
              v-model="noteDraft"
              class="mt-input note-draft-input"
              data-testid="note-draft-input"
              rows="3"
              :placeholder="pick('记录这里的谜题、物品、怪物或通道…', 'Puzzle, item, monster or passage notes…')"
            ></textarea>
            <div class="mt-pop-actions">
              <button type="button" class="if-btn if-btn-primary if-btn-sm" data-testid="save-note-btn" @click="saveNoteDraft">{{ pick('保存 (Ctrl+Enter)', 'Save (Ctrl+Enter)') }}</button>
              <button type="button" class="if-btn if-btn-secondary if-btn-sm" @click="cancelNoteDraft">{{ pick('取消 (Esc)', 'Cancel (Esc)') }}</button>
              <span class="mt-pop-keyhint">{{ pick('Enter 换行', 'Enter for newline') }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Inspector & tools -->
      <aside class="mt-side">
        <div v-if="selectedRoom" class="mt-inspector">
          <div class="mt-ins-head">
            <span class="mt-ins-label">{{ pick('当前选中房间', 'Selected Room') }}</span>
            <span class="if-pill if-pill-green if-mono">L{{ selectedRoom.z }}</span>
          </div>
          <input
            ref="roomNameEditRef"
            v-model="selectedNameModel"
            class="mt-input mt-room-name-edit"
            type="text"
            :aria-label="pick('房间名称', 'Room name')"
            title="Enter / Esc 保存并返回画布"
            @focus="pushHistory"
            @keydown.enter.prevent.stop="onRoomNameEditDone"
            @keydown.esc.prevent.stop="onRoomNameEditDone"
            @dblclick.stop
          />
          <textarea
            v-model="selectedNotesModel"
            class="mt-input mt-notes-edit"
            :rows="mode === 'docked' ? 2 : 3"
            :placeholder="pick('备注笔记：谜题、物品、怪物、暗门提示…', 'Notes: puzzles, items, monsters, hidden passages…')"
            @focus="pushHistory"
          ></textarea>

          <div v-if="selectedRoom.exits.length" class="mt-exit-chips" :class="{ 'is-flash-cross': flashCrossExits }">
            <span v-for="ex in selectedRoom.exits" :key="ex.direction + ex.targetRoomId" class="mt-exit-chip" :data-cross="doc.rooms.find(r => r.id === ex.targetRoomId && r.z !== selectedRoom!.z) ? '1' : '0'">
              <button type="button" class="mt-exit-go" :title="pick('选中目标房间', 'Select target room')" @click="jumpToExitTarget(ex.targetRoomId)">
                {{ ex.direction }}
                <span class="mt-exit-arrow">→</span>
                {{ doc.rooms.find(r => r.id === ex.targetRoomId)?.name || '?' }}
              </button>
              <button type="button" class="mt-exit-del" :aria-label="pick('删除出口', 'Remove exit')" @click="removeExit(selectedRoom!.id, ex.targetRoomId, ex.direction)">×</button>
            </span>
          </div>

          <div class="mt-ins-actions">
            <button type="button" class="if-btn if-btn-ghost if-btn-sm" :class="{ 'mt-danger-text': confirmDelete }" title="快捷键 Delete / Backspace" @click="askDeleteRoom">
              {{ confirmDelete ? pick('关闭删除提示', 'Close delete prompt') : pick('删除房间', 'Delete room') }}
            </button>
          </div>
        </div>
        <div v-else class="mt-inspector mt-ins-empty">
          <p class="if-muted">{{ pick('点击画布上的房间可选中作为「当前房间」；选中后直接按 hjklyubn 在其四周建房，或拖拽边缘圆点连线。', 'Click a room to make it the anchor. Press hjklyubn to extend in 8 directions, or drag its edge/corner dots to connect.') }}</p>
        </div>

        <div class="mt-export-box">
          <div class="mt-export-title">{{ pick('导出与备份', 'Export & Backup') }}</div>
          <div class="mt-export-grid">
            <button type="button" class="if-btn if-btn-secondary if-btn-sm" data-testid="export-png" :title="pick('把当前楼层整张图导出为 2 倍清晰度 PNG 图片', 'Export entire current layer as a crisp 2x PNG image')" @click="exportPng">↓ PNG</button>
            <button type="button" class="if-btn if-btn-secondary if-btn-sm" data-testid="export-md" :title="pick('导出全部楼层的房间、出口与笔记为 Markdown 文档', 'Export rooms, exits and notes across all floors as Markdown')" @click="exportNotes('md')">↓ Markdown</button>
            <button type="button" class="if-btn if-btn-secondary if-btn-sm" data-testid="export-txt" :title="pick('导出纯文本地图笔记（UTF-8，Windows 记事本直接可读）', 'Export plain-text map notes (UTF-8)')" @click="exportNotes('txt')">↓ TXT</button>
            <button type="button" class="if-btn if-btn-secondary if-btn-sm" @click="exportJson">↓ JSON</button>
          </div>
          <div class="mt-backup-row">
            <button type="button" class="mt-link-btn" @click="triggerImport">↑ {{ pick('导入 JSON 备份', 'Import JSON backup') }}</button>
            <button v-if="legacyCount && !showLegacyBanner" type="button" class="mt-link-btn" @click="importLegacyBrowserMap">{{ pick('导入旧版浏览器数据', 'Import legacy browser map') }}</button>
            <button type="button" class="mt-link-btn" @click="showHelp = !showHelp">{{ showHelp ? pick('收起帮助', 'Hide help') : pick('操作帮助 ?', 'Guide ?') }}</button>
          </div>
          <input ref="fileInputRef" type="file" accept=".json,application/json" style="display:none" @change="onImportFile" />
        </div>
      </aside>
    </div>

    <!-- Optional map title editor for standalone full page -->
    <div v-if="mode === 'full'" class="mt-map-meta">
      <label class="if-muted">{{ pick('当前地图名称', 'Map title') }}</label>
      <input v-model="mapTitleModel" class="mt-input mt-map-title-input" type="text" @focus="pushHistory" />
      <span class="if-muted mt-meta-hint">{{ pick(`${doc.rooms.length} 个房间 · 笔记可直接导出为 Markdown / TXT，图片导出当前楼层整张画布`, `${doc.rooms.length} rooms · notes export to Markdown/TXT; PNG exports the full visible floor`) }}</span>
    </div>
  </div>
</template>

<style scoped>
.maptool {
  --mt-border: var(--if-line-strong);
  background: var(--if-surface);
  border: 1px solid var(--if-line);
  border-radius: 13px;
  color: var(--if-text);
  overflow: hidden;
  outline: none;
  font-size: 13px;
}
.maptool.is-docked { border-radius: 0; border: 0; }

.mt-sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); }

.mt-legacy-banner {
  padding: 10px 12px; background: var(--if-amber-soft); color: var(--if-amber);
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px;
  border-bottom: 1px solid var(--if-line);
}
.mt-legacy-actions { display: flex; gap: 6px; flex-wrap: wrap; }

.mt-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; padding: 9px 11px; border-bottom: 1px solid var(--if-line); }
.mt-bar-maps { background: var(--if-bg-soft); }
.mt-select, .mt-input {
  background: var(--if-bg); border: 1px solid var(--if-line-strong); color: var(--if-text);
  border-radius: 7px; padding: 7px 10px; font-size: 12.5px; outline: none; font-family: inherit;
}
.mt-select:focus, .mt-input:focus { border-color: var(--if-brand); }
.map-picker-select { flex: 1 1 130px; min-width: 110px; max-width: 280px; }

.mt-layer-box { display: inline-flex; align-items: center; gap: 4px; margin-left: auto; }
.mt-layer-pills { display: inline-flex; gap: 3px; max-width: 168px; overflow-x: auto; scrollbar-width: none; }
.mt-layer-pills::-webkit-scrollbar { display: none; }
.mt-layer-pill {
  background: transparent; border: 1px solid var(--if-line); color: var(--if-text-soft);
  border-radius: 6px; padding: 4px 7px; font-size: 11px; font-family: var(--vp-font-family-mono); cursor: pointer; white-space: nowrap;
}
.mt-layer-pill.active { background: var(--if-brand-soft); border-color: var(--if-brand); color: var(--if-brand); font-weight: 700; }
.mt-mini-btn {
  background: var(--if-surface); border: 1px solid var(--if-line-strong); color: var(--if-text);
  border-radius: 6px; min-width: 28px; height: 28px; padding: 0 6px; font-size: 14px; cursor: pointer; line-height: 1;
}
.mt-mini-btn:hover:not(:disabled) { border-color: var(--if-brand); color: var(--if-brand); }
.mt-mini-btn:disabled { opacity: 0.4; cursor: not-allowed; }

.mt-name-field { display: flex; align-items: center; gap: 7px; flex: 1 1 170px; min-width: 0; }
.mt-field-label { font-size: 12px; font-weight: 600; color: var(--if-muted); flex-shrink: 0; }
.mt-name-input { flex: 1; min-width: 80px; font-weight: 600; }
.mt-undo-group { display: flex; gap: 4px; margin-left: auto; }

.mt-compass-row {
  display: flex; align-items: center; gap: 12px; padding: 9px 11px;
  border-bottom: 1px solid var(--if-line); flex-wrap: wrap;
}
.mt-compass {
  display: grid; flex-shrink: 0; gap: 3px;
  grid-template-columns: repeat(3, 36px); grid-template-rows: repeat(3, 28px);
  grid-template-areas:
    "c-nw c-n c-ne"
    "c-w c-c c-e"
    "c-sw c-s c-se";
}
.c-nw { grid-area: c-nw; } .c-n { grid-area: c-n; } .c-ne { grid-area: c-ne; }
.c-w { grid-area: c-w; } .c-e { grid-area: c-e; }
.c-sw { grid-area: c-sw; } .c-s { grid-area: c-s; } .c-se { grid-area: c-se; }
.mt-compass-btn {
  display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1;
  background: var(--if-bg); border: 1px solid var(--if-line-strong); border-radius: 6px; color: var(--if-text); cursor: pointer; padding: 2px 0;
}
.mt-compass-btn:hover { border-color: var(--if-brand); background: var(--if-brand-soft); color: var(--if-brand); }
.mc-label { font-size: 10.5px; font-weight: 700; font-family: var(--vp-font-family-mono); }
.mc-key { font-size: 9px; color: var(--if-muted); font-family: var(--vp-font-family-mono); background: none; border: 0; padding: 0; margin-top: 1px; }
.mt-compass-center {
  grid-area: c-c; background: var(--if-brand-soft); border: 1px solid var(--if-line); border-radius: 6px;
  color: var(--if-brand); cursor: pointer; font-size: 14px;
}

.mt-compass-side { display: flex; flex-direction: column; align-items: flex-start; gap: 5px; min-width: 0; flex: 1 1 160px; }
.mt-v-buttons { display: flex; gap: 5px; flex-wrap: wrap; }
.mt-v-buttons kbd { font-family: var(--vp-font-family-mono); font-size: 10px; opacity: 0.75; margin-left: 2px; }
.mt-check { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--if-text-soft); cursor: pointer; user-select: none; }
.mt-check input { accent-color: var(--if-brand); margin: 0; }

.mt-status-pill {
  display: inline-flex; align-items: center; gap: 6px; font-size: 11px; padding: 3px 8px;
  border-radius: 999px; border: 1px solid var(--if-line); background: var(--if-bg); color: var(--if-muted); max-width: 100%;
}
.mt-status-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--if-muted); flex-shrink: 0; }
.mt-status-pill.is-ready { color: var(--if-brand); border-color: rgba(139, 227, 168, 0.3); background: var(--if-brand-soft); }
.mt-status-pill.is-ready .mt-status-dot { background: var(--if-brand); }
.mt-status-pill.is-typing { color: var(--if-amber); background: var(--if-amber-soft); }
.mt-status-pill.is-typing .mt-status-dot { background: var(--if-amber); }

.mt-edge-bar {
  display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;
  padding: 8px 11px; background: var(--if-brand-soft); border-bottom: 1px solid var(--if-brand);
  font-size: 12px;
}
.mt-edge-desc { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; min-width: 0; overflow-wrap: anywhere; }
.mt-edge-dir { font-size: 11px; color: var(--if-brand); padding: 1px 5px; border-radius: 4px; background: var(--if-surface); }
.mt-edge-actions { display: flex; gap: 5px; flex-wrap: wrap; }

.mt-body { display: block; }
.maptool.is-full .mt-body { display: grid; grid-template-columns: minmax(0, 1fr) 292px; }
.mt-canvas-col { min-width: 0; }

.mt-canvas-wrap {
  position: relative; overflow: hidden; background: var(--if-bg);
  height: clamp(420px, 58dvh, 680px); border-bottom: 1px solid var(--if-line);
  user-select: none; touch-action: none;
}
.maptool.is-docked .mt-canvas-wrap { height: clamp(280px, 40dvh, 420px); }
.mt-svg { width: 100%; height: 100%; display: block; }

.mt-grid-dot { fill: var(--if-line-strong); }
.mt-arrow-head { fill: var(--if-muted); }
.mt-preview-head { fill: var(--if-brand); }

.mt-pan-surface { cursor: grab; }
.mt-canvas-wrap:active .mt-pan-surface { cursor: grabbing; }
.maptool.is-linking .mt-pan-surface { cursor: crosshair; }

.mt-edge { cursor: pointer; }
.mt-edge-hit { stroke: transparent; stroke-width: 18; }
.mt-edge-line { stroke: var(--if-muted); stroke-width: 1.8; transition: stroke .15s; }
.mt-edge:hover .mt-edge-line, .mt-edge.is-selected .mt-edge-line { stroke: var(--if-brand); stroke-width: 2.6; }
.mt-edge-badge rect { fill: var(--if-surface); stroke: var(--if-line-strong); stroke-width: 1; }
.mt-edge-badge text { font-family: var(--vp-font-family-mono); font-size: 11px; font-weight: 600; fill: var(--if-muted); pointer-events: none; }
.mt-edge:hover .mt-edge-badge text, .mt-edge.is-selected .mt-edge-badge text { fill: var(--if-brand); }

.mt-preview-line { stroke: var(--if-brand); stroke-width: 2.2; stroke-dasharray: 6 4; pointer-events: none; }

.mt-room { cursor: move; }
.mt-room-box {
  fill: var(--if-surface); stroke: var(--if-brand); stroke-width: 1.6;
  filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.08)); transition: stroke-width .12s;
}
.mt-room:hover .mt-room-box { stroke-width: 2.2; }
.mt-room.is-selected .mt-room-box { fill: var(--if-brand-soft); stroke: var(--if-brand); stroke-width: 2.8; }
.mt-room.is-drop-target .mt-room-box { stroke: var(--if-amber); stroke-width: 3; fill: var(--if-amber-soft); }
.mt-room-text {
  font-family: var(--vp-font-family-base); font-size: 12.5px; font-weight: 600;
  fill: var(--if-text); pointer-events: none;
}
.mt-note-dot { fill: var(--if-amber); pointer-events: none; }

.mt-handles { opacity: 0; transition: opacity .12s; pointer-events: none; }
.mt-room:hover .mt-handles, .mt-room.is-selected .mt-handles, .mt-canvas-wrap.is-linking .mt-handles { opacity: 1; pointer-events: auto; }
.mt-handle-hit { fill: transparent; cursor: crosshair; }
.mt-handle { fill: var(--if-surface); stroke: var(--if-brand); stroke-width: 2; pointer-events: none; }
.mt-handle-g:hover .mt-handle { fill: var(--if-brand); }

.mt-empty-hint {
  position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 8px; pointer-events: none; color: var(--if-muted); font-size: 13px; text-align: center; padding: 16px;
}
.mt-empty-hint .if-btn { pointer-events: auto; }

.mt-zoom-ctrl {
  position: absolute; right: 10px; bottom: 10px; display: flex; align-items: center; gap: 2px;
  background: var(--if-surface); border: 1px solid var(--if-line-strong); border-radius: 8px;
  padding: 3px; font-size: 11px; box-shadow: var(--if-shadow);
}
.mt-zoom-ctrl button {
  background: transparent; border: 0; color: var(--if-text); min-width: 26px; height: 25px;
  border-radius: 5px; cursor: pointer; font-size: 13px;
}
.mt-zoom-ctrl button:hover { background: var(--if-brand-soft); color: var(--if-brand); }
.mt-zoom-ctrl .fit-btn { font-size: 11px; padding: 0 7px; }
.mt-zoom-ctrl span { padding: 0 4px; color: var(--if-muted); font-size: 10.5px; }

.mt-toast {
  position: absolute; left: 10px; bottom: 10px; max-width: calc(100% - 180px);
  background: var(--if-terminal); color: #c9f5d8; border: 1px solid rgba(139, 227, 168, 0.35);
  padding: 6px 10px; border-radius: 8px; font-size: 11.5px; pointer-events: none;
  box-shadow: var(--if-shadow); overflow-wrap: anywhere;
}

.mt-help-card {
  position: absolute; left: 10px; top: 10px; width: min(680px, calc(100% - 20px)); max-height: calc(100% - 20px);
  overflow-y: auto; background: var(--if-surface); border: 1px solid var(--if-brand);
  border-radius: 10px; padding: 12px 14px; box-shadow: var(--if-shadow); font-size: 12px; z-index: 6; user-select: text;
}
.mt-help-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 8px; color: var(--if-text); }
.mt-help-head button { background: none; border: 0; color: var(--if-muted); cursor: pointer; font-size: 13px; }
.mt-help-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 16px; }
.mt-help-group h4 { margin: 0 0 4px; font-size: 12px; color: var(--if-brand); font-weight: 700; }
.mt-help-group p { margin: 3px 0; line-height: 1.5; color: var(--if-text-soft); }
.mt-help-group small { color: var(--if-muted); line-height: 1.45; display: block; }
.mt-help-note { margin: 9px 0 0; padding-top: 7px; border-top: 1px dashed var(--if-line); font-size: 11px; color: var(--if-muted); line-height: 1.5; }
.mt-help-card kbd, .mt-help-group kbd { font-family: var(--vp-font-family-mono); font-size: 10.5px; background: var(--if-bg); border: 1px solid var(--if-line-strong); border-radius: 4px; padding: 0 4px; margin-right: 2px; white-space: nowrap; }

.mt-pop-card {
  position: absolute; left: 50%; top: 14px; transform: translateX(-50%);
  width: min(440px, calc(100% - 20px)); background: var(--if-surface);
  border: 1px solid var(--if-brand); border-radius: 11px; padding: 12px 14px;
  box-shadow: var(--if-shadow); z-index: 7; user-select: text;
}
.mt-delete-card { border-color: var(--if-amber); }
.mt-pop-title { font-weight: 700; font-size: 13.5px; color: var(--if-text); margin-bottom: 6px; }
.mt-pop-desc { margin: 0 0 6px; font-size: 12px; color: var(--if-text-soft); line-height: 1.6; }
.mt-pop-hint { margin: 0 0 8px; font-size: 11.5px; color: var(--if-muted); line-height: 1.5; }
.mt-pop-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.mt-pop-keyhint { font-size: 11px; color: var(--if-muted); }
.goto-input { width: 100%; margin-bottom: 6px; }
.goto-list { max-height: 220px; overflow-y: auto; display: flex; flex-direction: column; gap: 2px; }
.goto-item { display: flex; align-items: center; gap: 8px; width: 100%; text-align: left; background: transparent; border: 1px solid transparent; border-radius: 7px; padding: 6px 8px; color: var(--if-text); cursor: pointer; font-size: 13px; }
.goto-item.is-active { background: var(--if-brand-soft); border-color: var(--if-brand); }
.goto-layer { font-size: 11px; color: var(--if-brand); background: var(--if-bg); border: 1px solid var(--if-line); border-radius: 4px; padding: 1px 5px; flex-shrink: 0; }
.goto-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mt-note-card { top: auto; bottom: 52px; }
.note-draft-input { width: 100%; resize: vertical; min-height: 70px; }
.mt-exit-chips.is-flash-cross .mt-exit-chip[data-cross="1"] { border-color: var(--if-amber); box-shadow: 0 0 0 2px var(--if-amber-soft); background: var(--if-amber-soft); }

@media (max-width: 720px) {
  .mt-help-grid { grid-template-columns: 1fr; }
  .mt-help-card { max-height: calc(100% - 12px); top: 6px; left: 6px; width: calc(100% - 12px); padding: 10px 12px; }
  .mt-pop-card { top: 8px; width: calc(100% - 16px); padding: 10px 12px; }
  .mt-note-card { bottom: 46px; top: auto; }
}

/* Side inspector */
.mt-side { display: flex; flex-direction: column; min-width: 0; background: var(--if-surface); }
.maptool.is-full .mt-side { border-left: 1px solid var(--if-line); }
.mt-inspector { padding: 11px 12px; border-bottom: 1px solid var(--if-line); display: flex; flex-direction: column; gap: 8px; }
.mt-ins-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.mt-ins-label { font-size: 11px; font-weight: 700; color: var(--if-muted); letter-spacing: 0.05em; }
.mt-room-name-edit { font-weight: 700; width: 100%; }
.mt-notes-edit { width: 100%; resize: vertical; min-height: 46px; line-height: 1.5; font-family: inherit; }
.mt-ins-empty { font-size: 12px; line-height: 1.6; }
.mt-ins-empty p { margin: 0; }

.mt-exit-chips { display: flex; flex-wrap: wrap; gap: 4px; }
.mt-exit-chip { display: inline-flex; align-items: center; border: 1px solid var(--if-line); border-radius: 6px; background: var(--if-bg); font-size: 11px; max-width: 100%; }
.mt-exit-go {
  background: none; border: 0; color: var(--if-text-soft); padding: 3px 5px; cursor: pointer;
  font-size: 11px; max-width: 160px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.mt-exit-go:hover { color: var(--if-brand); }
.mt-exit-arrow { color: var(--if-muted); margin: 0 2px; }
.mt-exit-del { background: none; border: 0; color: var(--if-muted); cursor: pointer; padding: 2px 6px 2px 2px; font-size: 13px; }
.mt-exit-del:hover { color: #d9534f; }
.mt-ins-actions { display: flex; justify-content: flex-end; }
.mt-danger-text { color: #e06c5b !important; }

.mt-export-box { padding: 11px 12px; display: flex; flex-direction: column; gap: 8px; }
.mt-export-title { font-size: 11px; font-weight: 700; color: var(--if-muted); letter-spacing: 0.05em; }
.mt-export-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
.mt-export-grid .if-btn { justify-content: center; font-size: 12px; padding: 6px 6px; }
.mt-backup-row { display: flex; flex-wrap: wrap; gap: 4px 10px; }
.mt-link-btn { background: none; border: 0; color: var(--if-brand); font-size: 11px; cursor: pointer; padding: 2px 0; text-decoration: underline; text-underline-offset: 3px; }

.mt-map-meta {
  display: flex; align-items: center; flex-wrap: wrap; gap: 8px 12px;
  padding: 10px 14px; border-top: 1px solid var(--if-line); font-size: 12px; background: var(--if-bg-soft);
}
.mt-map-title-input { min-width: 160px; max-width: 320px; flex: 1 1 160px; padding: 5px 9px; }
.mt-meta-hint { font-size: 11.5px; }

@media (max-width: 980px) {
  .maptool.is-full .mt-body { grid-template-columns: minmax(0, 1fr); }
  .maptool.is-full .mt-side { border-left: 0; border-top: 1px solid var(--if-line); }
  .maptool.is-full .mt-side { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; }
  .mt-inspector { border-bottom: 0; border-right: 1px solid var(--if-line); height: 100%; }
  .mt-canvas-wrap { height: clamp(360px, 56dvh, 540px); }
}

@media (max-width: 720px) {
  .maptool.is-full .mt-side { grid-template-columns: 1fr; }
  .mt-inspector { border-right: 0; border-bottom: 1px solid var(--if-line); }
  .mt-canvas-wrap { height: 330px; }
  .maptool.is-docked .mt-canvas-wrap { height: 300px; }
  .mt-toast { max-width: calc(100% - 20px); bottom: 46px; }
  .mt-compass { grid-template-columns: repeat(3, 38px); grid-template-rows: repeat(3, 32px); }
}
</style>
