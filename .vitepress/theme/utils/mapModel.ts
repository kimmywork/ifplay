// Pure, framework-free map model for IFplay's Vue map tool.
// Only erasable TypeScript syntax is used so Node 22 can run unit tests directly.

export type DirCode = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw' | 'up' | 'down'

export interface MapExit {
  direction: string
  targetRoomId: string
}

export interface MapRoom {
  id: string
  name: string
  notes: string
  exits: MapExit[]
  x: number
  y: number
  z: number
}

export interface MapDoc {
  id: string
  title: string
  gameId?: string
  nextRoomNum: number
  viewLayer: number
  rooms: MapRoom[]
  updatedAt: number
}

export interface MapStore {
  version: 2
  maps: MapDoc[]
  activeByContext: Record<string, string>
}

export interface DirMeta {
  name: string
  short: string
  zh: string
  dx: number
  dy: number
  dz: number
  opp: DirCode
  key?: string
}

export const ROOM_W = 152
export const ROOM_H = 60
export const STEP_X = 228
export const STEP_Y = 136
export const GRID = 10
export const MAP_STORAGE_KEY = 'ifplay-maps-v2'
export const LEGACY_STORAGE_KEY = 'if-map-rooms'
export const LEGACY_DISMISS_KEY = 'ifplay-map-legacy-banner-dismissed'

export const DIR_META: Record<DirCode, DirMeta> = {
  n: { name: 'North', short: 'N', zh: '北', dx: 0, dy: -1, dz: 0, opp: 's', key: 'k' },
  s: { name: 'South', short: 'S', zh: '南', dx: 0, dy: 1, dz: 0, opp: 'n', key: 'j' },
  e: { name: 'East', short: 'E', zh: '东', dx: 1, dy: 0, dz: 0, opp: 'w', key: 'l' },
  w: { name: 'West', short: 'W', zh: '西', dx: -1, dy: 0, dz: 0, opp: 'e', key: 'h' },
  nw: { name: 'Northwest', short: 'NW', zh: '西北', dx: -1, dy: -1, dz: 0, opp: 'se', key: 'y' },
  ne: { name: 'Northeast', short: 'NE', zh: '东北', dx: 1, dy: -1, dz: 0, opp: 'sw', key: 'u' },
  sw: { name: 'Southwest', short: 'SW', zh: '西南', dx: -1, dy: 1, dz: 0, opp: 'ne', key: 'b' },
  se: { name: 'Southeast', short: 'SE', zh: '东南', dx: 1, dy: 1, dz: 0, opp: 'nw', key: 'n' },
  up: { name: 'Up', short: 'Up', zh: '上层', dx: 0, dy: 0, dz: 1, opp: 'down' },
  down: { name: 'Down', short: 'Dn', zh: '下层', dx: 0, dy: 0, dz: -1, opp: 'up' }
}

// Standard vi-style 3x3 grid mapping shared with the legacy map tool.
export const KEY_TO_DIR: Record<string, DirCode> = {
  k: 'n', j: 's', h: 'w', l: 'e',
  y: 'nw', u: 'ne', b: 'sw', n: 'se'
}

export const DIR_ORDER: DirCode[] = ['n', 's', 'e', 'w', 'nw', 'ne', 'sw', 'se', 'up', 'down']

const DIR_LOOKUP: Record<string, DirCode> = (() => {
  const m: Record<string, DirCode> = {}
  for (const code of DIR_ORDER) {
    const meta = DIR_META[code]
    m[meta.name.toLowerCase()] = code
    m[meta.short.toLowerCase()] = code
    m[code] = code
  }
  m['northeast'] = 'ne'
  m['northwest'] = 'nw'
  m['southeast'] = 'se'
  m['southwest'] = 'sw'
  m['upstairs'] = 'up'
  m['downstairs'] = 'down'
  m['d'] = 'down'
  return m
})()

export function normalizeDir(raw: unknown): DirCode | null {
  if (typeof raw !== 'string') return null
  return DIR_LOOKUP[raw.trim().toLowerCase()] || null
}

export function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return 'r-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

