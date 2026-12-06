// scene.js — the geometry of the cottage: where everything sits on the
// 1280x720 canvas, and the inventory strip's slot rectangles. The render
// module draws at these coordinates; the input module hit-tests against them,
// so the picture and the clicks can never drift apart.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// The dialogue bar and the inventory strip share the bottom of the screen.
export const DIALOGUE_BAR = { x: 40, y: 566, w: 1200, h: 74 };
export const INVENTORY_BAR = { x: 40, y: 652, w: 1200, h: 56 };

// Inventory slots: two at the start (key, map), a third when the oil is taken.
export function inventorySlots(count) {
  const slots = [];
  const slotW = 180;
  const slotH = 44;
  const gap = 12;
  const startX = INVENTORY_BAR.x + 150;
  for (let i = 0; i < count; i++) {
    slots.push({
      index: i,
      x: startX + i * (slotW + gap),
      y: INVENTORY_BAR.y + 6,
      w: slotW,
      h: slotH,
    });
  }
  return slots;
}

// Keyboard order: Tab cycles the hotspots in the order the eye reads them
// (lantern, window, chest, Bram), then the inventory slots, then back.
export const KEYBOARD_ORDER = ['lantern', 'window', 'chest', 'bram'];

// Where the painted scene's anchor points are, so the render module and the
// hotspot module agree on the room: the window looks out to sea, the lantern
// hangs over the table, the chest sits by the door, Bram stands by the stove.
export const SCENE_ANCHORS = {
  window: { x: 1020, y: 240, w: 210, h: 260 },
  lantern: { x: 640, y: 250 },
  chest: { x: 280, y: 475 },
  bram: { x: 830, y: 470 },
  table: { x: 640, y: 400 },
  stove: { x: 150, y: 430 },
};
