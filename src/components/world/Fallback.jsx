/** Used when the browser can't create a WebGL context: a still backdrop so
 *  the copy and navigation still work. */
export function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function WebGLFallback() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0"
      style={{
        background:
          "radial-gradient(60% 50% at 50% 55%, rgba(155,125,255,0.08), transparent 70%), repeating-radial-gradient(circle at 50% 120%, rgba(255,255,255,0.05) 0 1px, transparent 1px 48px), #060010",
      }}
    />
  );
}