export function cloneDoc(doc: MapDoc): MapDoc {
  return JSON.parse(JSON.stringify(doc)) as MapDoc
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

export function snap(v: number, step = GRID): number {
  return Math.round(v / step) * step
}

/** Lowest Room #num that is not already used on the map. */
export function nextAvailableRoomNum(doc: MapDoc): number {
  const used = new Set(doc.rooms.map((r) => r.name))
  let n = Math.max(1, Math.floor(doc.nextRoomNum || 1))
  while (used.has(`Room #${n}`)) n++
  return n
}

export function allocateRoomName(doc: MapDoc, rawName: string): string {
  return consumeRoomName(doc, rawName)
}

function consumeRoomName(doc: MapDoc, rawName: string | undefined): string {
  const trimmed = (rawName || '').trim()
  if (trimmed) return trimmed
  const n = nextAvailableRoomNum(doc)
  doc.nextRoomNum = n + 1
  return `Room #${n}`
}

export function createEmptyMap(title: string, gameId?: string, withStartRoom = true): MapDoc {
  const doc: MapDoc = {
    id: makeId(),
    title,
    ...(gameId ? { gameId } : {}),
    nextRoomNum: 1,
    viewLayer: 0,
    rooms: [],
    updatedAt: Date.now()
  }
  if (withStartRoom) {
    doc.rooms.push({ id: makeId(), name: 'Start', notes: '', exits: [], x: 0, y: 0, z: 0 })
  }
  return doc
}

export function overlapsRoom(r: MapRoom, x: number, y: number, z: number): boolean {
  return r.z === z && Math.abs(r.x - x) < ROOM_W - 8 && Math.abs(r.y - y) < ROOM_H - 6
}

export function findFreeSpot(rooms: MapRoom[], baseX: number, baseY: number, z: number): { x: number, y: number } {
  const sx = snap(baseX)
  const sy = snap(baseY)
  const offsets: [number, number][] = [[0, 0]]
  for (let ring = 1; ring <= 6; ring++) {
    for (let dy = -ring; dy <= ring; dy++) {
      for (let dx = -ring; dx <= ring; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) === ring) offsets.push([dx, dy])
      }
    }
  }
  for (const [ox, oy] of offsets) {
    const cx = sx + ox * Math.round(STEP_X * 0.6)
    const cy = sy + oy * Math.round(STEP_Y * 0.6)
    if (!rooms.some((r) => overlapsRoom(r, cx, cy, z))) return { x: cx, y: cy }
  }
  return { x: sx, y: sy + STEP_Y }
}

function findRoom(doc: MapDoc, id: string | null | undefined): MapRoom | undefined {
  return id ? doc.rooms.find((r) => r.id === id) : undefined
}

function getExitForDir(room: MapRoom, dirCode: DirCode): MapExit | undefined {
  return room.exits.find((e) => normalizeDir(e.direction) === dirCode)
}

function setExit(room: MapRoom, dirCode: DirCode, targetRoomId: string): void {
  const filtered = room.exits.filter((e) => normalizeDir(e.direction) !== dirCode)
  filtered.push({ direction: DIR_META[dirCode].name, targetRoomId })
  room.exits = filtered
}

function removeExitByDir(room: MapRoom, dirCode: DirCode): void {
  room.exits = room.exits.filter((e) => normalizeDir(e.direction) !== dirCode)
}

export interface ConnectResult {
  changed: boolean
  reciprocalAdded: boolean
}

/**
 * Connect source --dirCode--> target. If replacing an existing exit in that direction,
 * cleans up the old reciprocal back-link (if it pointed back to source in opp direction).
 * Reciprocal back-link is added only when target has no conflicting opposite exit.
 */
export function connectRooms(doc: MapDoc, sourceId: string, targetId: string, dirCode: DirCode, bidirectional = true): ConnectResult {
  const src = findRoom(doc, sourceId)
  const dst = findRoom(doc, targetId)
  if (!src || !dst) return { changed: false, reciprocalAdded: false }
  const opp = DIR_META[dirCode].opp
  const oldExit = getExitForDir(src, dirCode)

  if (oldExit && oldExit.targetRoomId === targetId) {
    let recAdded = false
    if (bidirectional && sourceId !== targetId) {
      const dstOpp = getExitForDir(dst, opp)
      if (!dstOpp) {
        dst.exits.push({ direction: DIR_META[opp].name, targetRoomId: sourceId })
        recAdded = true
      }
    }
    return { changed: recAdded, reciprocalAdded: recAdded }
  }

  if (oldExit) {
    const oldTarget = findRoom(doc, oldExit.targetRoomId)
    if (oldTarget) {
      const oldRec = getExitForDir(oldTarget, opp)
      if (oldRec && oldRec.targetRoomId === sourceId) {
        removeExitByDir(oldTarget, opp)
      }
    }
  }

  setExit(src, dirCode, targetId)
  let reciprocalAdded = false
  if (bidirectional && sourceId !== targetId) {
    const dstOpp = getExitForDir(dst, opp)
    if (!dstOpp) {
      dst.exits.push({ direction: DIR_META[opp].name, targetRoomId: sourceId })
      reciprocalAdded = true
    }
  }
  src.exits.sort((a, b) => DIR_ORDER.indexOf(normalizeDir(a.direction) || 'n') - DIR_ORDER.indexOf(normalizeDir(b.direction) || 'n'))
  return { changed: true, reciprocalAdded }
}

