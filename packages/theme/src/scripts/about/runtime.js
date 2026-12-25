export function readAboutRuntimeConfig() {
  let runtimeConfig;
  const runtimeConfigEl = document.getElementById('hacker-runtime-config');
  runtimeConfig = JSON.parse(runtimeConfigEl.textContent);
  return runtimeConfig;
}

export function isReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
