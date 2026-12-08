import * as THREE from "three";
import displayFont from "@fontsource/unbounded/files/unbounded-latin-800-normal.woff?url";
import labelFont from "@fontsource/unbounded/files/unbounded-latin-500-normal.woff?url";

export const FONT_DISPLAY = displayFont;
export const FONT_LABEL = labelFont;

export const ACID = "#9b7dff";
export const VOID = "#060010";
export const acidHot = (k = 2) => new THREE.Color(ACID).multiplyScalar(k); // > 1 so bloom picks it up

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
/** 1 at station `s`, fading to 0 by `width` stations away */
export const near = (f, s, width = 1) => clamp01(1 - Math.abs(f - s) / width);

/** Draw onto a canvas once and hand back a texture. */
export function canvasTexture(w, h, draw, { repeat } = {}) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
  }
  t.userData.canvas = c;
  t.userData.ctx = g;
  return t;
}