export type StepAction = 'created' | 'moved' | 'created-root' | 'connected-existing' | 'noop'

export interface StepResult {
  doc: MapDoc
  roomId: string | null
  action: StepAction
  nextLayer: number
  connectedName?: string
}

/**
 * Core keyboard/compass step from the anchor (sourceId):
 * - If exit in dirCode already exists -> follow it (move selection & layer).
 * - Else if target spot overlaps an existing room -> connect to it and select it.
 * - Else create a new room named from nameInput (or Room #<num>) and connect it.
 */
export function stepDirection(doc: MapDoc, sourceId: string | null, dirCode: DirCode, nameInput = '', bidirectional = true): StepResult {
  const next = cloneDoc(doc)
  const meta = DIR_META[dirCode]
  const src = findRoom(next, sourceId)
  const baseLayer = src ? src.z : (next.viewLayer || 0)

  if (!src) {
    const spot = findFreeSpot(next.rooms, 0, 0, baseLayer)
    const room: MapRoom = { id: makeId(), name: consumeRoomName(next, nameInput), notes: '', exits: [], x: spot.x, y: spot.y, z: baseLayer }
    next.rooms.push(room)
    next.viewLayer = baseLayer
    next.updatedAt = Date.now()
    return { doc: next, roomId: room.id, action: next.rooms.length === 1 ? 'created-root' : 'created', nextLayer: baseLayer }
  }

  const existing = getExitForDir(src, dirCode)
  if (existing) {
    const target = findRoom(next, existing.targetRoomId)
    if (target) {
      return { doc, roomId: target.id, action: 'moved', nextLayer: target.z, connectedName: target.name }
    }
  }

  const tx = meta.dz !== 0 ? src.x : src.x + meta.dx * STEP_X
  const ty = meta.dz !== 0 ? src.y : src.y + meta.dy * STEP_Y
  const tz = src.z + meta.dz

  if (meta.dz === 0) {
    const occupant = next.rooms.find((r) => overlapsRoom(r, tx, ty, tz))
    if (occupant) {
      connectRooms(next, src.id, occupant.id, dirCode, bidirectional)
      next.updatedAt = Date.now()
      return { doc: next, roomId: occupant.id, action: 'connected-existing', nextLayer: occupant.z, connectedName: occupant.name }
    }
  }

  const room: MapRoom = { id: makeId(), name: consumeRoomName(next, nameInput), notes: '', exits: [], x: tx, y: ty, z: tz }
  next.rooms.push(room)
  connectRooms(next, src.id, room.id, dirCode, bidirectional)
  next.viewLayer = tz
  next.updatedAt = Date.now()
  return { doc: next, roomId: room.id, action: 'created', nextLayer: tz }
}

export interface InsertResult {
  doc: MapDoc
  roomId: string | null
  roomName: string
}

/**
 * Insert a new room along an existing connection A --dirCode--> B:
 * Before: A --d--> B (and optionally B --opp--> A).
 * After:  A --d--> N, N --d--> B, N --opp--> A, and if B had back-link to A: B --back--> N.
 */
export function insertRoomBetween(doc: MapDoc, sourceId: string, targetId: string, dirCode: DirCode, nameInput = ''): InsertResult {
  const next = cloneDoc(doc)
  const a = findRoom(next, sourceId)
  const b = findRoom(next, targetId)
  if (!a || !b) return { doc, roomId: null, roomName: '' }
  const meta = DIR_META[dirCode]
  const opp = meta.opp

  const forwardExit = getExitForDir(a, dirCode) || a.exits.find((e) => e.targetRoomId === targetId)
  const dirToUse = forwardExit ? (normalizeDir(forwardExit.direction) || dirCode) : dirCode

  let bx: number
  let by: number
  const bz = a.z
  if (meta.dz !== 0) {
    const spot = findFreeSpot(next.rooms, a.x + STEP_X, a.y, bz)
    bx = spot.x
    by = spot.y
  } else {
    const spot = findFreeSpot(next.rooms, (a.x + b.x) / 2, (a.y + b.y) / 2, bz)
    bx = spot.x
    by = spot.y
  }

  const name = consumeRoomName(next, nameInput)
  const created: MapRoom = { id: makeId(), name, notes: '', exits: [], x: bx, y: by, z: bz }
  next.rooms.push(created)

  // Capture whether B pointed back to A before rewiring.
  const backExitOnB = b.exits.find((e) => e.targetRoomId === a.id)

  // Point A -> N
  setExit(a, dirToUse, created.id)
  // Point N -> B and N -> A
  setExit(created, dirToUse, b.id)
  const oppForNew = meta.opp
  setExit(created, oppForNew, a.id)

  if (backExitOnB) {
    backExitOnB.targetRoomId = created.id
  }

  next.updatedAt = Date.now()
  return { doc: next, roomId: created.id, roomName: name }
}

