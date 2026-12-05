// Layout and SVG rendering for architecture diagrams.
// Flow diagrams place nodes on a column/row grid; zones, edge paths and label
// positions are computed here so diagram data stays free of coordinates.

export const NW = 190;
export const NH = 80;
const GX = 122;
const GY = 78;
const M = 52;

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const palettes = {
  user: ['#25374b', '#6f9ac4'], app: ['#193345', '#73b9d2'], agent: ['#263b39', '#93d0b1'],
  service: ['#1d3047', '#6d9fc9'], platform: ['#1e3b3c', '#90ccb6'], control: ['#333925', '#d3f56c'],
  data: ['#2b2f4b', '#b3a4f4'], infra: ['#352e32', '#e7b88f'], artifact: ['#31374c', '#a8b5d6'],
};
export const symbols = {
  cloud: '<path d="M5 19h14a4 4 0 0 0 0-8 7 7 0 0 0-13-2 5 5 0 0 0-1 10Z"/>',
  database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
  storage: '<path d="M4 6h16v15H4zM2 3h20v4H2zM9 11h6"/>',
  queue: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M8 5v14m8-14v14"/>',
  agent: '<rect x="4" y="5" width="16" height="14" rx="4"/><path d="M12 2v3M8 11h1m6 0h1m-7 4h6"/>',
  control: '<path d="M12 2l8 3v6c0 6-5 9-8 11-3-2-8-5-8-11V5zM8 12l3 3 5-6"/>',
  index: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
  tool: '<path d="m8 6-5 6 5 6m8-12 5 6-5 6m-3-14-2 16"/>',
  telemetry: '<path d="M2 12h5l3-7 4 14 3-7h5"/>',
  user: '<circle cx="12" cy="7" r="4"/><path d="M4 22v-2a8 8 0 0 1 16 0v2"/>',
  service: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18m-12 6h6"/>',
};
const kindAlias = { infra: 'cloud', data: 'database', artifact: 'storage', app: 'service', platform: 'cloud' };
const kindNames = {
  user: 'Human', agent: 'Model-driven', control: 'Policy / gate in code', service: 'Service', tool: 'Tool interface',
  cloud: 'Cloud endpoint', database: 'Database', storage: 'Artifact store', index: 'Search index', queue: 'Queue',
  telemetry: 'Telemetry',
};
const palette = k => palettes[k] || palettes[kindAlias[k]] || palettes.service;
const symbol = k => symbols[k] || symbols[kindAlias[k]] || symbols.service;
const kindName = k => kindNames[k] || kindNames[kindAlias[k]] || 'Service';

const EDGE = {
  sync: { stroke: '#8fb0c4', dash: '' },
  async: { stroke: '#8fb0c4', dash: '2 5' },
  fail: { stroke: '#f08a7e', dash: '7 5' },
  feedback: { stroke: '#d3f56c', dash: '7 5' },
};
const ZONE = {
  neutral: ['#6c7f94', 'rgba(120,140,165,.06)', '#9db0c4'],
  trust: ['#8fd3b2', 'rgba(143,211,178,.06)', '#8fd3b2'],
  deadline: ['#f2c06b', 'rgba(242,192,107,.06)', '#f2c06b'],
  restricted: ['#f08a7e', 'rgba(240,138,126,.06)', '#f08a7e'],
  proposed: ['#b3a4f4', 'rgba(179,164,244,.06)', '#b3a4f4'],
};

const labelLines = s => {
  const words = String(s).split(' ');
  const lines = [''];
  words.forEach(w => {
    const i = lines.length - 1;
    if ((lines[i] + ' ' + w).trim().length > 21 && lines.length < 3) lines.push(w);
    else lines[i] = (lines[i] + ' ' + w).trim();
  });
  return lines;
};

const elabel = (x, y, text, color) => {
  const w = text.length * 6.5 + 14;
  return `<g class="elabel" pointer-events="none"><rect x="${x - w / 2}" y="${y - 10}" width="${w}" height="20" rx="5"/><text x="${x}" y="${y + 4}" text-anchor="middle" fill="${color}">${esc(text)}</text></g>`;
};

