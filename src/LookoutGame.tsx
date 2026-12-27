import {useEffect, useRef, useState} from 'react';
import {Link} from 'react-router-dom';

const TILE = 16;
const COLS = 15;
const ROWS = 38;
const VIEW_TILES = 10;
const VW = VIEW_TILES * TILE;
const VH = VIEW_TILES * TILE;
const MAP_W = COLS * TILE;
const MAP_H = ROWS * TILE;

type Pos = {x: number; y: number};

// 0 grass, 1 path, 2 stone, 3 lookout floor, 4 rail/wall, 5 ladder, 6 water, 7 tree, 8 flowers, 9 sky, 10 cloud
const MAP: number[][] = [
  [9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9], // 0
  [9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9], // 1
  [9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9], // 2
  [2, 2, 2, 2, 2, 2, 9, 9, 9, 9, 9, 9, 9, 9, 9], // 3 rock
  [2, 2, 3, 3, 3, 3, 9, 9, 9, 9, 9, 9, 9, 9, 9], // 4 lookout ledge
  [2, 2, 2, 5, 2, 2, 9, 9, 9, 9, 9, 9, 9, 9, 9], // 5 ledge edge
  [2, 2, 2, 5, 2, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9], // 6
  [2, 2, 2, 5, 2, 9, 9, 9, 9, 9, 9, 9, 10, 9, 9], // 7
  [2, 2, 2, 5, 2, 2, 9, 9, 9, 9, 9, 9, 9, 9, 9], // 8
  [2, 2, 2, 5, 2, 2, 9, 9, 9, 9, 9, 9, 9, 9, 9], // 9
  [2, 2, 2, 5, 2, 9, 9, 9, 9, 9, 10, 9, 9, 9, 9], // 10
  [2, 2, 2, 5, 2, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9], // 11
  [2, 2, 2, 5, 2, 2, 9, 9, 9, 9, 9, 9, 9, 9, 9], // 12
  [2, 2, 2, 5, 2, 2, 9, 9, 9, 9, 9, 9, 9, 9, 9], // 13
  [2, 2, 2, 5, 2, 9, 9, 9, 9, 9, 9, 9, 10, 9, 9], // 14
  [2, 2, 2, 5, 2, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9], // 15
  [2, 2, 2, 5, 2, 2, 9, 9, 9, 9, 9, 9, 9, 9, 9], // 16
  [2, 2, 2, 5, 2, 2, 9, 9, 9, 9, 9, 9, 9, 9, 9], // 17
  [2, 2, 2, 5, 2, 2, 9, 9, 9, 10, 9, 9, 9, 9, 9], // 18
  [2, 2, 2, 5, 2, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9], // 19
  [2, 2, 2, 5, 2, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9], // 20
  [2, 2, 2, 5, 2, 2, 9, 9, 9, 9, 9, 9, 9, 9, 9], // 21
  [2, 2, 2, 5, 2, 2, 9, 9, 9, 9, 10, 9, 9, 9, 9], // 22
  [2, 2, 2, 5, 2, 2, 9, 9, 9, 9, 9, 9, 9, 9, 9], // 23
  [2, 2, 2, 5, 2, 2, 9, 9, 9, 9, 9, 9, 9, 9, 9], // 24
  [2, 2, 2, 5, 2, 2, 2, 9, 9, 9, 9, 9, 9, 9, 9], // 25
  [2, 2, 2, 5, 2, 2, 2, 9, 9, 9, 9, 9, 9, 9, 9], // 26
  [2, 2, 2, 5, 2, 2, 2, 9, 9, 9, 9, 9, 9, 9, 9], // 27
  [2, 2, 2, 5, 2, 2, 2, 2, 9, 9, 9, 9, 9, 9, 9], // 28
  [0, 2, 2, 5, 2, 2, 2, 2, 9, 9, 9, 9, 9, 9, 9], // 29
  [0, 0, 2, 5, 2, 2, 2, 0, 0, 0, 0, 0, 9, 9, 9], // 30
  [0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 8, 0, 0, 0, 0], // 31
  [7, 0, 0, 1, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 7], // 32
  [7, 0, 8, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 7], // 33
  [0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 0, 8, 0, 0, 0], // 34
  [0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 0, 0], // 35
  [1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0], // 36
  [1, 0, 0, 6, 6, 0, 1, 0, 0, 0, 0, 1, 1, 0, 0], // 37
];

const SOLID = new Set([2, 4, 6, 7, 9, 10]);
const NPC: Pos = {x: 5, y: 4};
const SPAWN: Pos = {x: 7, y: 35};

const LOOKOUT_WS_URL =
  import.meta.env.VITE_LOOKOUT_WS_URL ||
  (window.location.hostname === 'localhost'
    ? 'ws://localhost:8183/ws'
    : 'wss://api.thelookout.dev/lookout-ws');

const PLAYER_COLORS = ['#2f6f8f', '#d08a4a', '#7a5fa8', '#3f8f6a', '#c85a6a'];
const DEFAULT_PLAYER_COLOR = PLAYER_COLORS[Math.floor(Math.random() * PLAYER_COLORS.length)];

type RemotePlayer = {
  id: string;
  color: string;
  x: number;
  y: number;
  dir: number;
  step: number;
  phase: string;
};

function isSolid(x: number, y: number) {
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return true;
  return SOLID.has(MAP[y][x]);
}

function drawTile(ctx: CanvasRenderingContext2D, t: number, x: number, y: number) {
  const px = x * TILE;
  const py = y * TILE;
  if (t === 9) return;
  if (t === 0) {
    // grass (dusk)
    ctx.fillStyle = '#436f56';
    ctx.fillRect(px, py, TILE, TILE);
    ctx.fillStyle = '#38604b';
    ctx.fillRect(px + 1, py + 2, 1, 2);
    ctx.fillRect(px + 2, py + 1, 1, 1);
    ctx.fillRect(px + 9, py + 8, 1, 2);
    ctx.fillRect(px + 10, py + 7, 1, 1);
    ctx.fillRect(px + 5, py + 12, 1, 2);
    ctx.fillRect(px + 6, py + 11, 1, 1);
    ctx.fillStyle = '#53805f';
    ctx.fillRect(px + 12, py + 3, 1, 1);
    ctx.fillRect(px + 3, py + 9, 1, 1);
  } else if (t === 1) {
    // path (dusk)
    ctx.fillStyle = '#9e8e74';
    ctx.fillRect(px, py, TILE, TILE);
    ctx.fillStyle = '#8a7961';
    ctx.fillRect(px + 2, py + 3, 2, 1);
    ctx.fillRect(px + 10, py + 6, 2, 1);
    ctx.fillRect(px + 5, py + 12, 2, 1);
    ctx.fillRect(px + 12, py + 13, 1, 1);
    ctx.fillStyle = '#b5a58b';
    ctx.fillRect(px + 1, py + 10, 1, 1);
    ctx.fillRect(px + 8, py + 2, 1, 1);
  } else if (t === 2) {
    // keep structure mostly open; legs/floor are drawn as an overlay
    if (y >= 30) {
      // small stone footing at base
      ctx.fillStyle = '#6f6a62';
      ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = '#8a847a';
      ctx.fillRect(px + 1, py + 1, 6, 5);
      ctx.fillRect(px + 9, py + 9, 6, 6);
      ctx.fillStyle = '#56524c';
      ctx.fillRect(px + 8, py + 1, 1, 7);
      ctx.fillRect(px + 0, py + 8, 16, 1);
      ctx.fillStyle = '#7b756c';
      ctx.fillRect(px + 2, py + 10, 4, 3);
    }
  } else if (t === 3) {
    // thin top floor (surface near feet level)
    ctx.fillStyle = '#5a3f28';
    ctx.fillRect(px, py + 13, TILE, 3);
    ctx.fillStyle = '#b0895e';
    ctx.fillRect(px, py + 13, TILE, 1);
    ctx.fillStyle = '#7a5838';
    ctx.fillRect(px, py + 14, TILE, 2);
  } else if (t === 4) {
    // no-op (kept for map compatibility)
  } else if (t === 5) {
    // ladder against sky/backdrop
    // rails
    ctx.fillStyle = '#7a5830';
    ctx.fillRect(px + 3, py, 2, TILE);
    ctx.fillRect(px + 11, py, 2, TILE);
    ctx.fillStyle = '#9a7448';
    ctx.fillRect(px + 4, py, 1, TILE);
    ctx.fillRect(px + 12, py, 1, TILE);
    // rungs
    ctx.fillStyle = '#c8a060';
    ctx.fillRect(px + 3, py + 2, 10, 2);
    ctx.fillRect(px + 3, py + 8, 10, 2);
    ctx.fillRect(px + 3, py + 14, 10, 2);
    ctx.fillStyle = '#e0c888';
    ctx.fillRect(px + 3, py + 2, 10, 1);
    ctx.fillRect(px + 3, py + 8, 10, 1);
    ctx.fillRect(px + 3, py + 14, 10, 1);
  } else if (t === 6) {
    // water
    ctx.fillStyle = '#3f78b8';
    ctx.fillRect(px, py, TILE, TILE);
    ctx.fillStyle = '#6aa8d8';
    ctx.fillRect(px + 2, py + 3, 4, 1);
    ctx.fillRect(px + 3, py + 4, 2, 1);
    ctx.fillRect(px + 9, py + 10, 4, 1);
    ctx.fillRect(px + 10, py + 11, 2, 1);
    ctx.fillStyle = '#2f6898';
    ctx.fillRect(px + 0, py + 15, 16, 1);
  } else if (t === 7) {
    // evergreen tree (dusk)
    ctx.fillStyle = '#3f6a52';
    ctx.fillRect(px, py, TILE, TILE);
    // trunk
    ctx.fillStyle = '#5a3f2a';
    ctx.fillRect(px + 7, py + 11, 2, 4);
    ctx.fillStyle = '#6e5238';
    ctx.fillRect(px + 7, py + 11, 1, 4);
    // layered pine
    ctx.fillStyle = '#1c4a34';
    ctx.fillRect(px + 6, py + 2, 4, 2);
    ctx.fillRect(px + 4, py + 4, 8, 2);
    ctx.fillRect(px + 3, py + 6, 10, 2);
    ctx.fillRect(px + 2, py + 8, 12, 3);
    // highlights
    ctx.fillStyle = '#2a6242';
    ctx.fillRect(px + 6, py + 2, 2, 1);
    ctx.fillRect(px + 4, py + 4, 3, 1);
    ctx.fillRect(px + 3, py + 6, 4, 1);
    ctx.fillRect(px + 2, py + 8, 5, 1);
    // shadow edge
    ctx.fillStyle = '#143a28';
    ctx.fillRect(px + 10, py + 5, 2, 1);
    ctx.fillRect(px + 11, py + 7, 2, 1);
    ctx.fillRect(px + 12, py + 9, 2, 2);
  } else if (t === 8) {
    // tall grass / flowers (dusk)
    ctx.fillStyle = '#3f6a52';
    ctx.fillRect(px, py, TILE, TILE);
    ctx.fillStyle = '#2a5a3c';
    ctx.fillRect(px + 2, py + 8, 1, 5);
    ctx.fillRect(px + 4, py + 7, 1, 6);
    ctx.fillRect(px + 6, py + 9, 1, 4);
    ctx.fillRect(px + 10, py + 7, 1, 6);
    ctx.fillRect(px + 12, py + 8, 1, 5);
    ctx.fillStyle = '#a84a68';
    ctx.fillRect(px + 3, py + 5, 2, 2);
    ctx.fillStyle = '#b89248';
    ctx.fillRect(px + 10, py + 4, 2, 2);
  } else if (t === 10) {
    // cloud
    ctx.fillStyle = '#d8eaf6';
    ctx.fillRect(px + 1, py + 5, 14, 7);
    ctx.fillRect(px + 3, py + 3, 10, 3);
    ctx.fillStyle = '#eef6fb';
    ctx.fillRect(px + 3, py + 4, 8, 2);
    ctx.fillRect(px + 2, py + 6, 10, 2);
  }
}