/** Remove an exit; when reciprocal=true also remove the reverse link on the target room. */
export function disconnectRooms(doc: MapDoc, sourceId: string, targetId: string, dirCode: DirCode, reciprocal = true): MapDoc {
  const next = cloneDoc(doc)
  const src = findRoom(next, sourceId)
  const dst = findRoom(next, targetId)
  if (!src) return doc
  src.exits = src.exits.filter((e) => !(e.targetRoomId === targetId && normalizeDir(e.direction) === dirCode))
  if (reciprocal && dst) {
    dst.exits = dst.exits.filter((e) => e.targetRoomId !== sourceId)
  }
  next.updatedAt = Date.now()
  return next
}

export function removeRoomFromDoc(doc: MapDoc, roomId: string): MapDoc {
  const next = cloneDoc(doc)
  next.rooms = next.rooms.filter((r) => r.id !== roomId)
  for (const r of next.rooms) {
    r.exits = r.exits.filter((e) => e.targetRoomId !== roomId)
  }
  next.updatedAt = Date.now()
  return next
}

function reachableSet(rooms: MapRoom[], startId: string): Set<string> {
  const seen = new Set<string>([startId])
  const queue = [startId]
  const adj = new Map<string, string[]>()
  for (const r of rooms) adj.set(r.id, r.exits.map((e) => e.targetRoomId).filter((id) => id !== r.id))
  while (queue.length) {
    const cur = queue.shift()!
    for (const next of adj.get(cur) || []) {
      if (!seen.has(next)) { seen.add(next); queue.push(next) }
    }
  }
  return seen
}

/**
 * Find cross-layer reachability pairs (s -> b) that existed in `before` and are lost in `after`,
 * where R was deleted. Only immediate predecessors of R in `before` need BFS roots:
 * any simple path broken by removing R passes through R from some predecessor s, and s->b was reachable via R.
 */
function brokenCrossReachPairs(before: MapRoom[], after: MapRoom[], deletedId: string) {
  const byIdAfter = new Set(after.map((r) => r.id))
  const preds = new Set<string>()
  for (const r of before) {
    if (r.id === deletedId) continue
    if (r.exits.some((e) => e.targetRoomId === deletedId)) preds.add(r.id)
  }
  const broken: { fromName: string; toName: string }[] = []
  const beforeById = new Map(before.map((r) => [r.id, r]))
  const rDeleted = beforeById.get(deletedId)
  for (const pid of preds) {
    if (!byIdAfter.has(pid)) continue
    const afterSet = reachableSet(after, pid)
    const beforeSet = reachableSet(before, pid)
    const pRoom = beforeById.get(pid)!
    for (const b of after) {
      if (b.id === pid) continue
      if (b.z === pRoom.z && (!rDeleted || b.z === rDeleted.z)) continue // purely same-layer pair
      if (beforeSet.has(b.id) && !afterSet.has(b.id)) {
        broken.push({ fromName: pRoom.name, toName: b.name })
      }
    }
  }
  return broken
}

export interface DeletionOutcome {
  removed: boolean
  bridged: boolean
  tier: 'plain' | 'bridge-1to1' | 'blocked'
  upperCount: number
  lowerCount: number
  brokenCount: number
  sampleFromName: string
  sampleToName: string
  bridgeUName?: string
  bridgeDName?: string
  bridgeDirZh?: string
  nextSelectedId: string | null
  changedLayer: boolean
  nextDoc: MapDoc
}

/** Compute the nearest-room / nearest-occupied-layer selection after removing a room. */
function pickAfterDelete(rooms: MapRoom[], viewLayer: number, dx: number, dy: number, dz: number): { z: number; id: string | null } {
  const onLayer = rooms.filter((r) => r.z === viewLayer)
  if (onLayer.length) {
    let best = onLayer[0]
    let bd = Infinity
    for (const r of onLayer) {
      const d = Math.hypot(r.x - dx, r.y - dy)
      if (d < bd) { bd = d; best = r }
    }
    return { z: viewLayer, id: best.id }
  }
  if (!rooms.length) return { z: viewLayer, id: null }
  let best = rooms[0]
  let bestLz = Infinity, bestPd = Infinity
  for (const r of rooms) {
    const lz = Math.abs(r.z - dz)
    const pd = Math.hypot(r.x - dx, r.y - dy)
    if (lz < bestLz || (lz === bestLz && pd < bestPd)) { bestLz = lz; bestPd = pd; best = r }
  }
  return { z: best.z, id: best.id }
}

