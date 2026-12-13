// Starting a graphics driver can block the main thread on a cold visit.
try {
  const gl = new OffscreenCanvas(1, 1).getContext('webgl2')
  self.postMessage(Boolean(gl))
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
} catch {
  self.postMessage(false)
}
