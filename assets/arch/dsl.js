// Small constructors that keep the diagram data readable.
// n: node (grid column/row), e: edge, s: walkthrough step, m: sequence message.
export const n = (id, label, col, row, kind, sub, detail) => ({ id, label, col, row, kind, sub, detail });
export const e = (from, to, label, style) => ({ from, to, label, style });
export const s = (name, focus, text) => ({ name, focus: Array.isArray(focus) ? focus : [focus], text });
export const m = (from, to, label, note, style) => ({ from, to, label, note, style });
export const lane = (id, label, kind) => ({ id, label, kind });