/**
 * Analyze (and prepare) room deletion with cross-layer protection:
 * - A (plain): removing R breaks no cross-layer reachability among surviving rooms -> delete cleanly.
 * - B (bridge-1to1): R touches exactly 1 upper room and 1 lower room, 1x1 bridge u<->d restores reachability
 *   without clobbering unrelated exits -> delete and auto-connect u--Down-->d (reciprocal Up when both sides bidirectional).
 * - C (blocked): otherwise, when removal cuts cross-layer connectivity -> do NOT delete; report diagnostics.
 */
export function planRoomDeletion(doc: MapDoc, roomId: string): DeletionOutcome {
  const target = findRoom(doc, roomId)
  if (!target) {
    return { removed: false, bridged: false, tier: 'plain', upperCount: 0, lowerCount: 0, brokenCount: 0, sampleFromName: '', sampleToName: '', nextSelectedId: doc.rooms[0]?.id ?? null, changedLayer: false, nextDoc: doc }
  }
  const crossSet = new Set<string>()
  const addCross = (id: string) => {
    const r = findRoom(doc, id)
    if (r && r.z !== target.z) crossSet.add(id)
  }
  for (const e of target.exits) addCross(e.targetRoomId)
  for (const r of doc.rooms) {
    if (r.id !== target.id && r.exits.some((e) => e.targetRoomId === target.id)) addCross(r.id)
  }
  const crossRooms = Array.from(crossSet).map((id) => findRoom(doc, id)!).filter(Boolean)
  const upperCount = crossRooms.filter((r) => r.z > target.z).length
  const lowerCount = crossRooms.filter((r) => r.z < target.z).length

  const plainRemoved = removeRoomFromDoc(doc, roomId)
  const broken = brokenCrossReachPairs(doc.rooms, plainRemoved.rooms, roomId)

  const makeOutcome = (partial: Partial<DeletionOutcome> & Pick<DeletionOutcome, 'removed' | 'tier' | 'nextDoc'>): DeletionOutcome => {
    const nextDoc = partial.nextDoc
    const sel = partial.removed ? pickAfterDelete(nextDoc.rooms, doc.viewLayer, target.x, target.y, target.z) : { z: doc.viewLayer, id: roomId }
    if (partial.removed) { nextDoc.viewLayer = sel.z; nextDoc.updatedAt = Date.now() }
    return {
      removed: partial.removed,
      bridged: partial.bridged ?? false,
      tier: partial.tier,
      upperCount, lowerCount,
      brokenCount: partial.brokenCount ?? broken.length,
      sampleFromName: broken[0]?.fromName || '',
      sampleToName: broken[0]?.toName || '',
      bridgeUName: partial.bridgeUName,
      bridgeDName: partial.bridgeDName,
      bridgeDirZh: partial.bridgeDirZh,
      nextSelectedId: sel.id,
      changedLayer: partial.removed ? sel.z !== doc.viewLayer : false,
      nextDoc
    }
  }

  if (!broken.length) return makeOutcome({ removed: true, tier: 'plain', nextDoc: plainRemoved })

  // Try strict 1x1 bridge using all adjacent upper/lower cross-layer neighbors of R (both in- and out-edges).
  const uOutIds = crossRooms.filter((r) => r.z > target.z).map((r) => r.id)
  const dOutIds = crossRooms.filter((r) => r.z < target.z).map((r) => r.id)
  if (uOutIds.length === 1 && dOutIds.length === 1) {
    const uId = uOutIds[0], dId = dOutIds[0]
    const uBefore = findRoom(doc, uId)!, dBefore = findRoom(doc, dId)!
    const uBidir = uBefore.exits.some((e) => e.targetRoomId === target.id) && target.exits.some((e) => e.targetRoomId === uId)
    const dBidir = dBefore.exits.some((e) => e.targetRoomId === target.id) && target.exits.some((e) => e.targetRoomId === dId)
    const bidir = uBidir && dBidir
    // Avoid clobbering an existing unrelated exit in the target slot.
    const uInRemoved = plainRemoved.rooms.find((r) => r.id === uId)!
    const dInRemoved = plainRemoved.rooms.find((r) => r.id === dId)!
    const slotU = getExitForDir(uInRemoved, 'down')
    const slotD = bidir ? getExitForDir(dInRemoved, 'up') : undefined
    if ((!slotU || slotU.targetRoomId === dId) && (!slotD || slotD.targetRoomId === uId)) {
      const bridgedDoc = cloneDoc(plainRemoved)
      connectRooms(bridgedDoc, uId, dId, 'down', bidir)
      const stillBroken = brokenCrossReachPairs(doc.rooms, bridgedDoc.rooms, roomId)
      if (!stillBroken.length) {
        return makeOutcome({
          removed: true, bridged: true, tier: 'bridge-1to1', nextDoc: bridgedDoc,
          bridgeUName: uBefore.name, bridgeDName: dBefore.name,
          bridgeDirZh: bidir ? '上下双向互通' : '单向向下连通'
        })
      }
    }
  }

  return makeOutcome({ removed: false, tier: 'blocked', nextDoc: doc })
}

