const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function launchConfetti() {
  if (reduceMotion) return;
  const layer = document.createElement('div');
  layer.className = 'confetti-layer';
  layer.setAttribute('aria-hidden', 'true');
  const pieces = 34;
  for (let i = 0; i < pieces; i++) {
    const piece = document.createElement('i');
    piece.className = 'confetti-piece';
    piece.style.setProperty('--x', `${Math.random() * 100}vw`);
    piece.style.setProperty('--delay', `${Math.random() * 260}ms`);
    piece.style.setProperty('--duration', `${900 + Math.random() * 900}ms`);
    piece.style.setProperty('--spin', `${Math.random() * 900 - 450}deg`);
    piece.style.setProperty('--drift', `${Math.random() * 180 - 90}px`);
    piece.classList.add(i % 3 === 0 ? 'confetti-round' : i % 3 === 1 ? 'confetti-diamond' : 'confetti-strip');
    layer.append(piece);
  }
  document.body.append(layer);
  window.setTimeout(() => layer.remove(), 2300);
}

export function pulseElement(element, className = 'success-pulse') {
  if (!element || reduceMotion) return;
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
  window.setTimeout(() => element.classList.remove(className), 850);
}