function shadeColor(hex: string, amt: number) {
  const m = hex.match(/^#?([0-9a-f]{6})$/i);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const r = Math.max(0, Math.min(255, ((n >> 16) & 0xff) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amt));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amt));
  return `rgb(${r},${g},${b})`;
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: number,
  step: number,
  jacket = '#2f6f8f',
  dead = false
) {
  const px = Math.round(x);
  const py = Math.round(y);
  const bob = step % 2 === 0 ? 0 : 1;

  if (dead) {
    ctx.save();
    ctx.globalAlpha = 0.85;
    // blood pool
    ctx.fillStyle = '#7a1714';
    ctx.fillRect(px - 1, py + 13, 18, 3);
    ctx.fillRect(px + 1, py + 12, 11, 2);
    ctx.fillStyle = '#a3221d';
    ctx.fillRect(px + 2, py + 13, 8, 2);
    ctx.fillRect(px + 11, py + 14, 4, 1);
    ctx.fillStyle = '#b22a24';
    ctx.fillRect(px + 5, py + 13, 4, 1);

    // fallen body
    ctx.fillStyle = jacket;
    ctx.fillRect(px + 2, py + 10, 10, 4);
    ctx.fillStyle = shadeColor(jacket, -28);
    ctx.fillRect(px + 7, py + 10, 2, 4);
    // head
    ctx.fillStyle = '#e0b888';
    ctx.fillRect(px + 10, py + 9, 4, 4);
    // hair
    ctx.fillStyle = '#1e2a38';
    ctx.fillRect(px + 10, py + 8, 5, 2);
    // closed eye
    ctx.fillStyle = '#3a2a20';
    ctx.fillRect(px + 12, py + 10, 2, 1);
    // legs
    ctx.fillStyle = '#2e3a4a';
    ctx.fillRect(px + 1, py + 12, 4, 2);
    ctx.fillRect(px + 2, py + 14, 3, 1);
    // blood splatter
    ctx.fillStyle = '#c03028';
    ctx.fillRect(px + 8, py + 11, 1, 1);
    ctx.fillRect(px + 14, py + 13, 1, 1);
    ctx.restore();
    return;
  }

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(px + 3, py + 14, 10, 2);
  // legs
  ctx.fillStyle = '#2e3a4a';
  if (step % 2 === 0) {
    ctx.fillRect(px + 4, py + 11 + bob, 3, 4);
    ctx.fillRect(px + 9, py + 11 + bob, 3, 4);
  } else {
    ctx.fillRect(px + 3, py + 11 + bob, 3, 4);
    ctx.fillRect(px + 10, py + 11 + bob, 3, 4);
  }
  // boots
  ctx.fillStyle = '#5a3e2a';
  ctx.fillRect(px + 4, py + 14, 3, 1);
  ctx.fillRect(px + 9, py + 14, 3, 1);
  // jacket
  ctx.fillStyle = jacket;
  ctx.fillRect(px + 4, py + 7 + bob, 8, 5);
  ctx.fillStyle = shadeColor(jacket, -28);
  ctx.fillRect(px + 7, py + 7 + bob, 2, 5);
  // collar
  ctx.fillStyle = '#d8d8d0';
  ctx.fillRect(px + 6, py + 7 + bob, 2, 1);
  // head
  ctx.fillStyle = '#e8c090';
  ctx.fillRect(px + 4, py + 3 + bob, 8, 5);
  // hair/bandana
  ctx.fillStyle = '#1e2a38';
  ctx.fillRect(px + 3, py + 1 + bob, 10, 3);
  ctx.fillRect(px + 3, py + 3 + bob, 2, 2);
  ctx.fillRect(px + 11, py + 3 + bob, 2, 2);
  // bandana tail
  ctx.fillStyle = '#c84840';
  ctx.fillRect(px + 2, py + 2 + bob, 2, 1);
  ctx.fillRect(px + 1, py + 3 + bob, 2, 1);
  // eyes
  ctx.fillStyle = '#202020';
  if (dir === 2) {
    // up
  } else if (dir === 1) {
    ctx.fillRect(px + 9, py + 5 + bob, 1, 2);
    ctx.fillStyle = '#e8c090';
    ctx.fillRect(px + 10, py + 6 + bob, 1, 1);
  } else if (dir === 3) {
    ctx.fillRect(px + 6, py + 5 + bob, 1, 2);
  } else {
    ctx.fillRect(px + 5, py + 5 + bob, 1, 2);
    ctx.fillRect(px + 9, py + 5 + bob, 1, 2);
  }
}

function drawNPC(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const px = x * TILE;
  const py = y * TILE;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(px + 3, py + 14, 10, 2);
  // legs
  ctx.fillStyle = '#4a4a42';
  ctx.fillRect(px + 4, py + 11, 3, 4);
  ctx.fillRect(px + 9, py + 11, 3, 4);
  ctx.fillStyle = '#3a3a34';
  ctx.fillRect(px + 4, py + 14, 3, 1);
  ctx.fillRect(px + 9, py + 14, 3, 1);
  // coat
  ctx.fillStyle = '#6a5a3a';
  ctx.fillRect(px + 4, py + 7, 8, 5);
  ctx.fillStyle = '#5a4c30';
  ctx.fillRect(px + 7, py + 7, 2, 5);
  // belt
  ctx.fillStyle = '#3a3028';
  ctx.fillRect(px + 4, py + 10, 8, 1);
  // head
  ctx.fillStyle = '#d8b890';
  ctx.fillRect(px + 4, py + 3, 8, 5);
  // hat
  ctx.fillStyle = '#5a4a38';
  ctx.fillRect(px + 3, py + 1, 10, 3);
  ctx.fillRect(px + 2, py + 3, 12, 1);
  ctx.fillStyle = '#7a6850';
  ctx.fillRect(px + 4, py + 1, 8, 1);
  // eyes
  ctx.fillStyle = '#202020';
  ctx.fillRect(px + 5, py + 5, 1, 1);
  ctx.fillRect(px + 9, py + 5, 1, 1);
  // stubble
  ctx.fillStyle = '#b09070';
  ctx.fillRect(px + 5, py + 7, 5, 1);
}

function drawTowerStructure(ctx: CanvasRenderingContext2D) {
  const topY = 4 * TILE + 14;
  const botY = 30 * TILE;
  // front legs (wider at bottom)
  const leftTop = 2 * TILE + 4;
  const leftBot = 0 * TILE + 8;
  const rightTop = 4 * TILE + 8;
  const rightBot = 6 * TILE + 6;
  // back legs (offset for depth)
  const bLeftTop = 2 * TILE + 10;
  const bLeftBot = 1 * TILE + 8;
  const bRightTop = 4 * TILE + 2;
  const bRightBot = 5 * TILE + 6;

  for (let y = topY; y <= botY; y++) {
    const t = (y - topY) / (botY - topY);
    const lx = Math.round(leftTop + (leftBot - leftTop) * t);
    const rx = Math.round(rightTop + (rightBot - rightTop) * t);
    const blx = Math.round(bLeftTop + (bLeftBot - bLeftTop) * t);
    const brx = Math.round(bRightTop + (bRightBot - bRightTop) * t);

    // back legs (darker, behind)
    ctx.fillStyle = '#4a3524';
    ctx.fillRect(blx, y, 3, 1);
    ctx.fillStyle = '#6a5038';
    ctx.fillRect(blx + 1, y, 1, 1);

    ctx.fillStyle = '#4a3524';
    ctx.fillRect(brx, y, 3, 1);
    ctx.fillStyle = '#6a5038';
    ctx.fillRect(brx + 1, y, 1, 1);

    // cross braces (back)
    if (y % 64 === 16) {
      ctx.fillStyle = 'rgba(74,53,36,0.65)';
      ctx.fillRect(blx + 3, y, Math.max(0, brx - (blx + 3)), 1);
    }

    // front legs (thicker)
    ctx.fillStyle = '#6a4a30';
    ctx.fillRect(lx, y, 4, 1);
    ctx.fillStyle = '#9a744e';
    ctx.fillRect(lx + 1, y, 1, 1);
    ctx.fillStyle = '#583d28';
    ctx.fillRect(lx + 3, y, 1, 1);

    ctx.fillStyle = '#6a4a30';
    ctx.fillRect(rx, y, 4, 1);
    ctx.fillStyle = '#9a744e';
    ctx.fillRect(rx + 1, y, 1, 1);
    ctx.fillStyle = '#583d28';
    ctx.fillRect(rx + 3, y, 1, 1);

    // horizontal braces
    if (y % 56 === 0) {
      ctx.fillStyle = '#7a5838';
      ctx.fillRect(lx + 4, y, rx - (lx + 4), 2);
      ctx.fillStyle = '#a07a52';
      ctx.fillRect(lx + 4, y, rx - (lx + 4), 1);
    }

    // diagonal cross brace
    if (y % 56 > 8 && y % 56 < 44) {
      const braceT = ((y % 56) - 8) / 36;
      const bx1 = Math.round(lx + 4 + (rx - (lx + 4)) * braceT);
      const bx2 = Math.round(rx - (rx - (lx + 4)) * braceT);
      if (y % 4 === 0) {
        ctx.fillStyle = 'rgba(120,86,56,0.45)';
        ctx.fillRect(bx1, y, 1, 1);
        ctx.fillRect(bx2, y, 1, 1);
      }
    }
  }

  // small supports under top floor
  for (const sx of [leftTop + 1, rightTop + 1, bLeftTop + 1, bRightTop + 1]) {
    ctx.fillStyle = '#5a3f28';
    ctx.fillRect(sx, 4 * TILE + 16, 2, 5);
    ctx.fillStyle = '#8a6542';
    ctx.fillRect(sx, 4 * TILE + 16, 1, 5);
  }
}

const LANTERN_ROWS = [8, 13, 17, 21, 25, 29];

function drawLanterns(ctx: CanvasRenderingContext2D) {
  // lanterns along the mountain ladder
  for (const row of LANTERN_ROWS) {
    const px = 2 * TILE;
    const py = row * TILE;
    // warm glow
    const g = ctx.createRadialGradient(px + 8, py + 6, 2, px + 8, py + 6, 30);
    g.addColorStop(0, 'rgba(255, 190, 100, 0.45)');
    g.addColorStop(0.35, 'rgba(255, 150, 70, 0.18)');
    g.addColorStop(1, 'rgba(255, 120, 50, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(px - 20, py - 22, 60, 60);

    // bracket
    ctx.fillStyle = '#6a5842';
    ctx.fillRect(px + 10, py + 7, 4, 2);
    // lamp
    ctx.fillStyle = '#3a2e24';
    ctx.fillRect(px + 11, py + 3, 6, 6);
    ctx.fillStyle = '#ffcc78';
    ctx.fillRect(px + 12, py + 4, 4, 4);
    ctx.fillStyle = '#ffe8a8';
    ctx.fillRect(px + 13, py + 4, 2, 2);
    // cap
    ctx.fillStyle = '#6a5842';
    ctx.fillRect(px + 10, py + 2, 8, 2);
  }

  // ground lights near ladder base
  for (const [col, row] of [
    [5, 32],
    [1, 35],
  ]) {
    const px = col * TILE;
    const py = row * TILE;
    const g = ctx.createRadialGradient(px + 8, py + 6, 2, px + 8, py + 6, 26);
    g.addColorStop(0, 'rgba(255, 190, 100, 0.40)');
    g.addColorStop(0.35, 'rgba(255, 150, 70, 0.15)');
    g.addColorStop(1, 'rgba(255, 120, 50, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(px - 18, py - 20, 52, 52);

    // post
    ctx.fillStyle = '#5a4a3a';
    ctx.fillRect(px + 7, py + 5, 2, 10);
    // lamp
    ctx.fillStyle = '#3a2e24';
    ctx.fillRect(px + 5, py + 2, 6, 5);
    ctx.fillStyle = '#ffcc78';
    ctx.fillRect(px + 6, py + 3, 4, 3);
    ctx.fillStyle = '#ffe8a8';
    ctx.fillRect(px + 7, py + 3, 2, 2);
    ctx.fillStyle = '#6a5842';
    ctx.fillRect(px + 4, py + 1, 8, 2);
  }
}

function drawSpeechBubble(ctx: CanvasRenderingContext2D, npc: Pos, text: string) {
  const px = npc.x * TILE;
  const py = npc.y * TILE;
  ctx.font = 'bold 6px monospace';
  const textW = Math.ceil(ctx.measureText(text).width);
  const bw = textW + 8;
  const bh = 12;
  const bx = Math.max(2, Math.min(px + 8 - bw / 2, VW - bw - 2));
  const by = py - 16;

  // bubble
  ctx.fillStyle = '#f8f8f0';
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = '#2a2a2a';
  ctx.lineWidth = 1;
  ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
  // tail
  const tx = Math.max(bx + 4, Math.min(px + 8, bx + bw - 6));
  ctx.fillStyle = '#f8f8f0';
  ctx.beginPath();
  ctx.moveTo(tx - 3, by + bh);
  ctx.lineTo(tx, by + bh + 4);
  ctx.lineTo(tx + 3, by + bh);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2a2a2a';
  ctx.beginPath();
  ctx.moveTo(tx - 3, by + bh);
  ctx.lineTo(tx, by + bh + 4);
  ctx.lineTo(tx + 3, by + bh);
  ctx.stroke();
  // cover tail top line
  ctx.fillStyle = '#f8f8f0';
  ctx.fillRect(tx - 2.5, by + bh - 1, 5, 2);

  // text
  ctx.fillStyle = '#1f2937';
  ctx.font = 'bold 6px monospace';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + 4, by + bh / 2 + 0.5);
}

type Goat = {
  x: number;
  y: number;
  dir: 1 | -1;
  minX: number;
  maxX: number;
  speed: number;
  bob: number;
};

type BreathPuff = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  sparkle: boolean;
};

function drawBreath(ctx: CanvasRenderingContext2D, puffs: BreathPuff[]) {
  for (const p of puffs) {
    if (p.age < 0 || p.age >= p.life) continue;
    const t = p.age / p.life;
    const fade = t < 0.18 ? t / 0.18 : 1 - (t - 0.18) / 0.82;
    const alpha = Math.max(0, Math.min(1, fade)) * 0.72;
    const size = t < 0.45 ? 1 : 2;
    const x = Math.round(p.x);
    const y = Math.round(p.y);
    // faint cool halo close to the face
    ctx.fillStyle = `rgba(190, 218, 234, ${(alpha * 0.38).toFixed(3)})`;
    ctx.fillRect(x - 1, y, size + 2, size);
    // soft pixel core
    ctx.fillStyle = `rgba(238, 248, 252, ${alpha.toFixed(3)})`;
    ctx.fillRect(x, y, size, size);
    // brief crisp highlight on the freshest puff
    if (p.sparkle && t < 0.35) {
      ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.9).toFixed(3)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

function drawFog(ctx: CanvasRenderingContext2D, camX: number, camY: number, time: number) {
  ctx.save();
  ctx.translate(-Math.round(camX), -Math.round(camY));
  const t = time * 0.01;

  const puffs = [
    {bx: 10, y: 500, speed: 0.32, alpha: 0.3, seed: 2, scale: 1.2},
    {bx: 140, y: 520, speed: 0.22, alpha: 0.25, seed: 9, scale: 1.0},
    {bx: 70, y: 470, speed: 0.28, alpha: 0.22, seed: 14, scale: 0.9},
    {bx: 30, y: 340, speed: 0.2, alpha: 0.22, seed: 4, scale: 1.1},
    {bx: 160, y: 360, speed: 0.26, alpha: 0.2, seed: 11, scale: 0.9},
    {bx: 90, y: 220, speed: 0.16, alpha: 0.2, seed: 6, scale: 1.0},
    {bx: 0, y: 250, speed: 0.24, alpha: 0.17, seed: 17, scale: 0.85},
    {bx: 120, y: 420, speed: 0.18, alpha: 0.18, seed: 21, scale: 1.0},
  ];

  for (const p of puffs) {
    const wrap = MAP_W + 180;
    for (const offset of [0, wrap / 2]) {
      const baseX = ((((p.bx + t * p.speed + offset) % wrap) + wrap) % wrap) - 90;
      // draw an irregular blob made of pixel rows
      for (let row = 0; row < 10; row++) {
        const ry = p.y + row * 2;
        // irregular width per row (narrow at top/bottom)
        const mid = 4.5;
        const dist = Math.abs(row - mid) / mid;
        const width = Math.floor((1 - dist * 0.65) * 26 * p.scale);
        const rowOffset = (((row * 13 + p.seed * 7) % 9) - 4) * 2;
        const startX = baseX + rowOffset + Math.floor((26 * p.scale - width) / 2);
        for (let col = 0; col < width; col++) {
          const x = startX + col * 2;
          // noisy holes for organic look
          const noise = (col * 17 + row * 31 + p.seed * 11) % 11;
          if (noise === 0 && dist > 0.3) continue;
          if (noise === 1 && dist > 0.6) continue;
          const edge = Math.min(col, width - 1 - col) / Math.max(1, width * 0.35);
          const a = p.alpha * Math.max(0.25, Math.min(1, edge)) * (1 - dist * 0.25);
          ctx.fillStyle = `rgba(225,234,244,${a.toFixed(3)})`;
          ctx.fillRect(x, ry, 2, 2);
          // highlight specks
          if (noise === 3 && row < 6) {
            ctx.fillStyle = `rgba(242,246,250,${(a * 0.7).toFixed(3)})`;
            ctx.fillRect(x, ry, 2, 1);
          }
        }
      }
    }
  }

  ctx.restore();
}

function drawBear(
  ctx: CanvasRenderingContext2D,
  bear: {x: number; y: number; dir: number; active: boolean; moving: boolean},
  eating: boolean,
  time: number
) {
  if (!bear.active) return;
  const px = Math.round(bear.x);
  const py = Math.round(bear.y);
  const moving = bear.moving && !eating;
  const walk = Math.floor(time / (eating ? 100 : 140)) % 2;
  const bounce = eating ? (walk === 0 ? -1 : 0) : moving ? (walk === 0 ? 0 : -1) : 0;
  const lunge = eating ? bear.dir * 2 : 0;
  const legFrame = moving || eating ? walk : 0;

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(px + 1, py + 14, 18, 2);

  // back fur / hump
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(px + 2 + lunge, py + 4 + bounce, 14, 10);
  ctx.fillStyle = '#5a3a24';
  ctx.fillRect(px + 3 + lunge, py + 5 + bounce, 11, 7);

  // legs
  ctx.fillStyle = '#3a2416';
  const legA = legFrame === 0 ? 0 : 1;
  const legB = legFrame === 0 ? 1 : 0;
  ctx.fillRect(px + 3 + lunge, py + 13 + bounce + legA, 3, 3 - legA);
  ctx.fillRect(px + 12 + lunge, py + 13 + bounce + legB, 3, 3 - legB);
  ctx.fillRect(px + 5 + lunge, py + 13 + bounce + legB, 2, 2);
  ctx.fillRect(px + 10 + lunge, py + 13 + bounce + legA, 2, 2);
  // claws
  ctx.fillStyle = '#c8b8a0';
  ctx.fillRect(px + 3 + lunge, py + 15 + bounce, 1, 1);
  ctx.fillRect(px + 5 + lunge, py + 15 + bounce, 1, 1);
  ctx.fillRect(px + 12 + lunge, py + 15 + bounce, 1, 1);
  ctx.fillRect(px + 14 + lunge, py + 15 + bounce, 1, 1);

  // head
  const hx = bear.dir === 1 ? px + 14 + lunge : px - 2 + lunge;
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(hx, py + 3 + bounce, 7, 7);
  ctx.fillStyle = '#5c3d27';
  ctx.fillRect(hx + 1, py + 4 + bounce, 5, 5);

  // ears
  ctx.fillStyle = '#3a2416';
  ctx.fillRect(hx + 1, py + 1 + bounce, 2, 2);
  ctx.fillRect(hx + 5, py + 1 + bounce, 2, 2);

  // snout
  ctx.fillStyle = '#8a6848';
  ctx.fillRect(bear.dir === 1 ? hx + 4 : hx - 1, py + 6 + bounce, 4, 4);

  // angry brow
  ctx.fillStyle = '#2a1a12';
  if (bear.dir === 1) {
    ctx.fillRect(hx + 3, py + 4 + bounce, 2, 1);
    ctx.fillRect(hx + 5, py + 5 + bounce, 1, 1);
  } else {
    ctx.fillRect(hx + 3, py + 4 + bounce, 2, 1);
    ctx.fillRect(hx + 2, py + 5 + bounce, 1, 1);
  }

  // eye (red)
  ctx.fillStyle = '#d84838';
  ctx.fillRect(bear.dir === 1 ? hx + 4 : hx + 2, py + 5 + bounce, 1, 1);

  // nose
  ctx.fillStyle = '#1a1410';
  ctx.fillRect(bear.dir === 1 ? hx + 7 : hx - 1, py + 7 + bounce, 1, 1);

  // mouth / teeth
  ctx.fillStyle = '#2a1a12';
  ctx.fillRect(bear.dir === 1 ? hx + 5 : hx, py + 9 + bounce, 3, 1);
  if (eating || Math.floor(time / 300) % 4 === 0) {
    ctx.fillStyle = '#e8e0d0';
    ctx.fillRect(bear.dir === 1 ? hx + 5 : hx + 2, py + 9 + bounce, 1, 1);
    ctx.fillRect(bear.dir === 1 ? hx + 7 : hx, py + 9 + bounce, 1, 1);
    ctx.fillStyle = '#a04030';
    ctx.fillRect(bear.dir === 1 ? hx + 6 : hx + 1, py + 10 + bounce, 1, 1);
  }

  // front paw swipe when eating
  if (eating) {
    ctx.fillStyle = '#4a2f1d';
    const pawY = py + 9 + bounce + (Math.floor(time / 120) % 2 === 0 ? -2 : 2);
    const pawX = bear.dir === 1 ? hx + 2 : hx + 2;
    ctx.fillRect(pawX, pawY, 3, 2);
    ctx.fillStyle = '#c8b8a0';
    ctx.fillRect(pawX, pawY + 1, 1, 1);
    ctx.fillRect(pawX + 2, pawY + 1, 1, 1);
  }
}

function drawBloodSplash(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  const t = time / 260; // slower
  const drops = [
    {dx: -5 + Math.sin(t * 0.8) * 2, dy: -4 + ((t * 3.2) % 12), s: 3},
    {dx: 7 + Math.cos(t * 0.9) * 2, dy: -6 + ((t * 2.8 + 2) % 12), s: 3},
    {dx: 1 + Math.sin(t * 1.1) * 2, dy: -2 + ((t * 2.4 + 4) % 10), s: 2},
  ];
  for (const d of drops) {
    const a = 0.85;
    ctx.fillStyle = `rgba(120, 18, 16, ${a.toFixed(2)})`;
    ctx.fillRect(Math.round(x + d.dx), Math.round(y + d.dy), d.s, d.s);
    // highlight edge
    ctx.fillStyle = 'rgba(160, 28, 24, 0.8)';
    ctx.fillRect(Math.round(x + d.dx), Math.round(y + d.dy), 1, 1);
  }
}

function drawBloodStains(
  ctx: CanvasRenderingContext2D,
  stains: {x: number; y: number; r: number; a: number}[]
) {
  for (const s of stains) {
    ctx.fillStyle = `rgba(90, 12, 10, ${s.a.toFixed(2)})`;
    ctx.fillRect(Math.round(s.x), Math.round(s.y), Math.max(2, Math.round(s.r)), 2);
    if (s.r > 2) {
      ctx.fillStyle = `rgba(130, 20, 16, ${(s.a * 0.85).toFixed(2)})`;
      ctx.fillRect(Math.round(s.x + 1), Math.round(s.y), Math.max(1, Math.round(s.r - 1)), 1);
    }
  }
}

function drawShootingStar(
  ctx: CanvasRenderingContext2D,
  star: {x: number; y: number; vx: number; vy: number; life: number; active: boolean}
) {
  if (!star.active) return;
  const x = Math.round(star.x);
  const y = Math.round(star.y);
  const tailDir = star.vx >= 0 ? -1 : 1;
  const t = Math.max(0, Math.min(1, star.life));

  // long trailing streak
  for (let i = 0; i < 18; i++) {
    const px = x + tailDir * (2 + i * 2);
    const py = y - Math.round(i * 0.25);
    const a = (1 - i / 18) * 0.55 * t;
    if (a <= 0) continue;
    ctx.fillStyle = `rgba(255, 244, 214, ${a.toFixed(3)})`;
    ctx.fillRect(px, py, 2, 1);
  }

  // warm core trail
  for (let i = 0; i < 10; i++) {
    const px = x + tailDir * (1 + i * 2);
    const py = y - Math.round(i * 0.18);
    const a = (1 - i / 10) * 0.8 * t;
    ctx.fillStyle =
      i < 3 ? `rgba(255, 255, 245, ${a.toFixed(3)})` : `rgba(255, 226, 150, ${a.toFixed(3)})`;
    ctx.fillRect(px, py, 2, 1);
  }

  // sparkle specks
  const sparkles = [
    [tailDir * 7, -2, 0.9],
    [tailDir * 13, -3, 0.6],
    [tailDir * 17, -4, 0.35],
    [tailDir * 5, 1, 0.5],
    [tailDir * 11, 0, 0.35],
  ];
  for (const [sx, sy, sa] of sparkles) {
    ctx.fillStyle = `rgba(255, 252, 235, ${(sa * t).toFixed(3)})`;
    ctx.fillRect(x + sx, y + sy, 1, 1);
  }

  // head glow
  ctx.fillStyle = `rgba(255, 244, 200, ${(0.35 * t).toFixed(3)})`;
  ctx.fillRect(x - 1, y - 1, 4, 4);
  // head
  ctx.fillStyle = '#fffbe8';
  ctx.fillRect(x, y, 2, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, y, 1, 1);
}

function drawHawk(
  ctx: CanvasRenderingContext2D,
  hawk: {x: number; y: number; dir: 1 | -1; active: boolean; flap: number}
) {
  if (!hawk.active) return;
  const px = Math.round(hawk.x);
  const py = Math.round(hawk.y);
  const wingUp = Math.floor(hawk.flap / 180) % 2 === 0;

  ctx.save();
  ctx.translate(px + 8, py + 4);
  ctx.scale(hawk.dir, 1);

  // body
  ctx.fillStyle = '#5a4638';
  ctx.fillRect(-7, -1, 12, 3);
  ctx.fillStyle = '#7a6252';
  ctx.fillRect(-5, -1, 7, 2);

  // head
  ctx.fillStyle = '#d8d0c0';
  ctx.fillRect(4, -2, 3, 3);
  // beak
  ctx.fillStyle = '#d8a040';
  ctx.fillRect(7, -1, 2, 1);
  // eye
  ctx.fillStyle = '#1a1a18';
  ctx.fillRect(5, -1, 1, 1);

  // tail
  ctx.fillStyle = '#4a3a30';
  ctx.fillRect(-9, -1, 3, 2);
  ctx.fillRect(-10, wingUp ? -2 : 0, 2, 1);

  // wings
  ctx.fillStyle = '#6a5648';
  if (wingUp) {
    ctx.fillRect(-3, -5, 6, 2);
    ctx.fillRect(-1, -7, 3, 2);
    ctx.fillRect(-4, -4, 1, 1);
  } else {
    ctx.fillRect(-3, 2, 6, 2);
    ctx.fillRect(-1, 4, 3, 2);
    ctx.fillRect(-4, 2, 1, 1);
  }

  ctx.restore();
}

function drawGoat(ctx: CanvasRenderingContext2D, goat: Goat) {
  const px = Math.round(goat.x);
  const py = Math.round(goat.y);
  const bob = Math.sin(goat.bob) > 0 ? 0 : 1;
  const facing = goat.dir;
  // body
  ctx.fillStyle = '#d8d2c8';
  ctx.fillRect(px + 2, py + 7 + bob, 11, 5);
  // belly
  ctx.fillStyle = '#c8beb0';
  ctx.fillRect(px + 3, py + 10 + bob, 8, 2);
  // legs
  ctx.fillStyle = '#8a8278';
  ctx.fillRect(px + 3, py + 12 + bob, 1, 3);
  ctx.fillRect(px + 6, py + 12 + (bob ? 0 : 1), 1, 3);
  ctx.fillRect(px + 9, py + 12 + (bob ? 1 : 0), 1, 3);
  ctx.fillRect(px + 12, py + 12 + bob, 1, 3);
  // head
  const hx = facing === 1 ? px + 11 : px + 0;
  ctx.fillStyle = '#d8d2c8';
  ctx.fillRect(hx, py + 5 + bob, 4, 4);
  // ear/horn
  ctx.fillStyle = '#b8a890';
  ctx.fillRect(facing === 1 ? hx + 1 : hx + 2, py + 3 + bob, 1, 2);
  // eye
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(facing === 1 ? hx + 3 : hx + 0, py + 6 + bob, 1, 1);
  // beard
  ctx.fillStyle = '#bfb7aa';
  ctx.fillRect(facing === 1 ? hx + 3 : hx + 0, py + 8 + bob, 1, 2);
  // tail
  ctx.fillStyle = '#cfc8bc';
  ctx.fillRect(facing === 1 ? px + 1 : px + 13, py + 6 + bob, 1, 2);
}

function drawMountains(ctx: CanvasRenderingContext2D, camY: number) {
  // parallax background in screen space
  const w = VW;
  const h = VH;
  // evening sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#1a2340');
  sky.addColorStop(0.35, '#5a4a78');
  sky.addColorStop(0.6, '#c07a5a');
  sky.addColorStop(0.82, '#e8a86a');
  sky.addColorStop(1, '#6a5a6a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // sun glow near horizon
  const sun = ctx.createRadialGradient(w * 0.72, h * 0.62, 2, w * 0.72, h * 0.62, 46);
  sun.addColorStop(0, 'rgba(255,210,120,0.55)');
  sun.addColorStop(0.4, 'rgba(255,140,90,0.18)');
  sun.addColorStop(1, 'rgba(255,120,80,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  const pFar = camY * 0.12;
  const pMid = camY * 0.32;
  const pCloud = camY * 0.25;

  // distant clouds
  ctx.fillStyle = 'rgba(120,100,130,0.35)';
  const cloudY = 30 - pCloud * 0.2;
  ctx.fillRect(30, cloudY + 25, 30, 4);
  ctx.fillRect(36, cloudY + 22, 14, 3);
  ctx.fillRect(115, cloudY + 48, 28, 4);
  ctx.fillRect(121, cloudY + 45, 12, 3);

  // far mountain: Mt Rainier inspired
  ctx.save();
  ctx.translate(18, 52 - pFar);
  // main massif
  ctx.fillStyle = '#5a6282';
  ctx.beginPath();
  ctx.moveTo(-30, 170);
  ctx.lineTo(20, 110);
  ctx.lineTo(58, 72);
  ctx.lineTo(88, 34);
  ctx.lineTo(104, 24); // summit
  ctx.lineTo(126, 40);
  ctx.lineTo(160, 76);
  ctx.lineTo(200, 110);
  ctx.lineTo(250, 170);
  ctx.closePath();
  ctx.fill();

  // shadowed right face
  ctx.fillStyle = '#464e6f';
  ctx.beginPath();
  ctx.moveTo(104, 24);
  ctx.lineTo(126, 40);
  ctx.lineTo(160, 76);
  ctx.lineTo(200, 110);
  ctx.lineTo(250, 170);
  ctx.lineTo(140, 170);
  ctx.lineTo(118, 96);
  ctx.closePath();
  ctx.fill();

  // snowy upper mountain
  ctx.fillStyle = '#cfd8e6';
  ctx.beginPath();
  ctx.moveTo(58, 72);
  ctx.lineTo(88, 34);
  ctx.lineTo(104, 24);
  ctx.lineTo(126, 40);
  ctx.lineTo(160, 76);
  ctx.lineTo(142, 92);
  ctx.lineTo(122, 78);
  ctx.lineTo(104, 92);
  ctx.lineTo(84, 80);
  ctx.lineTo(66, 94);
  ctx.closePath();
  ctx.fill();

  // snow shadow
  ctx.fillStyle = '#aeb9cc';
  ctx.beginPath();
  ctx.moveTo(104, 24);
  ctx.lineTo(126, 40);
  ctx.lineTo(160, 76);
  ctx.lineTo(142, 92);
  ctx.lineTo(122, 78);
  ctx.lineTo(112, 90);
  ctx.closePath();
  ctx.fill();

  // glacier fingers
  ctx.fillStyle = '#b8c9da';
  const glaciers = [
    [92, 86, 8, 34],
    [112, 84, 10, 38],
    [132, 92, 8, 28],
  ];
  for (const [gx, gy, gw, gh] of glaciers) {
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + gw * 0.5, gy + gh);
    ctx.lineTo(gx - gw * 0.2, gy + gh * 0.85);
    ctx.closePath();
    ctx.fill();
  }

  // rocky ribs poking through snow
  ctx.fillStyle = '#6a7088';
  ctx.fillRect(78, 92, 3, 14);
  ctx.fillRect(103, 96, 3, 16);
  ctx.fillRect(148, 98, 3, 12);

  ctx.restore();

  // mid foothills
  ctx.save();
  ctx.translate(10, 78 - pMid);
  ctx.fillStyle = '#3f4f52';
  ctx.beginPath();
  ctx.moveTo(-40, 170);
  ctx.lineTo(0, 120);
  ctx.lineTo(35, 136);
  ctx.lineTo(75, 108);
  ctx.lineTo(120, 132);
  ctx.lineTo(165, 112);
  ctx.lineTo(210, 130);
  ctx.lineTo(260, 170);
  ctx.closePath();
  ctx.fill();
  // darker pockets
  ctx.fillStyle = '#344446';
  ctx.beginPath();
  ctx.moveTo(75, 108);
  ctx.lineTo(120, 132);
  ctx.lineTo(96, 142);
  ctx.lineTo(60, 130);
  ctx.closePath();
  ctx.fill();

  // near ridge (forested)
  ctx.fillStyle = '#2f3e3a';
  ctx.beginPath();
  ctx.moveTo(-40, 180);
  ctx.lineTo(25, 132);
  ctx.lineTo(70, 152);
  ctx.lineTo(120, 126);
  ctx.lineTo(175, 150);
  ctx.lineTo(260, 180);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#273530';
  ctx.beginPath();
  ctx.moveTo(120, 126);
  ctx.lineTo(175, 150);
  ctx.lineTo(145, 160);
  ctx.lineTo(100, 145);
  ctx.closePath();
  ctx.fill();

  // subtle evergreen silhouette line
  ctx.fillStyle = '#23312b';
  for (let i = 0; i < 18; i++) {
    const tx = -20 + i * 15;
    const base =
      tx < 25
        ? 152 - (tx + 20) * 0.35
        : tx < 120
          ? 132 + Math.abs(tx - 72) * 0.24
          : 138 + (tx - 120) * 0.18;
    const th = 5 + (i % 3) * 2;
    ctx.beginPath();
    ctx.moveTo(tx + 3, base - th - 4);
    ctx.lineTo(tx - 1, base - th + 3);
    ctx.lineTo(tx + 7, base - th + 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(tx + 2, base - th + 2, 2, th - 2);
  }
  ctx.restore();
}

export default function LookoutGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [muted, setMuted] = useState(true);
  const mutedRef = useRef(true);
  const volumeRef = useRef(0.0625);
  const posRef = useRef<Pos>({...SPAWN});
  const visualRef = useRef<{x: number; y: number}>({x: SPAWN.x * TILE, y: SPAWN.y * TILE});
  const targetRef = useRef<{x: number; y: number} | null>(null);
  const dirRef = useRef(0); // 0 down,1 right,2 up,3 left
  const stepRef = useRef(0);
  const wonRef = useRef(false);
  const wonTimeRef = useRef<number | null>(null);
  const phaseRef = useRef<'play' | 'falling' | 'dead'>('play');
  const heldKeysRef = useRef<Set<string>>(new Set());
  const heldDirRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const audioLoadingRef = useRef<Promise<void> | null>(null);
  const goatsRef = useRef<Goat[]>([
    {x: 2 * TILE, y: 34 * TILE, dir: 1, minX: 1 * TILE, maxX: 6 * TILE, speed: 0.008, bob: 0},
    {x: 10 * TILE, y: 32 * TILE, dir: -1, minX: 8 * TILE, maxX: 12 * TILE, speed: 0.006, bob: 1},
  ]);
  type Bear = {x: number; y: number; dir: 1 | -1; active: boolean; moving: boolean};
  const bearRef = useRef<Bear>({x: -32, y: 35 * TILE, dir: 1, active: false, moving: false});
  const bearEatRef = useRef(0); // seconds of contact, 0..2
  const bloodStainsRef = useRef<{x: number; y: number; r: number; a: number}[]>([]);
  type Hawk = {x: number; y: number; dir: 1 | -1; speed: number; active: boolean; flap: number};
  const hawkRef = useRef<Hawk>({x: -40, y: 0, dir: 1, speed: 0.09, active: false, flap: 0});
  const hawkTriggeredRef = useRef(false);
  type Star = {x: number; y: number; vx: number; vy: number; life: number; active: boolean};
  const starRef = useRef<Star>({x: 0, y: 0, vx: 0, vy: 0, life: 0, active: false});
  const starTriggeredRef = useRef(false);
  const breathRef = useRef<BreathPuff[]>([]);
  const breathTimerRef = useRef(0);
  const npcBreathTimerRef = useRef(600);
  const remoteBreathTimersRef = useRef<Map<string, number>>(new Map());
  const myIdRef = useRef<string | null>(null);
  const myColorRef = useRef<string>(DEFAULT_PLAYER_COLOR);
  const remotePlayersRef = useRef<Map<string, RemotePlayer>>(new Map());
  const wsRef = useRef<WebSocket | null>(null);
  const lastSendRef = useRef(0);

  const resetGame = () => {
    posRef.current = {...SPAWN};
    visualRef.current = {x: SPAWN.x * TILE, y: SPAWN.y * TILE};
    targetRef.current = null;
    dirRef.current = 0;
    stepRef.current = 0;
    wonRef.current = false;
    wonTimeRef.current = null;
    phaseRef.current = 'play';
    heldKeysRef.current.clear();
    heldDirRef.current = null;
    bearEatRef.current = 0;
    hawkRef.current.active = false;
    hawkTriggeredRef.current = false;
    starRef.current.active = false;
    starTriggeredRef.current = false;
    breathRef.current = [];
    breathTimerRef.current = 0;
    npcBreathTimerRef.current = 600;
    remoteBreathTimersRef.current.clear();
    bloodStainsRef.current = [];
  };

  const ensureAudioContext = () => {
    if (audioCtxRef.current || typeof window === 'undefined') return audioCtxRef.current;
    const Ctx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!Ctx) return null;
    try {
      const ctx = new Ctx();
      const gain = ctx.createGain();
      gain.gain.value = mutedRef.current ? 0 : volumeRef.current;
      gain.connect(ctx.destination);
      audioCtxRef.current = ctx;
      gainRef.current = gain;
    } catch {
      return null;
    }
    return audioCtxRef.current;
  };

  const ensureAudioLoaded = async () => {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    if (audioBufferRef.current) return;
    if (!audioLoadingRef.current) {
      audioLoadingRef.current = fetch('/lookout-audio.m4a')
        .then((r) => r.arrayBuffer())
        .then(
          (buf) =>
            new Promise<AudioBuffer>((resolve, reject) => {
              // Safari/iOS uses callback-style decodeAudioData in some cases
              const p = ctx.decodeAudioData(buf.slice(0), resolve, reject);
              if (p && typeof (p as Promise<AudioBuffer>).then === 'function') {
                (p as Promise<AudioBuffer>).then(resolve).catch(reject);
              }
            })
        )
        .then((decoded) => {
          audioBufferRef.current = decoded;
        })
        .catch(() => {
          // ignore; can retry on next gesture
        })
        .finally(() => {
          audioLoadingRef.current = null;
        });
    }
    await audioLoadingRef.current;
  };

  const startAudio = () => {
    if (mutedRef.current) return;
    const ctx = ensureAudioContext();
    if (!ctx || !gainRef.current) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    if (gainRef.current) gainRef.current.gain.value = mutedRef.current ? 0 : volumeRef.current;
    if (mutedRef.current) return;

    const playBuffer = () => {
      if (!audioBufferRef.current || !audioCtxRef.current || !gainRef.current) return;
      if (audioSourceRef.current) return; // already playing/started
      try {
        const source = audioCtxRef.current.createBufferSource();
        source.buffer = audioBufferRef.current;
        source.loop = true;
        source.connect(gainRef.current);
        source.start(0);
        audioSourceRef.current = source;
      } catch {
        // ignore
      }
    };

    if (audioBufferRef.current) {
      playBuffer();
      return;
    }
    void ensureAudioLoaded().then(() => {
      // don't start if user muted while loading
      if (!mutedRef.current) playBuffer();
    });
  };

  const getHeldDirection = () => {
    if (heldDirRef.current !== null) return heldDirRef.current;
    const keys = heldKeysRef.current;
    if (keys.has('arrowup') || keys.has('w')) return 2;
    if (keys.has('arrowdown') || keys.has('s')) return 0;
    if (keys.has('arrowleft') || keys.has('a')) return 3;
    if (keys.has('arrowright') || keys.has('d')) return 1;
    return null;
  };

  const tryStartMove = (dir: number) => {
    if (targetRef.current) return;
    if (phaseRef.current !== 'play') return;
    dirRef.current = dir;
    const dx = dir === 1 ? 1 : dir === 3 ? -1 : 0;
    const dy = dir === 0 ? 1 : dir === 2 ? -1 : 0;
    const next = {x: posRef.current.x + dx, y: posRef.current.y + dy};

    const npcBlocking = next.x === NPC.x && next.y === NPC.y && !wonRef.current;
    const tile =
      next.x < 0 || next.y < 0 || next.x >= COLS || next.y >= ROWS ? 2 : MAP[next.y][next.x];
    const steppingOffLedge =
      wonRef.current &&
      posRef.current.y <= 5 &&
      posRef.current.x >= 5 &&
      next.x >= 6 &&
      (tile === 9 || tile === 10);

    if (steppingOffLedge) {
      stepRef.current += 1;
      posRef.current = next;
      targetRef.current = {x: next.x * TILE, y: next.y * TILE};
      phaseRef.current = 'falling';
      return;
    }

    if (!isSolid(next.x, next.y) && !npcBlocking) {
      stepRef.current += 1;
      posRef.current = next;
      targetRef.current = {x: next.x * TILE, y: next.y * TILE};

      if (!wonRef.current && next.x >= 2 && next.x <= 6 && next.y <= 5) {
        wonRef.current = true;
        wonTimeRef.current = performance.now();
      }
    } else {
      // just face direction; bump into NPC can trigger win
      if (
        !wonRef.current &&
        dx === 0 &&
        dy === -1 &&
        posRef.current.y === 4 &&
        posRef.current.x === NPC.x
      ) {
        wonRef.current = true;
        wonTimeRef.current = performance.now();
      }
    }
  };

  useEffect(() => {
    // Don't start audio automatically: respect music the user is already playing.
    const handleVisibility = () => {
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      if (document.hidden) {
        void ctx.suspend().catch(() => {});
      } else if (!mutedRef.current) {
        void ctx.resume().catch(() => {});
        startAudio();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      const src = audioSourceRef.current;
      if (src) {
        try {
          src.stop();
        } catch {
          // already stopped
        }
        try {
          src.disconnect();
        } catch {
          // already disconnected
        }
        audioSourceRef.current = null;
      }
      const ctx = audioCtxRef.current;
      if (ctx) {
        void ctx.close().catch(() => {});
      }
      audioCtxRef.current = null;
      gainRef.current = null;
      audioBufferRef.current = null;
    };
  }, []);

  useEffect(() => {
    mutedRef.current = muted;
    if (gainRef.current) gainRef.current.gain.value = muted ? 0 : volumeRef.current;
    const ctx = audioCtxRef.current;
    if (muted) {
      if (ctx && ctx.state === 'running') {
        void ctx.suspend().catch(() => {});
      }
    } else {
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      // Only reached after the user explicitly toggles the sound button on.
      startAudio();
    }
  }, [muted]);

  useEffect(() => {
    let closed = false;
    let reconnectTimer: number | null = null;

    const connect = () => {
      const ws = new WebSocket(LOOKOUT_WS_URL);
      wsRef.current = ws;

      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.type === 'welcome') {
            myIdRef.current = msg.id;
            const rem = new Map<string, RemotePlayer>();
            for (const p of msg.players || []) {
              if (p && p.id) rem.set(p.id, p);
            }
            remotePlayersRef.current = rem;
            if (msg.bear) {
              bearRef.current = {
                x: msg.bear.x ?? bearRef.current.x,
                y: msg.bear.y ?? bearRef.current.y,
                dir: msg.bear.dir ?? 1,
                active: !!msg.bear.active,
                moving: !!msg.bear.moving,
              };
            }
            // send current state immediately
            ws.send(
              JSON.stringify({
                type: 'state',
                x: visualRef.current.x,
                y: visualRef.current.y,
                dir: dirRef.current,
                step: stepRef.current,
                phase: phaseRef.current,
                color: myColorRef.current,
              })
            );
          } else if (msg.type === 'join' && msg.player?.id) {
            remotePlayersRef.current.set(msg.player.id, msg.player);
          } else if (msg.type === 'state' && msg.player?.id) {
            remotePlayersRef.current.set(msg.player.id, msg.player);
          } else if (msg.type === 'leave' && msg.id) {
            remotePlayersRef.current.delete(msg.id);
            remoteBreathTimersRef.current.delete(msg.id);
          } else if (msg.type === 'bear' && msg.bear) {
            bearRef.current = {
              x: msg.bear.x ?? bearRef.current.x,
              y: msg.bear.y ?? bearRef.current.y,
              dir: msg.bear.dir ?? 1,
              active: !!msg.bear.active,
              moving: !!msg.bear.moving,
            };
          }
        } catch {
          // ignore
        }
      };

      ws.onclose = () => {
        if (wsRef.current === ws) wsRef.current = null;
        if (!closed) reconnectTimer = window.setTimeout(connect, 1500);
      };
      ws.onerror = () => {
        // close will handle reconnect
      };
    };

    connect();
    return () => {
      closed = true;
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, []);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const draw = (time: number) => {
      const v = visualRef.current;
      const camX = Math.max(0, Math.min(v.x - VW / 2 + TILE / 2, MAP_W - VW));
      const camY = Math.max(0, Math.min(v.y - VH / 2 + TILE / 2, MAP_H - VH));

      ctx.clearRect(0, 0, VW, VH);
      drawMountains(ctx, camY);

      ctx.save();
      ctx.translate(-Math.round(camX), -Math.round(camY));
      drawShootingStar(ctx, starRef.current);
      drawTowerStructure(ctx);
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          drawTile(ctx, MAP[y][x], x, y);
        }
      }
      // evening tint over the world
      ctx.fillStyle = 'rgba(20, 18, 40, 0.30)';
      ctx.fillRect(0, 0, MAP_W, MAP_H);
      // dusk settles heavier near ground
      const groundTint = ctx.createLinearGradient(0, 24 * TILE, 0, MAP_H);
      groundTint.addColorStop(0, 'rgba(30, 20, 50, 0)');
      groundTint.addColorStop(0.5, 'rgba(25, 18, 45, 0.13)');
      groundTint.addColorStop(1, 'rgba(15, 12, 35, 0.26)');
      ctx.fillStyle = groundTint;
      ctx.fillRect(0, 24 * TILE, MAP_W, MAP_H - 24 * TILE);
      drawLanterns(ctx);
      drawBloodStains(ctx, bloodStainsRef.current);
      for (const goat of goatsRef.current) drawGoat(ctx, goat);
      drawBear(ctx, bearRef.current, bearEatRef.current > 0.05, time);
      drawHawk(ctx, hawkRef.current);
      drawNPC(ctx, NPC.x, NPC.y);
      // remote players
      for (const rp of remotePlayersRef.current.values()) {
        if (rp.id === myIdRef.current) continue;
        drawPlayer(ctx, rp.x, rp.y, rp.dir, rp.step, rp.color || '#888888', rp.phase === 'dead');
      }
      // local player
      drawPlayer(
        ctx,
        v.x,
        v.y,
        dirRef.current,
        stepRef.current,
        myColorRef.current,
        phaseRef.current === 'dead'
      );
      drawBreath(ctx, breathRef.current);
      // blood splash when bear is eating someone
      if (bearRef.current.active) {
        if (bearEatRef.current > 0.05 && phaseRef.current !== 'dead') {
          drawBloodSplash(ctx, v.x + 8, v.y + 8, time);
        }
        for (const rp of remotePlayersRef.current.values()) {
          if (rp.id === myIdRef.current || rp.phase === 'dead') continue;
          if (Math.abs(rp.x - bearRef.current.x) < 12 && Math.abs(rp.y - bearRef.current.y) < 12) {
            drawBloodSplash(ctx, rp.x + 8, rp.y + 8, time);
          }
        }
      }
      if (wonRef.current && phaseRef.current !== 'dead') {
        const saidAt = wonTimeRef.current ?? time;
        const msg = time - saidAt > 1800 ? 'you can jump off if you want' : 'You made it!';
        drawSpeechBubble(ctx, NPC, msg);
      }
      ctx.restore();
      drawFog(ctx, camX, camY, time);

      // bear attack vignette
      const eat = bearEatRef.current;
      if (eat > 0) {
        const alpha = Math.min(0.55, (eat / 2) * 0.55);
        const g = ctx.createRadialGradient(VW / 2, VH / 2, VW * 0.15, VW / 2, VH / 2, VW * 0.75);
        g.addColorStop(0, `rgba(120,0,0,${(alpha * 0.15).toFixed(3)})`);
        g.addColorStop(0.6, `rgba(160,0,0,${(alpha * 0.45).toFixed(3)})`);
        g.addColorStop(1, `rgba(120,0,0,${alpha.toFixed(3)})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, VW, VH);
      }

      if (phaseRef.current === 'dead') {
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(0, 0, VW, VH);
        ctx.fillStyle = '#f3e7d3';
        ctx.font = 'bold 14px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('You died', VW / 2, VH / 2 - 8);
        ctx.font = '10px "Courier New", monospace';
        ctx.fillStyle = '#e5e7eb';
        ctx.fillText('Tap or press any key to restart', VW / 2, VH / 2 + 12);
        ctx.textAlign = 'start';
        ctx.textBaseline = 'alphabetic';
      }
    };

    const tick = (time: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = time;
      const dt = Math.min(time - lastTimeRef.current, 50);
      lastTimeRef.current = time;

      if (phaseRef.current === 'falling') {
        const target = targetRef.current;
        if (target) {
          // finish stepping off the ledge first
          const v = visualRef.current;
          const dx = target.x - v.x;
          const dy = target.y - v.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const step = 0.11 * dt;
          if (dist <= step || dist === 0) {
            visualRef.current = {x: target.x, y: target.y};
            targetRef.current = null;
          } else {
            visualRef.current = {x: v.x + (dx / dist) * step, y: v.y + (dy / dist) * step};
          }
        } else {
          // fall straight down
          const v = visualRef.current;
          v.y += 0.28 * dt;
          // ground landing around row 31/32
          const groundY = 31 * TILE;
          if (v.y >= groundY) {
            v.y = groundY;
            phaseRef.current = 'dead';
          }
        }
      } else {
        const speed = 0.11; // pixels per ms
        const target = targetRef.current;
        if (target) {
          const v = visualRef.current;
          const dx = target.x - v.x;
          const dy = target.y - v.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const step = speed * dt;
          if (dist <= step || dist === 0) {
            visualRef.current = {x: target.x, y: target.y};
            targetRef.current = null;
            // if we walked onto an air tile somehow, fall
            const tx = Math.round(target.x / TILE);
            const ty = Math.round(target.y / TILE);
            const t = tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS ? MAP[ty][tx] : 9;
            if (phaseRef.current === 'play' && (t === 9 || t === 10) && ty > 6) {
              phaseRef.current = 'falling';
            }
          } else {
            visualRef.current = {x: v.x + (dx / dist) * step, y: v.y + (dy / dist) * step};
          }
        }

        if (!targetRef.current && phaseRef.current === 'play') {
          const dir = getHeldDirection();
          if (dir !== null) tryStartMove(dir);
        }
      }

      // wander goats
      for (const goat of goatsRef.current) {
        goat.x += goat.dir * goat.speed * dt;
        goat.bob += dt * 0.01;
        if (goat.x <= goat.minX) {
          goat.x = goat.minX;
          goat.dir = 1;
        } else if (goat.x >= goat.maxX) {
          goat.x = goat.maxX;
          goat.dir = -1;
        }
      }

      // shared bear (server-synced): local only handles eat/death effect
      const bear = bearRef.current;
      if (bear.active && phaseRef.current !== 'dead') {
        const player = visualRef.current;
        const touching = Math.abs(player.x - bear.x) < 12 && Math.abs(player.y - bear.y) < 12;
        if (touching && phaseRef.current === 'play') {
          bearEatRef.current = Math.min(2, bearEatRef.current + dt / 1000);
          // stain ground while being eaten
          if (Math.random() < 0.22) {
            const ox = (Math.floor(Math.random() * 3) - 1) * TILE;
            bloodStainsRef.current.push({
              x: player.x + ox + 2 + Math.random() * 10,
              y: player.y + 13 + Math.random() * 3,
              r: 2 + Math.random() * 3,
              a: 0.65 + Math.random() * 0.25,
            });
            if (bloodStainsRef.current.length > 120) bloodStainsRef.current.shift();
          }
          if (bearEatRef.current >= 2) {
            phaseRef.current = 'dead';
            targetRef.current = null;
          }
        } else {
          bearEatRef.current = Math.max(0, bearEatRef.current - dt / 900);
        }
      } else {
        // let vignette fade
        bearEatRef.current = Math.max(0, bearEatRef.current - dt / 800);
      }
      // stains when bear overlaps remote players too
      if (bear.active) {
        for (const rp of remotePlayersRef.current.values()) {
          if (rp.id === myIdRef.current || rp.phase === 'dead') continue;
          if (Math.abs(rp.x - bear.x) < 12 && Math.abs(rp.y - bear.y) < 12) {
            if (Math.random() < 0.12) {
              const ox = (Math.floor(Math.random() * 3) - 1) * TILE;
              bloodStainsRef.current.push({
                x: rp.x + ox + 2 + Math.random() * 10,
                y: rp.y + 13 + Math.random() * 3,
                r: 2 + Math.random() * 3,
                a: 0.6 + Math.random() * 0.25,
              });
              if (bloodStainsRef.current.length > 120) bloodStainsRef.current.shift();
            }
          }
        }
      }

      // hawk/eagle flyby halfway up ladder
      if (!hawkTriggeredRef.current && phaseRef.current === 'play') {
        const py = visualRef.current.y / TILE;
        if (py <= 20 && py > 5) {
          hawkTriggeredRef.current = true;
          const camX = Math.max(0, Math.min(visualRef.current.x - VW / 2 + TILE / 2, MAP_W - VW));
          const camY = Math.max(0, Math.min(visualRef.current.y - VH / 2 + TILE / 2, MAP_H - VH));
          const fromLeft = Math.random() < 0.5;
          hawkRef.current = {
            x: fromLeft ? camX - 24 : camX + VW + 24,
            y: camY + 14,
            dir: fromLeft ? 1 : -1,
            speed: 0.045 + Math.random() * 0.015,
            active: true,
            flap: 0,
          };
        }
      }
      const hawk = hawkRef.current;
      if (hawk.active) {
        hawk.x += hawk.dir * hawk.speed * dt;
        hawk.flap += dt;
        // slight bob
        hawk.y += Math.sin(hawk.flap * 0.004) * 0.08;
        if (hawk.x < -60 || hawk.x > MAP_W + 60) {
          hawk.active = false;
        }
      }

      // shooting star when player reaches the top
      if (wonRef.current && !starTriggeredRef.current) {
        starTriggeredRef.current = true;
        const fromLeft = Math.random() < 0.5;
        starRef.current = {
          x: fromLeft ? -10 : MAP_W + 10,
          y: 10 + Math.random() * 16,
          vx: (fromLeft ? 1 : -1) * (0.19 + Math.random() * 0.06),
          vy: 0.035 + Math.random() * 0.02,
          life: 1,
          active: true,
        };
      }
      const star = starRef.current;
      if (star.active) {
        star.x += star.vx * dt;
        star.y += star.vy * dt;
        star.life -= dt * 0.00045;
        if (star.life <= 0 || star.x < -50 || star.x > MAP_W + 50 || star.y > 100) {
          star.active = false;
        }
      }

      // subtle cold breath: lingers close to the mouth for player and summit NPC
      const breath = breathRef.current;
      const emitBreath = (
        baseX: number,
        baseY: number,
        ox: number,
        oy: number,
        vxBase: number,
        vyBase: number
      ) => {
        for (let i = 0; i < 2; i++) {
          breath.push({
            x: baseX + ox + (Math.random() - 0.5),
            y: baseY + oy + (Math.random() - 0.5),
            vx: vxBase + (Math.random() - 0.5) * 0.004,
            vy: vyBase - Math.random() * 0.003,
            age: -i * 110,
            life: 700 + Math.random() * 240,
            sparkle: i === 0 && Math.random() < 0.6,
          });
        }
        if (breath.length > 80) breath.splice(0, breath.length - 80);
      };
      const mouthOffset = (dir: number) => {
        let ox = 8;
        let oy = 7;
        let vx = (Math.random() - 0.5) * 0.004;
        let vy = -0.008;
        if (dir === 1) {
          ox = 10;
          vx = 0.006;
        } else if (dir === 3) {
          ox = 6;
          vx = -0.006;
        } else if (dir === 2) {
          oy = 5;
          vy = -0.009;
        }
        return {ox, oy, vx, vy};
      };

      // only cold up at the summit; stop immediately once heading back down
      const atSummit =
        wonRef.current && phaseRef.current === 'play' && visualRef.current.y <= 6 * TILE;
      if (!atSummit) {
        if (breath.length > 0) breath.length = 0;
        breathTimerRef.current = 0;
        npcBreathTimerRef.current = 400;
      } else {
        breathTimerRef.current -= dt;
        if (breathTimerRef.current <= 0) {
          breathTimerRef.current = 1000 + Math.random() * 300;
          const v = visualRef.current;
          const m = mouthOffset(dirRef.current);
          emitBreath(v.x, v.y, m.ox, m.oy, m.vx, m.vy);
        }

        npcBreathTimerRef.current -= dt;
        if (npcBreathTimerRef.current <= 0) {
          npcBreathTimerRef.current = 1250 + Math.random() * 450;
          const npcX = NPC.x * TILE;
          const npcY = NPC.y * TILE;
          const toward = visualRef.current.x < npcX ? -1 : 1;
          emitBreath(npcX, npcY, 7, 8, toward * 0.004, -0.008);
        }
      }

      // remote players breathe too when they're up at the summit
      const remoteTimers = remoteBreathTimersRef.current;
      const summitIds = new Set<string>();
      for (const rp of remotePlayersRef.current.values()) {
        if (rp.id === myIdRef.current) continue;
        if (rp.phase === 'dead' || rp.y > 6 * TILE) {
          remoteTimers.delete(rp.id);
          continue;
        }
        summitIds.add(rp.id);
        let timer = remoteTimers.get(rp.id) ?? 400 + Math.random() * 700;
        timer -= dt;
        if (timer <= 0) {
          remoteTimers.set(rp.id, 1000 + Math.random() * 300);
          const m = mouthOffset(rp.dir);
          emitBreath(rp.x, rp.y, m.ox, m.oy, m.vx, m.vy);
        } else {
          remoteTimers.set(rp.id, timer);
        }
      }
      for (const id of remoteTimers.keys()) {
        if (!summitIds.has(id)) remoteTimers.delete(id);
      }

      for (let i = breath.length - 1; i >= 0; i--) {
        const p = breath[i];
        p.age += dt;
        if (p.age < 0) continue;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy -= 0.000002 * dt;
        if (p.age >= p.life) breath.splice(i, 1);
      }

      // send multiplayer state (throttled)
      const ws = wsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN && time - lastSendRef.current > 80) {
        lastSendRef.current = time;
        ws.send(
          JSON.stringify({
            type: 'state',
            x: visualRef.current.x,
            y: visualRef.current.y,
            dir: dirRef.current,
            step: stepRef.current,
            phase: phaseRef.current,
            color: myColorRef.current,
          })
        );
      }

      draw(time);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phaseRef.current === 'dead') {
        e.preventDefault();
        resetGame();
        return;
      }
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
        e.preventDefault();
        heldKeysRef.current.add(k);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      heldKeysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const dpadRef = useRef<HTMLDivElement | null>(null);

  const pressDir = (dir: number) => {
    if (phaseRef.current === 'dead') {
      resetGame();
      return;
    }
    heldDirRef.current = dir;
  };
  const releaseDir = () => {
    heldDirRef.current = null;
  };

  const dirFromDpadPoint = (clientX: number, clientY: number) => {
    const el = dpadRef.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const x = clientX - r.left;
    const y = clientY - r.top;
    const col = Math.min(2, Math.max(0, Math.floor((x / r.width) * 3)));
    const row = Math.min(2, Math.max(0, Math.floor((y / r.height) * 3)));
    // grid: . up . / left down right / . . .
    if (row === 0 && col === 1) return 2; // up
    if (row === 1 && col === 0) return 3; // left
    if (row === 1 && col === 1) return 0; // down
    if (row === 1 && col === 2) return 1; // right
    // corners/edges map to nearest cardinal
    const cx = r.width / 2;
    const cy = r.height / 2;
    const dx = x - cx;
    const dy = y - cy;
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return null;
    if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 1 : 3;
    return dy > 0 ? 0 : 2;
  };

  const updateDpadPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const dir = dirFromDpadPoint(e.clientX, e.clientY);
    if (dir === null) {
      heldDirRef.current = null;
      return;
    }
    pressDir(dir);
  };

  const btnStyle: React.CSSProperties = {
    width: 56,
    height: 56,
    fontSize: 20,
    borderRadius: 10,
    border: '2px solid #4a5568',
    background: '#2d3748',
    color: '#e5e7eb',
    fontWeight: 700,
    touchAction: 'manipulation',
    userSelect: 'none',
    WebkitUserSelect: 'none',
    WebkitTouchCallout: 'none',
  } as React.CSSProperties;

  return (
    <main
      className="lookout-game"
      onPointerDown={() => {
        if (phaseRef.current === 'dead') resetGame();
      }}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        minHeight: '100dvh',
        margin: 0,
        padding: '12px 12px 20px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        boxSizing: 'border-box',
        fontFamily: '"Courier New", Courier, monospace',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        WebkitTouchCallout: 'none',
        WebkitTapHighlightColor: 'transparent',
        touchAction: 'manipulation',
      }}
    >
      <style>{`
        .lookout-game, .lookout-game * {
          -webkit-user-select: none !important;
          user-select: none !important;
          -webkit-touch-callout: none !important;
          -webkit-tap-highlight-color: transparent !important;
          touch-action: manipulation;
        }
      `}</style>
      <Link
        to="/"
        style={{
          position: 'fixed',
          top: 12,
          left: 12,
          fontSize: 13,
          color: '#6b7280',
          textDecoration: 'none',
          fontFamily: 'system-ui, sans-serif',
          zIndex: 5,
        }}
      >
        ← The Lookout
      </Link>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setMuted((m) => !m);
        }}
        onPointerDown={(e) => e.stopPropagation()}
        style={{
          position: 'fixed',
          top: 10,
          right: 12,
          zIndex: 5,
          fontSize: 12,
          color: '#d1d5db',
          background: 'rgba(31,41,55,0.8)',
          border: '1px solid #4b5563',
          borderRadius: 6,
          padding: '6px 10px',
          fontFamily: 'system-ui, sans-serif',
          cursor: 'pointer',
        }}
        aria-label={muted ? 'Unmute music' : 'Mute music'}
      >
        {muted ? 'Sound off' : 'Sound on'}
      </button>

      <div
        style={{
          width: 'min(100vw - 24px, calc(100dvh - 220px), 720px)',
          maxWidth: '100%',
          aspectRatio: '1 / 1',
          marginTop: 40,
        }}
      >
        <canvas
          ref={canvasRef}
          width={VW}
          height={VH}
          style={{
            display: 'block',
            width: '100%',
            height: '100%',
            imageRendering: 'pixelated',
            background: '#6a9ec8',
            borderRadius: 4,
            userSelect: 'none',
            WebkitUserSelect: 'none',
            pointerEvents: 'none',
          }}
        />
      </div>

      <div
        ref={dpadRef}
        onPointerDown={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLDivElement).setPointerCapture?.(e.pointerId);
          updateDpadPointer(e);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 0) return;
          e.preventDefault();
          updateDpadPointer(e);
        }}
        onPointerUp={(e) => {
          e.preventDefault();
          releaseDir();
        }}
        onPointerCancel={releaseDir}
        onPointerLeave={releaseDir}
        onContextMenu={(e) => e.preventDefault()}
        style={{
          marginTop: 24,
          display: 'inline-grid',
          gridTemplateColumns: '56px 56px 56px',
          gap: 8,
          justifyItems: 'center',
          touchAction: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
        }}
      >
        <div />
        <button
          type="button"
          style={{...btnStyle, pointerEvents: 'none'}}
          aria-label="Up"
          tabIndex={-1}
        >
          ▲
        </button>
        <div />
        <button
          type="button"
          style={{...btnStyle, pointerEvents: 'none'}}
          aria-label="Left"
          tabIndex={-1}
        >
          ◀
        </button>
        <button
          type="button"
          style={{...btnStyle, pointerEvents: 'none'}}
          aria-label="Down"
          tabIndex={-1}
        >
          ▼
        </button>
        <button
          type="button"
          style={{...btnStyle, pointerEvents: 'none'}}
          aria-label="Right"
          tabIndex={-1}
        >
          ▶
        </button>
      </div>
    </main>
  );
}