/** Adjacent layer (strictly above when delta>0, below when delta<0) that actually has rooms; null if none. */
export function nextOccupiedLayer(rooms: MapRoom[], currentZ: number, delta: number): number | null {
  const zs = Array.from(new Set(rooms.map((r) => r.z))).sort((a, b) => a - b)
  if (delta > 0) return zs.find((z) => z > currentZ) ?? null
  if (delta < 0) {
    const below = zs.filter((z) => z < currentZ)
    return below.length ? below[below.length - 1] : null
  }
  return null
}

/** Jump to the top/left/bottom/right-most room on a layer (min y / min x / max y / max x); tie-break nearest to current selection. */
export function pickExtremalRoom(rooms: MapRoom[], side: 'top' | 'left' | 'bottom' | 'right', anchorId: string | null): MapRoom | null {
  if (!rooms.length) return null
  const key = (r: MapRoom) => side === 'top' ? r.y : side === 'bottom' ? -r.y : side === 'left' ? r.x : -r.x
  const anchor = anchorId ? rooms.find((r) => r.id === anchorId) : undefined
  let best = rooms[0], bestV = key(rooms[0]), bestD = Infinity
  for (const r of rooms) {
    const v = key(r)
    const d = anchor ? Math.hypot(r.x - anchor.x, r.y - anchor.y) : 0
    if (v < bestV - 1e-6 || (Math.abs(v - bestV) < 1e-6 && d < bestD)) { bestV = v; best = r; bestD = d }
  }
  return best
}

/** Substring-first fuzzy match over room names (primary) and notes (secondary) across all floors. */
export function fuzzyFilterRooms(rooms: MapRoom[], query: string): MapRoom[] {
  const q = (query || '').trim().toLowerCase()
  if (!q) return [...rooms].sort((a, b) => a.z - b.z || a.name.localeCompare(b.name))
  const scoreText = (text: string, base: number): number => {
    const t = text.toLowerCase()
    if (t === q) return base + 1000
    if (t.startsWith(q)) return base + 600
    const idx = t.indexOf(q)
    if (idx >= 0) return base + 450 - Math.min(idx, 80)
    // Subsequence match with contiguity bonus
    let qi = 0, streak = 0, bonus = 0, firstPos = -1
    for (let ti = 0; ti < t.length && qi < q.length; ti++) {
      if (t[ti] === q[qi]) {
        if (qi === 0) firstPos = ti
        streak++
        bonus += streak * 6
        qi++
      } else {
        streak = 0
      }
    }
    if (qi === q.length) return base + 120 + bonus - Math.min(firstPos, 60)
    return 0
  }
  const scored: { r: MapRoom; s: number }[] = []
  for (const r of rooms) {
    const s = scoreText(r.name, 100) || (r.notes ? scoreText(r.notes, 20) : 0)
    if (s > 0) scored.push({ r, s })
  }
  scored.sort((a, b) => b.s - a.s || a.r.z - b.r.z)
  return scored.map((x) => x.r)
}

export interface VisualEdge {
  key: string
  sourceId: string
  targetId: string
  dirCode: DirCode
  d: string
  label: string
  midX: number
  midY: number
  bidirectional: boolean
  selfLoop: boolean
}

function boundaryParam(dx: number, dy: number, hw: number, hh: number): number {
  const tx = dx !== 0 ? hw / Math.abs(dx) : Infinity
  const ty = dy !== 0 ? hh / Math.abs(dy) : Infinity
  const t = Math.min(tx, ty)
  return Number.isFinite(t) ? t : 0
}

