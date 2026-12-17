/** Map configuration for all five levels. Coordinates are tiles; walls are whatever is not carved out. */
export type RoomStyle = 'lobby' | 'class' | 'office' | 'trophy' | 'guard' | 'storage' | 'hall' | 'gym' | 'changing' | 'lockers' | 'training' | 'clean' | 'restroom' | 'assembly' | 'puzzle' | 'fortune' | 'counsel' | 'glass' | 'plaza' | 'lab' | 'studio' | 'cafeteria' | 'health' | 'throne' | 'vault' | 'yard';
export interface Room { id: string; name: string; x: number; y: number; w: number; h: number; style: RoomStyle; props?: [string, number, number][]; floor?: number }
export interface Npc { g: string; x: number; y: number }
export interface Stair { x: number; y: number; to: string; tx: number; ty: number; need?: string[]; needText?: string; up: boolean }
export interface FloorDef {
  id: string; name: string; sub: string; w: number; h: number; spawn: [number, number]; rooms: Room[]; doors: [number, number, number, number][]; npcs: Npc[]; stairs: Stair[];
  chests: { id: string; x: number; y: number; loot: string; hidden?: boolean }[]; tint: number; light: number; wall: number; wallTop: number; floorA: number; floorB: number; music: string; mandatory: string[];
}
const R = (id: string, name: string, x: number, y: number, w: number, h: number, style: RoomStyle, props?: Room['props'], floor?: number): Room => ({ id, name, x, y, w, h, style, props, floor });
export const FLOORS: Record<string, FloorDef> = {
  OUT: {
    id: 'OUT', name: 'Schoolyard', sub: 'An Ordinary Morning', w: 46, h: 30, spawn: [23, 23], tint: 0xfff4e0, light: 0xffe8b0, wall: 0xc98a5a, wallTop: 0x4a2c34, floorA: 0x7a9a5a, floorB: 0x739254, music: 'f1', mandatory: [],
    rooms: [R('yard', 'Schoolyard', 3, 6, 40, 21, 'yard')], doors: [], npcs: [], stairs: [{ x: 22, y: 6, to: 'F1', tx: 30, ty: 37, up: true }], chests: [{ id: 'c_yard', x: 41, y: 24, loot: 'bandage', hidden: true }],
  },
  F1: {
    id: 'F1', name: 'Floor 1', sub: 'The Entrance Examination', w: 60, h: 42, spawn: [30, 38], tint: 0xfff0d8, light: 0xffe2a8, wall: 0xd8c49a, wallTop: 0x6a4a3a, floorA: 0xc49a6a, floorB: 0xb88c5c, music: 'f1', mandatory: ['balsan', 'muugii', 'suuri', 'baga', 'oga'],
    rooms: [
      R('lobby', 'Entrance Hall', 20, 26, 20, 14, 'lobby'), R('hall', 'Ground Corridor', 3, 18, 54, 6, 'hall'), R('grade1', 'First-Grade Classroom', 3, 4, 19, 12, 'class', [['poster_abc', 8, 3], ['poster_map', 17, 3]], 0xe0c08a),
      R('office', 'Registration Office', 25, 4, 18, 12, 'office', undefined, 0xa8606a), R('trophy', 'Hall of Crowns', 46, 4, 11, 12, 'trophy', undefined, 0x7a5a9a), R('post', 'Guard Post', 3, 27, 14, 10, 'guard', undefined, 0x8a94a8), R('store', 'Old Storage', 43, 27, 14, 10, 'storage', undefined, 0x8a7458),
    ],
    doors: [[29, 24, 2, 2], [12, 16, 2, 2], [33, 16, 2, 2], [51, 16, 2, 2], [9, 24, 2, 3], [49, 24, 2, 3], [22, 9, 3, 2], [43, 10, 3, 2]],
    npcs: [{ g: 'balsan', x: 26, y: 30 }, { g: 'muugii', x: 34, y: 30 }, { g: 'suuri', x: 30, y: 28 }, { g: 'baga', x: 12, y: 7 }, { g: 'oga', x: 34, y: 7 }],
    stairs: [{ x: 22, y: 38, to: 'OUT', tx: 22, ty: 9, up: false }, { x: 55, y: 19, to: 'B1', tx: 5, ty: 29, need: ['oga'], needText: 'Oga must approve your registration first.', up: false }],
    chests: [{ id: 'c_post', x: 5, y: 34, loot: 'bandage' }, { id: 'c_store', x: 55, y: 29, loot: 'penblade', hidden: true }, { id: 'c_trophy', x: 47, y: 14, loot: 'coin' }],
  },
  B1: {
    id: 'B1', name: 'Basement B1', sub: 'The Physical Trial', w: 58, h: 40, spawn: [5, 29], tint: 0xd8e4ff, light: 0xbcd8ff, wall: 0x9fb0c4, wallTop: 0x3a465c, floorA: 0x8c98a8, floorB: 0x818d9e, music: 'b1', mandatory: ['jack'],
    rooms: [
      R('gym', 'Gymnasium', 17, 4, 28, 20, 'gym', undefined, 0xd8a05a), R('change', 'Changing Room', 3, 4, 11, 9, 'changing', undefined, 0x9ac0c8), R('lockers', 'Locker Hall', 3, 16, 11, 8, 'lockers'), R('hall', 'Lower Corridor', 3, 27, 52, 5, 'hall'),
      R('train', 'Training Station', 48, 4, 7, 20, 'training', undefined, 0x5a6a80), R('store', 'Equipment Cache', 24, 35, 12, 4, 'storage', undefined, 0x6a6a5a),
    ],
    doors: [[30, 24, 2, 3], [8, 13, 2, 3], [8, 24, 2, 3], [51, 24, 2, 3], [14, 19, 3, 2], [29, 32, 1, 3]],
    npcs: [{ g: 'jack', x: 31, y: 9 }], stairs: [{ x: 3, y: 28, to: 'F1', tx: 53, ty: 21, up: true }, { x: 53, y: 28, to: 'F2', tx: 6, ty: 22, need: ['jack'], needText: 'Jack guards the way up. Pass his trial.', up: true }],
    chests: [{ id: 'c_cache', x: 34, y: 37, loot: 'heavy_boots', hidden: true }, { id: 'c_train', x: 53, y: 5, loot: 'battery' }],
  },
  F2: {
    id: 'F2', name: 'Floor 2', sub: 'The Hall of Discipline', w: 74, h: 46, spawn: [6, 22], tint: 0xe4fff4, light: 0xd8ffe8, wall: 0xb8ccb4, wallTop: 0x35564a, floorA: 0xd4dcd0, floorB: 0xbcc8bc, music: 'f2', mandatory: ['baljka', 'chemka', 'anarod'],
    rooms: [
      R('hall', 'Hall of Discipline', 3, 20, 68, 6, 'hall'), R('z1', 'Z1: Geography', 3, 4, 18, 13, 'class', [['globe', 4, 5], ['poster_map', 8, 3], ['poster_map', 16, 3]], 0x9aa86a), R('z2', 'Z2: The Hidden Expedition', 24, 4, 14, 13, 'puzzle', undefined, 0x6a7a94), R('z3', 'Z3: The Chamber of Fortune', 41, 4, 12, 13, 'fortune', undefined, 0x8a5a7a),
      R('counsel', "Anar-Od's Office", 56, 4, 15, 13, 'counsel', undefined, 0x9a7ab0), R('clean', 'Cleaning Station', 3, 29, 10, 8, 'clean', undefined, 0x9ac8d0), R('rest', 'Restroom', 16, 29, 9, 8, 'restroom', undefined, 0xb8d8e0), R('assembly', 'Assembly Hall', 28, 29, 28, 14, 'assembly', undefined, 0xa8744a), R('vault', 'Assembly Vault', 60, 29, 11, 8, 'vault', undefined, 0x5a5a7a),
    ],
    doors: [[11, 17, 2, 3], [30, 17, 2, 3], [46, 17, 2, 3], [62, 17, 2, 3], [7, 26, 2, 3], [20, 26, 1, 3], [41, 26, 2, 3], [56, 33, 4, 2], [21, 11, 3, 2], [38, 11, 3, 2], [53, 11, 3, 2]],
    npcs: [{ g: 'baljka', x: 12, y: 7 }, { g: 'anarod', x: 63, y: 7 }, { g: 'chemka', x: 42, y: 32 }, { g: 'cleaner', x: 17, y: 22 }, { g: 'sarnai', x: 54, y: 22 }],
    stairs: [{ x: 3, y: 21, to: 'B1', tx: 52, ty: 29, up: false }, { x: 69, y: 21, to: 'F3', tx: 22, ty: 77, need: ['baljka', 'chemka', 'anarod'], needText: 'Anar-Od, Baljka and Chemka must all sign your clearance.', up: true }],
    chests: [{ id: 'c_vault', x: 65, y: 31, loot: 'mirror_pin' }, { id: 'c_vault2', x: 68, y: 31, loot: 'coin' }, { id: 'c_rest', x: 24, y: 35, loot: 'clearmind', hidden: true }, { id: 'c_stage', x: 54, y: 41, loot: 'battery', hidden: true }],
  },
  F3: {
    id: 'F3', name: 'Floor 3', sub: 'The Academy of Knowledge', w: 64, h: 84, spawn: [22, 77], tint: 0xdce8ff, light: 0xc8e0ff, wall: 0x8ab0c8, wallTop: 0x2a4a68, floorA: 0xb8c4d8, floorB: 0xa8b6cc, music: 'f3', mandatory: ['tso', 'davaa', 'tsolmon', 'oyu', 'sainjargal', 'purvee', 'khuvizaya'],
    rooms: [
      R('hall', 'Glass Gallery', 28, 4, 8, 62, 'hall'), R('plaza', 'Gallery Plaza', 18, 68, 28, 13, 'plaza'), R('y1', 'Y1: Physics', 4, 4, 22, 13, 'glass', [['telescope', 6, 5]], 0x5a7a9a), R('y2', 'Y2: Social Studies', 4, 20, 22, 13, 'glass', [['poster_map', 8, 19]], 0x8a7a6a), R('y3', 'Y3: History', 4, 36, 22, 13, 'glass', [['statue', 6, 37], ['statue', 23, 37]], 0xa8844a), R('y4', 'Y4: Psychology', 4, 52, 22, 13, 'glass', [['mirror', 6, 53], ['mirror', 22, 53]], 0x5a4a8a),
      R('y5', 'Y5: Mongolian Script', 38, 4, 22, 13, 'glass', [['poster_script', 42, 3], ['poster_script', 55, 3]], 0x4a6a9a), R('y6', 'Y6: Literature', 38, 20, 22, 13, 'glass', [['piano', 40, 21]], 0x8a4a5a), R('y7', 'Y7: Social Games', 38, 36, 22, 13, 'glass', [['sofa', 40, 37]], 0x5a8a6a), R('acc', 'Accounting Office', 38, 52, 22, 13, 'office', undefined, 0x4a7a5a),
    ],
    doors: [[26, 10, 2, 2], [26, 26, 2, 2], [26, 42, 2, 2], [26, 58, 2, 2], [36, 10, 2, 2], [36, 26, 2, 2], [36, 42, 2, 2], [36, 58, 2, 2], [31, 66, 2, 2], [20, 17, 2, 3], [20, 33, 2, 3], [20, 49, 2, 3], [53, 17, 2, 3], [53, 33, 2, 3], [53, 49, 2, 3], [40, 65, 2, 3], [22, 65, 2, 3]],
    npcs: [{ g: 'oyu', x: 14, y: 8 }, { g: 'tsolmon', x: 14, y: 24 }, { g: 'davaa', x: 14, y: 40 }, { g: 'tso', x: 14, y: 56 }, { g: 'sainjargal', x: 49, y: 8 }, { g: 'purvee', x: 49, y: 24 }, { g: 'khuvizaya', x: 49, y: 40 }, { g: 'oyunsuren', x: 49, y: 56 }, { g: 'uuganaa', x: 40, y: 73 }, { g: 'erhme', x: 33, y: 34 }, { g: 'buyka', x: 30, y: 52 }],
    stairs: [{ x: 19, y: 76, to: 'F2', tx: 67, ty: 22, up: false }, { x: 31, y: 4, to: 'F4', tx: 26, ty: 78, need: ['oyu', 'tsolmon', 'davaa', 'tso', 'sainjargal', 'purvee', 'khuvizaya'], needText: 'All seven glass classrooms must be cleared.', up: true }],
    chests: [{ id: 'c_plaza', x: 44, y: 79, loot: 'clearmind' }, { id: 'c_y4', x: 24, y: 63, loot: 'battery', hidden: true }, { id: 'c_acc', x: 58, y: 63, loot: 'coin' }],
  },
  F4: {
    id: 'F4', name: 'Floor 4', sub: 'The Final Ascension', w: 66, h: 86, spawn: [26, 78], tint: 0xe0c8ff, light: 0xe8c0ff, wall: 0x7a6a9a, wallTop: 0x2c2048, floorA: 0x8a80a8, floorB: 0x7c7298, music: 'f4', mandatory: ['tuguldur', 'lhagva', 'deegii', 'sanchir', 'sobo', 'urnukh'],
    rooms: [
      R('throne', 'Final Examination Chamber', 17, 4, 32, 17, 'throne', undefined, 0x4a3a6a), R('hall', 'Ascension Hall', 29, 24, 8, 45, 'hall'), R('math', 'Mathematics Chamber', 4, 24, 22, 13, 'class', [['poster_graph', 8, 23], ['poster_graph', 20, 23]], 0x3a5a8a), R('ict', 'ICT and Engineering Studio', 40, 24, 22, 13, 'studio', undefined, 0x2a4a50), R('bio', 'Biology Laboratory', 4, 40, 22, 13, 'lab', [['skeleton', 6, 41]], 0x5a8a5a), R('chem', 'Chemistry Laboratory', 40, 40, 22, 13, 'lab', [['poster_table', 46, 39], ['poster_table', 55, 39]], 0x7a4a8a),
      R('cafe', 'Cafeteria', 4, 56, 22, 13, 'cafeteria', undefined, 0xc88a5a), R('phys', 'Advanced Physics Classroom', 40, 56, 22, 13, 'lab', [['telescope', 42, 57]], 0x5a7aa8), R('lobby', 'Upper Landing', 20, 72, 26, 11, 'plaza'), R('health', 'Health Office', 4, 73, 13, 10, 'health', undefined, 0xa8e0d8),
    ],
    doors: [[32, 21, 2, 3], [26, 30, 3, 2], [37, 30, 3, 2], [26, 46, 3, 2], [37, 46, 3, 2], [26, 62, 3, 2], [37, 62, 3, 2], [32, 69, 2, 3], [17, 77, 3, 2], [7, 37, 2, 3], [7, 53, 2, 3], [57, 37, 2, 3], [57, 53, 2, 3], [22, 69, 2, 3], [42, 69, 2, 3]],
    npcs: [{ g: 'sanchir', x: 15, y: 28 }, { g: 'sobo', x: 51, y: 28 }, { g: 'deegii', x: 15, y: 44 }, { g: 'lhagva', x: 51, y: 44 }, { g: 'tuguldur', x: 51, y: 60 }, { g: 'cookA', x: 12, y: 59 }, { g: 'cookB', x: 18, y: 59 }, { g: 'nomluun', x: 10, y: 76 }, { g: 'urnukh', x: 33, y: 8 }],
    stairs: [{ x: 22, y: 77, to: 'F3', tx: 31, ty: 7, up: false }],
    chests: [{ id: 'c_land', x: 44, y: 81, loot: 'bandage' }, { id: 'c_cafe', x: 5, y: 67, loot: 'clearmind', hidden: true }],
  },
};
export const FLOOR_ORDER = ['F1', 'B1', 'F2', 'F3', 'F4'];
export const ALL_FLOORS = ['OUT', ...FLOOR_ORDER];
export const ALL_MANDATORY = FLOOR_ORDER.flatMap((f) => FLOORS[f].mandatory);
/** prop id -> footprint in tiles [w, h, solid, wall-mounted] */
export const PROPS: Record<string, [number, number, number, number?]> = {
  desk: [1, 1, 1], tdesk: [3, 1, 1], shelf: [2, 1, 1], board: [5, 1, 0, 1], locker: [1, 1, 1], plant: [1, 1, 1], trophy: [2, 1, 1], bench: [2, 1, 1], hoop: [2, 1, 1], mat: [3, 2, 0], sink: [1, 1, 1], stall: [2, 1, 1], lab: [2, 1, 1], pc: [2, 1, 1], table: [3, 1, 1], counter: [2, 1, 1], bed: [1, 2, 1],
  stage: [8, 1, 1], window: [2, 1, 0, 1], notice: [2, 1, 0, 1], statue: [1, 1, 1], vend: [1, 1, 1], piano: [2, 1, 1], globe: [1, 1, 1], lamp: [1, 1, 1], poster_abc: [2, 1, 0, 1], poster_map: [2, 1, 0, 1], poster_script: [2, 1, 0, 1], poster_graph: [2, 1, 0, 1], poster_table: [3, 1, 0, 1], banner: [1, 1, 0, 1], pillar: [1, 1, 1], crate: [1, 1, 1],
  mirror: [1, 1, 1], dummy: [1, 1, 1], skeleton: [1, 1, 1], telescope: [1, 1, 1], sofa: [2, 1, 1], weights: [2, 1, 1], bucket: [1, 1, 1], stove: [2, 1, 1], throne: [3, 1, 1], crownstand: [1, 1, 1], rug: [6, 4, 0], cone: [1, 1, 0],
};
/** Furnish a room along its edges so the middle stays open for encounters. */
export function furnish(r: Room): [string, number, number][] {
  const o: [string, number, number][] = [...(r.props ?? [])], { x, y, w, h } = r, X = x + w - 1, Y = y + h - 1, mid = x + (w >> 1);
  const put = (id: string, ...at: [number, number][]) => at.forEach((a) => o.push([id, ...a]));
  const sides = (id: string, step = 2, from = 3) => { for (let j = y + from; j <= Y - 1; j += step) put(id, [x, j], [X - (PROPS[id][0] - 1), j]); };
  switch (r.style) {
    case 'yard': for (let i = x + 2; i < X - 2; i += 4) if (Math.abs(i - mid) > 3) put('window', [i, y - 1]); put('banner', [mid - 4, y - 1], [mid + 3, y - 1]); put('lamp', [mid - 4, y + 4], [mid + 4, y + 4], [mid - 4, y + 12], [mid + 4, y + 12]); for (const [a, c] of [[0, 2], [0, 8], [0, 14], [5, 19], [12, 19], [27, 19], [34, 19], [39, 2], [39, 8], [39, 13], [7, 4], [32, 4]]) put('plant', [x + a, y + c]); put('bench', [x + 6, y + 10], [x + 30, y + 10], [x + 6, y + 15], [x + 30, y + 15]); put('statue', [x + 11, y + 7], [x + 28, y + 7]); put('notice', [x + 28, y - 1]); break;
    case 'lobby': put('banner', [x + 3, y - 1], [X - 3, y - 1]); put('notice', [x + 5, y - 1]); put('plant', [x, y], [X, y], [x, Y], [X, Y]); put('bench', [x, y + 5], [X - 1, y + 5]); put('vend', [x, y + 8]); put('rug', [mid - 3, y + 8]); break;
    case 'hall': if (w > h) for (let i = x + 4; i < X - 3; i += 9) put('lamp', [i, y]); else for (let j = y + 5; j < Y - 2; j += 8) put('lamp', [x, j], [X, j]); if (w > h) for (let i = x + 8; i < X - 4; i += 9) { put('window', [i + 1, y - 1]); } break;
    case 'class': put('board', [mid - 2, y - 1]); sides('desk'); put('shelf', [x, y], [X - 1, y]); put('plant', [x, Y]); break;
    case 'office': put('shelf', [x, y], [x + 2, y], [X - 3, y], [X - 1, y]); put('tdesk', [x + 4, y + 1]); put('plant', [x, Y], [X, Y]); put('crate', [X, y + 3]); put('notice', [mid + 2, y - 1]); sides('locker', 3, 4); break;
    case 'trophy': put('crownstand', [mid, y + 2]); put('trophy', [x, y], [X - 1, y]); put('pillar', [x + 2, y + 4], [X - 2, y + 4], [x + 2, y + 8], [X - 2, y + 8]); put('banner', [x + 2, y - 1], [X - 2, y - 1]); break;
    case 'guard': put('locker', [x, y], [x + 1, y], [x + 2, y]); put('tdesk', [x + 8, y]); put('dummy', [X - 1, Y - 2]); put('bench', [x + 4, y]); break;
    case 'storage': case 'vault': for (let i = x; i <= X; i += 3) put('crate', [i, y]); put('crate', [x, y + 1], [x, Y]); if (h > 6) put('crate', [X - 3, y + 2], [X - 3, y + 1]); break;
    case 'gym': put('hoop', [mid - 1, y], [mid - 1, Y]); for (let j = y + 3; j < Y - 2; j += 4) put('bench', [x, j], [X - 1, j]); put('weights', [x, y], [X - 1, y]); put('banner', [x + 4, y - 1], [X - 4, y - 1]); put('mat', [x + 2, Y - 2]); break;
    case 'changing': for (let i = x; i < x + 6; i++) put('locker', [i, y]); put('mirror', [X, y]); put('bench', [x + 2, y + 4], [x + 6, y + 4]); break;
    case 'lockers': put('vend', [X, y + 4]); for (let i = x; i <= X; i++) if (i !== 8 && i !== 9) put('locker', [i, y]); put('bench', [x + 1, y + 4]); break;
    case 'training': put('weights', [x, y + 3], [x, y + 7]); put('dummy', [X - 1, y + 6], [X - 1, y + 11]); put('mat', [x + 2, y + 14]); break;
    case 'clean': put('bucket', [x, y], [x + 1, y]); put('sink', [X, y], [X - 1, y]); put('shelf', [x + 3, y]); break;
    case 'restroom': put('vend', [x, Y]); put('stall', [x, y], [x + 2, y], [x + 4, y]); put('sink', [X, y + 2], [X, y + 4]); put('mirror', [X, y]); break;
    case 'assembly': put('stage', [mid - 8, y], [mid, y]); for (let j = y + 4; j < Y - 1; j += 3) put('bench', [x, j], [X - 1, j]); put('piano', [x, y]); put('banner', [x + 3, y - 1], [X - 3, y - 1]); break;
    case 'puzzle': put('pillar', [x, y], [X, y], [x, Y], [X, Y]); put('globe', [x + 1, y]); break;
    case 'fortune': put('pillar', [x, y], [X, y]); put('lamp', [x, y + 6], [X, y + 6]); put('rug', [mid - 3, y + 6]); break;
    case 'counsel': put('sofa', [x, y + 3], [X - 1, y + 3]); put('mirror', [x, y], [X, y], [x, Y], [X, Y]); put('plant', [x + 2, y], [X - 2, y]); put('window', [mid - 1, y - 1]); break;
    case 'glass': put('board', [mid - 2, y - 1]); sides('desk'); put('shelf', [X - 1, y]); put('plant', [x, Y], [X, Y]); break;
    case 'plaza': put('vend', [X - 3, y]); put('plant', [x, y], [X, y], [x, Y]); put('bench', [x + 4, y], [X - 6, y]); put('pillar', [x + 6, y + 4], [X - 6, y + 4], [x + 6, y + 8], [X - 6, y + 8]); put('window', [x + 5, y - 1], [X - 7, y - 1]); break;
    case 'lab': put('board', [mid - 2, y - 1]); sides('lab', 3); put('shelf', [x + 3, y], [X - 2, y]); put('sink', [X, Y]); break;
    case 'studio': put('board', [mid - 2, y - 1]); sides('pc', 3); put('shelf', [x, y]); put('pc', [X - 2, y]); put('lamp', [x + 3, y]); break;
    case 'cafeteria': put('counter', [x + 4, y + 1], [x + 12, y + 1]); put('stove', [x + 6, y], [x + 9, y], [x + 14, y]); put('table', [x + 2, y + 7], [X - 4, y + 7], [x + 2, y + 10], [X - 4, y + 10]); put('vend', [X, y]); break;
    case 'health': put('bed', [X, y], [X - 2, y], [X, y + 4]); put('tdesk', [x + 1, y + 1]); put('shelf', [x, y]); put('plant', [x, Y]); break;
    case 'throne': put('throne', [mid - 1, y]); for (let i = 0; i < 4; i++) put('pillar', [x + 1, y + 2 + i * 4], [X - 1, y + 2 + i * 4]); put('banner', [x + 4, y - 1], [x + 8, y - 1], [X - 8, y - 1], [X - 4, y - 1]); put('shelf', [x + 3, y], [X - 4, y]); put('rug', [mid - 3, y + 10]); break;
  }
  return o;
}