export function layoutFlow(d) {
  const pos = {};
  const gx = d.gapX || GX;
  d.nodes.forEach(n => { pos[n.id] = { x: M + n.col * (NW + gx), y: M + n.row * (NH + GY) }; });
  const maxCol = Math.max(...d.nodes.map(n => n.col));
  const maxBottom = Math.max(...d.nodes.map(n => pos[n.id].y + NH));
  const col = Object.fromEntries(d.nodes.map(n => [n.id, n.col]));
  const row = Object.fromEntries(d.nodes.map(n => [n.id, n.row]));
  let back = 0;
  const seen = {};
  const edges = d.edges.map(e => {
    const A = pos[e.from];
    const B = pos[e.to];
    const key = [e.from, e.to].sort().join('|');
    const k = (seen[key] = (seen[key] || 0) + 1) - 1;
    const off = k * 16;
    const ca = col[e.from];
    const cb = col[e.to];
    let path;
    let lx;
    let ly;
    if (ca === cb) {
      const down = row[e.to] > row[e.from];
      const sx = A.x + NW / 2 + off - 8;
      const sy = down ? A.y + NH : A.y;
      const ex = B.x + NW / 2 + off - 8;
      const ey = down ? B.y : B.y + NH;
      path = `M ${sx} ${sy} L ${ex} ${ey}`;
      lx = sx + (e.label ? Math.min(e.label.length * 3.2 + 12, 90) : 4);
      ly = (sy + ey) / 2;
    } else if (cb > ca && row[e.from] === row[e.to] && cb - ca > 1) {
      const ax = A.x + NW / 2;
      const bx = B.x + NW / 2;
      const ty = A.y - 50 - off;
      path = `M ${ax} ${A.y} C ${ax} ${ty}, ${bx} ${ty}, ${bx} ${B.y}`;
      lx = (ax + bx) / 2;
      ly = A.y - 38 - off * 0.75;
    } else if (cb > ca) {
      const sx = A.x + NW;
      const sy = A.y + NH / 2 + off;
      const ex = B.x;
      const ey = B.y + NH / 2 + off;
      const kk = Math.max(30, (ex - sx) * 0.5);
      path = `M ${sx} ${sy} C ${sx + kk} ${sy}, ${ex - kk} ${ey}, ${ex} ${ey}`;
      lx = (sx + ex) / 2;
      ly = (sy + ey) / 2;
    } else if (ca - cb === 1) {
      const sx = A.x;
      const sy = A.y + NH / 2 + 14 + off;
      const ex = B.x + NW;
      const ey = B.y + NH / 2 + 14 + off;
      const kk = Math.max(30, (sx - ex) * 0.5);
      path = `M ${sx} ${sy} C ${sx - kk} ${sy}, ${ex + kk} ${ey}, ${ex} ${ey}`;
      lx = (sx + ex) / 2;
      ly = (sy + ey) / 2 + 16;
    } else {
      const yU = maxBottom + 34 + back * 30;
      back += 1;
      const ax = A.x + NW / 2 + off;
      const bx = B.x + NW / 2 + off;
      const r = 14;
      path = `M ${ax} ${A.y + NH} L ${ax} ${yU - r} Q ${ax} ${yU} ${ax - r} ${yU} L ${bx + r} ${yU} Q ${bx} ${yU} ${bx} ${yU - r} L ${bx} ${B.y + NH}`;
      lx = (ax + bx) / 2;
      ly = yU;
    }
    return { ...e, path, lx, ly };
  });
  const zones = (d.zones || []).map(z => {
    const ps = z.nodes.map(id => pos[id]);
    const pad = z.pad || 26;
    const x0 = Math.min(...ps.map(p => p.x)) - pad;
    const y0 = Math.min(...ps.map(p => p.y)) - pad - 16;
    const x1 = Math.max(...ps.map(p => p.x + NW)) + pad;
    const y1 = Math.max(...ps.map(p => p.y + NH)) + pad;
    return { ...z, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  });
  return {
    pos, edges, zones,
    width: M * 2 + (maxCol + 1) * NW + maxCol * gx,
    height: maxBottom + 34 + back * 30 + 40,
  };
}

const SEQ_ROW = 56;
export function layoutSequence(d) {
  const n = d.lanes.length;
  const width = Math.max(1000, n * 210);
  const laneX = i => 105 + (i * (width - 210)) / (n - 1);
  const y = i => 130 + i * SEQ_ROW;
  return { width, height: y(d.messages.length) + 20, laneX, y, idx: Object.fromEntries(d.lanes.map((l, i) => [l.id, i])) };
}

const markers = id => Object.entries(EDGE).map(([k, v]) =>
  `<marker id="${id}-${k}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="${v.stroke}"/></marker>`).join('');

export function flowSvg(d, L, view) {
  const step = view.step >= 0 ? d.steps[view.step] : null;
  const focus = step ? step.focus : null;
  const mk = `mk-${d.id}`;
  const zones = L.zones.map(z => {
    const [stroke, fill, text] = ZONE[z.tone || 'neutral'];
    return `<g class="zone" pointer-events="none"><rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="16" fill="${fill}" stroke="${stroke}"/><text x="${z.x + 14}" y="${z.y + 19}" fill="${text}">${esc(z.label.toUpperCase())}</text></g>`;
  }).join('');
  const edges = L.edges.map(e => {
    const st = EDGE[e.style || 'sync'];
    const on = !focus || focus.includes(e.from) || focus.includes(e.to);
    const hot = focus && on;
    return `<g class="edge-g" opacity="${on ? 1 : 0.2}"><path d="${e.path}" fill="none" stroke="${st.stroke}" stroke-width="${hot ? 2.4 : 1.7}" ${st.dash ? `stroke-dasharray="${st.dash}"` : ''} marker-end="url(#${mk}-${e.style || 'sync'})"/></g>`;
  }).join('');
  const labels = L.edges.map(e => {
    const st = EDGE[e.style || 'sync'];
    const on = !focus || focus.includes(e.from) || focus.includes(e.to);
    return e.label ? `<g opacity="${on ? 1 : 0.25}">${elabel(e.lx, e.ly, e.label, st.stroke)}</g>` : '';
  }).join('');
  const nodes = d.nodes.map(n => {
    const p = L.pos[n.id];
    const [bg, stroke] = palette(n.kind);
    const lines = labelLines(n.label);
    const on = !focus || focus.includes(n.id);
    const sel = view.nodeId === n.id;
    const ty = p.y + (lines.length === 1 ? 36 : lines.length === 2 ? 29 : 24);
    const title = lines.map((ln, i) => `<tspan x="${p.x + 16}" dy="${i ? 16 : 0}">${esc(ln)}</tspan>`).join('');
    return `<g class="node ${sel ? 'selected' : ''} ${focus && on ? 'focus' : ''}" opacity="${on ? 1 : 0.38}" role="button" tabindex="0" aria-label="Inspect ${esc(n.label)}" data-node="${esc(n.id)}"><title>${esc(n.detail)}</title><rect x="${p.x}" y="${p.y}" rx="12" width="${NW}" height="${NH}" fill="${bg}" stroke="${stroke}"/><g transform="translate(${p.x + NW - 29} ${p.y + 7}) scale(.8)" fill="none" stroke="${stroke}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbol(n.kind)}</g><text class="title" x="${p.x + 16}" y="${ty}">${title}</text><text class="sub" x="${p.x + 16}" y="${p.y + NH - 10}">${esc(n.sub || kindName(n.kind))}</text></g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(d.title)} interactive diagram" viewBox="0 0 ${L.width} ${L.height}" preserveAspectRatio="xMidYMid meet"><defs>${markers(mk)}</defs><g class="pan-layer" transform="translate(${view.panX} ${view.panY}) scale(${view.zoom})">${zones}${edges}${nodes}${labels}</g></svg>`;
}

export function sequenceSvg(d, L, view) {
  const mk = `mk-${d.id}`;
  const cursor = view.step;
  const bands = (d.groups || []).map(g => {
    const [stroke, fill, text] = ZONE[g.tone || 'neutral'];
    const top = L.y(g.from) - 32;
    return `<g class="zone" pointer-events="none"><rect x="18" y="${top}" width="${L.width - 36}" height="${L.y(g.to) - top + 24}" rx="12" fill="${fill}" stroke="${stroke}"/><text x="${L.width - 32}" y="${top + 16}" text-anchor="end" fill="${text}">${esc(g.label.toUpperCase())}</text></g>`;
  }).join('');
  const lanes = d.lanes.map((l, i) => {
    const [bg, stroke] = palette(l.kind);
    const lines = labelLines(l.label).slice(0, 2);
    const x = L.laneX(i);
    return `<g><line x1="${x}" y1="74" x2="${x}" y2="${L.height - 8}" stroke="#4a6074" stroke-dasharray="3 6"/><rect x="${x - 90}" y="16" width="180" height="58" rx="12" fill="${bg}" stroke="${stroke}"/><g transform="translate(${x + 64} ${22}) scale(.7)" fill="none" stroke="${stroke}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbol(l.kind)}</g><text class="title" x="${x}" y="${lines.length === 1 ? 50 : 42}" text-anchor="middle">${lines.map((ln, j) => `<tspan x="${x}" dy="${j ? 16 : 0}">${esc(ln)}</tspan>`).join('')}</text></g>`;
  }).join('');
  const msgs = d.messages.map((m, i) => {
    const st = EDGE[m.style === 'return' ? 'async' : m.style || 'sync'];
    const sx = L.laneX(L.idx[m.from]);
    const ex = L.laneX(L.idx[m.to]);
    const y = L.y(i);
    const on = cursor < 0 || i <= cursor;
    const cur = cursor === i;
    const dir = ex > sx ? -1 : 1;
    const mid = (sx + ex) / 2 + (ex > sx ? 6 : -6);
    return `<g class="msg" data-msg="${i}" opacity="${on ? 1 : 0.22}" style="cursor:pointer"><rect x="${Math.min(sx, ex) - 6}" y="${y - 28}" width="${Math.abs(ex - sx) + 12}" height="40" fill="transparent"/><line x1="${sx}" y1="${y}" x2="${ex + dir * 6}" y2="${y}" stroke="${st.stroke}" stroke-width="${cur ? 2.8 : 1.8}" ${st.dash ? `stroke-dasharray="${st.dash}"` : ''} marker-end="url(#${mk}-${m.style === 'return' ? 'async' : m.style || 'sync'})"/><circle cx="${sx}" cy="${y}" r="10" fill="${cur ? '#fff' : '#0e1b2b'}" stroke="${st.stroke}"/><text x="${sx}" y="${y + 3.6}" text-anchor="middle" class="seq-n" fill="${cur ? '#0e1b2b' : st.stroke}">${i + 1}</text>${elabel(mid, y - 13, m.label, cur ? '#ffffff' : st.stroke)}</g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(d.title)} sequence diagram" viewBox="0 0 ${L.width} ${L.height}" preserveAspectRatio="xMidYMid meet"><defs>${markers(mk)}</defs><g class="pan-layer" transform="translate(${view.panX} ${view.panY}) scale(${view.zoom})">${bands}${lanes}${msgs}</g></svg>`;
}

export function legend(d) {
  const kinds = [...new Set((d.kind === 'sequence' ? d.lanes : d.nodes).map(n => n.kind))];
  const edges = [...new Set((d.kind === 'sequence' ? d.messages.map(m => (m.style === 'return' ? 'async' : m.style || 'sync')) : d.edges.map(e => e.style || 'sync')))];
  const en = { sync: 'Request / data flow', async: 'Return / async', fail: 'Failure or rejection', feedback: 'Retry / feedback' };
  return kinds.map(k => `<span><i style="background:${palette(k)[0]};border-color:${palette(k)[1]}"></i>${esc(kindName(k))}</span>`).join('')
    + edges.map(k => `<span><b style="border-top-color:${EDGE[k].stroke};border-top-style:${EDGE[k].dash ? 'dashed' : 'solid'}"></b>${en[k]}</span>`).join('');
}