/** Compute visual edges between rooms on the given layer (shared by canvas and PNG export). */
export function computeVisualEdges(rooms: MapRoom[], layer: number): VisualEdge[] {
  const onLayer = rooms.filter((r) => r.z === layer)
  const byId = new Map(onLayer.map((r) => [r.id, r]))
  const pairMap = new Map<string, { u: MapRoom, v: MapRoom, uv?: MapExit, vu?: MapExit }>()
  const selfEdges: VisualEdge[] = []

  for (const r of onLayer) {
    for (const e of r.exits) {
      const target = byId.get(e.targetRoomId)
      if (!target) continue
      if (target.id === r.id) {
        const x = r.x + ROOM_W / 2
        const d = `M ${x} ${r.y - 12} Q ${x + 38} ${r.y} ${x} ${r.y + 12}`
        selfEdges.push({
          key: `self-${r.id}-${e.direction}`,
          sourceId: r.id,
          targetId: r.id,
          dirCode: normalizeDir(e.direction) || 'e',
          d,
          label: DIR_META[normalizeDir(e.direction) || 'e'].short,
          midX: x + 32,
          midY: r.y,
          bidirectional: false,
          selfLoop: true
        })
        continue
      }
      const u = r.id < target.id ? r : target
      const v = r.id < target.id ? target : r
      const key = `${u.id}__${v.id}`
      let entry = pairMap.get(key)
      if (!entry) {
        entry = { u, v }
        pairMap.set(key, entry)
      }
      if (r.id === u.id) entry.uv = e
      else entry.vu = e
    }
  }

  const out: VisualEdge[] = []
  for (const [key, p] of pairMap) {
    const forward = p.uv ? { src: p.u, dst: p.v, exit: p.uv, rev: p.vu } : { src: p.v, dst: p.u, exit: p.vu as MapExit, rev: undefined }
    const dx = forward.dst.x - forward.src.x
    const dy = forward.dst.y - forward.src.y
    const t1 = boundaryParam(dx, dy, ROOM_W / 2 + 3, ROOM_H / 2 + 3)
    const t2 = boundaryParam(dx, dy, ROOM_W / 2 + 11, ROOM_H / 2 + 11)
    const x1 = forward.src.x + dx * t1
    const y1 = forward.src.y + dy * t1
    const x2 = forward.dst.x - dx * t2
    const y2 = forward.dst.y - dy * t2
    const dirCode = normalizeDir(forward.exit.direction) || 'n'
    const revCode = forward.rev ? normalizeDir(forward.rev.direction) : null
    let label = DIR_META[dirCode].short
    if (forward.rev && revCode && revCode !== DIR_META[dirCode].opp) {
      label = `${DIR_META[dirCode].short}/${DIR_META[revCode].short}`
    }
    out.push({
      key,
      sourceId: forward.src.id,
      targetId: forward.dst.id,
      dirCode,
      d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`,
      label,
      midX: (x1 + x2) / 2,
      midY: (y1 + y2) / 2,
      bidirectional: !!forward.rev,
      selfLoop: false
    })
  }
  return [...out, ...selfEdges]
}

export interface HandleSpec {
  dirCode: DirCode
  cx: number
  cy: number
}

/** 8 handles: 4 edge midpoints + 4 corners, in local coordinates relative to room center. */
export const HANDLES: HandleSpec[] = [
  { dirCode: 'nw', cx: -ROOM_W / 2, cy: -ROOM_H / 2 },
  { dirCode: 'n', cx: 0, cy: -ROOM_H / 2 },
  { dirCode: 'ne', cx: ROOM_W / 2, cy: -ROOM_H / 2 },
  { dirCode: 'w', cx: -ROOM_W / 2, cy: 0 },
  { dirCode: 'e', cx: ROOM_W / 2, cy: 0 },
  { dirCode: 'sw', cx: -ROOM_W / 2, cy: ROOM_H / 2 },
  { dirCode: 's', cx: 0, cy: ROOM_H / 2 },
  { dirCode: 'se', cx: ROOM_W / 2, cy: ROOM_H / 2 }
]

/** Wrap text into at most maxLines lines using display width units (ASCII=1, CJK/wide=2). */
export function wrapRoomName(name: string, maxUnits = 19, maxLines = 2): string[] {
  const chars = Array.from(name || '')
  if (!chars.length) return ['']
  const unitsOf = (ch: string) => (ch.codePointAt(0)! > 255 ? 2 : 1)
  const allLines: string[] = []
  let cur = ''
  let curU = 0
  for (const ch of chars) {
    const u = unitsOf(ch)
    if (cur && curU + u > maxUnits) {
      allLines.push(cur)
      cur = ''
      curU = 0
    }
    cur += ch
    curU += u
  }
  if (cur) allLines.push(cur)
  if (allLines.length <= maxLines) return allLines
  const kept = allLines.slice(0, maxLines - 1)
  const overflow = Array.from(allLines.slice(maxLines - 1).join(''))
  let last = ''
  let lu = 0
  for (const ch of overflow) {
    if (lu + unitsOf(ch) > maxUnits - 2) break
    last += ch
    lu += unitsOf(ch)
  }
  kept.push(last + '…')
  return kept
}

/** Sanitize unknown persisted room data into a clean MapRoom list. */
export function sanitizeRooms(rawRooms: unknown): MapRoom[] {
  if (!Array.isArray(rawRooms)) return []
  const seenIds = new Set<string>()
  const out: MapRoom[] = []
  for (const raw of rawRooms) {
    if (!raw || typeof raw !== 'object') continue
    const r = raw as Record<string, unknown>
    if (typeof r.id !== 'string' || !r.id.trim()) continue
    let id = r.id
    while (seenIds.has(id)) id = id + '-x'
    seenIds.add(id)
    const name = typeof r.name === 'string' && r.name.trim() ? r.name : 'Unnamed'
    const notes = typeof r.notes === 'string' ? r.notes : ''
    const x = typeof r.x === 'number' && Number.isFinite(r.x) ? r.x : 0
    const y = typeof r.y === 'number' && Number.isFinite(r.y) ? r.y : 0
    const z = typeof r.z === 'number' && Number.isFinite(r.z) ? Math.round(r.z) : 0
    const exitsRaw = Array.isArray(r.exits) ? r.exits : []
    const seenDirs = new Set<DirCode>()
    const exits: MapExit[] = []
    for (const er of exitsRaw) {
      if (!er || typeof er !== 'object') continue
      const ex = er as Record<string, unknown>
      const dc = normalizeDir(ex.direction)
      if (!dc || seenDirs.has(dc) || typeof ex.targetRoomId !== 'string') continue
      seenDirs.add(dc)
      exits.push({ direction: DIR_META[dc].name, targetRoomId: ex.targetRoomId })
    }
    out.push({ id, name, notes, exits, x, y, z })
  }
  // Drop exits pointing at non-existent rooms.
  const validIds = new Set(out.map((r) => r.id))
  for (const r of out) r.exits = r.exits.filter((e) => validIds.has(e.targetRoomId))
  return out
}

export function sanitizeMapDoc(raw: unknown): MapDoc | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  if (typeof r.id !== 'string' || !r.id) return null
  const rooms = sanitizeRooms(r.rooms)
  const layers = Array.from(new Set(rooms.map((x) => x.z))).sort((a, b) => a - b)
  const viewLayer = typeof r.viewLayer === 'number' && (layers.includes(Math.round(r.viewLayer)) || layers.length === 0)
    ? Math.round(r.viewLayer)
    : (layers.includes(0) ? 0 : (layers[0] ?? 0))
  return {
    id: r.id,
    title: typeof r.title === 'string' && r.title.trim() ? r.title : 'Untitled Map',
    ...(typeof r.gameId === 'string' && r.gameId ? { gameId: r.gameId } : {}),
    nextRoomNum: typeof r.nextRoomNum === 'number' && r.nextRoomNum > 0 ? Math.floor(r.nextRoomNum) : 1,
    viewLayer,
    rooms,
    updatedAt: typeof r.updatedAt === 'number' ? r.updatedAt : Date.now()
  }
}

/** Parse JSON exported from either legacy ifmap.html (array) or new MapTool (envelope or array). */
export function parseImportedMapJson(text: string, fallbackTitle = 'Imported Map'): MapDoc {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch (_) {
    throw new Error('Invalid JSON file / JSON 文件格式无法解析')
  }
  let rawRooms: unknown = null
  let title = fallbackTitle
  let gameId: string | undefined
  if (Array.isArray(data)) {
    rawRooms = data
  } else if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>
    if (Array.isArray(obj.rooms)) rawRooms = obj.rooms
    if (typeof obj.title === 'string' && obj.title.trim()) title = obj.title
    if (typeof obj.gameId === 'string' && obj.gameId) gameId = obj.gameId
  }
  if (!Array.isArray(rawRooms)) throw new Error('Not a map JSON (expected an array of rooms) / 不是有效的地图 JSON')
  const rooms = sanitizeRooms(rawRooms)
  if (rawRooms.length > 0 && rooms.length === 0) throw new Error('Map JSON contains no valid rooms / JSON 中没有有效的房间数据')
  const layers = Array.from(new Set(rooms.map((r) => r.z))).sort((a, b) => a - b)
  return {
    id: makeId(),
    title,
    ...(gameId ? { gameId } : {}),
    nextRoomNum: 1,
    viewLayer: layers.includes(0) ? 0 : (layers[0] ?? 0),
    rooms,
    updatedAt: Date.now()
  }
}

/** Export in the exact legacy JSON schema so if_map_data.json backups stay cross-compatible. */
export function serializeLegacyRooms(doc: MapDoc): string {
  const list = doc.rooms.map((r) => ({
    id: r.id,
    name: r.name,
    notes: r.notes,
    exits: r.exits.map((e) => ({ direction: e.direction, targetRoomId: e.targetRoomId })),
    x: r.x,
    y: r.y,
    z: r.z
  }))
  return JSON.stringify(list, null, 2)
}
