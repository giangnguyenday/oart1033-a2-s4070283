const HOLO_TARGET_SELECTOR = '.sticker, .sticker2, .sticker3, .sticker4';
const HOLO_PAD = 72;
const HOLO_IDLE_INTENSITY = 0.04;
const HOLO_ACTIVE_INTENSITY = 0.32;
const HOLO_NEAR_INTENSITY = 0.18;

const holoTargets = new Map();
let holoRafId = null;
let holoPointerX = window.innerWidth / 2;
let holoPointerY = window.innerHeight / 2;

function drawDiamond(ctx, w, h, cx, cy, intensity) {
  const cell = Math.max(18, Math.min(32, Math.min(w, h) * 0.18));
  const hBase = cx * 360;

  ctx.clearRect(0, 0, w, h);

  for (let row = -1; row < h / cell + 1; row += 1) {
    for (let col = -1; col < w / cell + 1; col += 1) {
      const fx = (col + 0.5) * cell;
      const fy = (row + 0.5) * cell;
      const dx = fx / w - cx;
      const dy = fy / h - cy;
      const dist = Math.hypot(dx, dy);
      const hue = (hBase + Math.atan2(dy, dx) * 180 / Math.PI + dist * 220) % 360;
      const bright = Math.max(0, 1 - dist * 2.2) * intensity;

      if (bright < 0.02) continue;

      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(Math.PI / 4 + cx * 0.6);

      const half = cell * 0.42;
      ctx.beginPath();
      ctx.moveTo(0, -half);
      ctx.lineTo(half, 0);
      ctx.lineTo(0, half);
      ctx.lineTo(-half, 0);
      ctx.closePath();

      const gradient = ctx.createLinearGradient(-half, -half, half, half);
      gradient.addColorStop(0, `hsla(${hue % 360}, 100%, 80%, ${bright})`);
      gradient.addColorStop(0.5, `hsla(${(hue + 60) % 360}, 100%, 65%, ${bright * 0.8})`);
      gradient.addColorStop(1, `hsla(${(hue + 120) % 360}, 100%, 75%, ${bright * 0.55})`);
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.restore();
    }
  }
}

function createHoloCanvas(sticker) {
  const canvas = document.createElement('canvas');
  canvas.className = 'holo-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  const src = sticker.currentSrc || sticker.src;
  if (src) {
    canvas.style.webkitMaskImage = `url("${src}")`;
    canvas.style.maskImage = `url("${src}")`;
    canvas.style.webkitMaskRepeat = 'no-repeat';
    canvas.style.maskRepeat = 'no-repeat';
    canvas.style.webkitMaskPosition = 'center';
    canvas.style.maskPosition = 'center';
    canvas.style.webkitMaskSize = 'contain';
    canvas.style.maskSize = 'contain';
  }

  document.body.appendChild(canvas);
  return canvas;
}

function sizeAndPlaceCanvas(sticker, canvas) {
  const rect = sticker.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const computedZ = window.getComputedStyle(sticker).zIndex;
  const numericZ = Number.parseInt(computedZ, 10);

  if (rect.width < 1 || rect.height < 1) {
    canvas.style.opacity = '0';
    return null;
  }

  canvas.style.left = `${rect.left}px`;
  canvas.style.top = `${rect.top}px`;
  canvas.style.width = `${rect.width}px`;
  canvas.style.height = `${rect.height}px`;
  canvas.style.zIndex = Number.isNaN(numericZ) ? '1' : String(Math.max(0, numericZ));

  canvas.width = Math.max(1, Math.round(rect.width * dpr));
  canvas.height = Math.max(1, Math.round(rect.height * dpr));

  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  return rect;
}

function renderStickerHolo(sticker, canvas, intensity) {
  const rect = sizeAndPlaceCanvas(sticker, canvas);
  if (!rect) return;

  const ctx = canvas.getContext('2d');
  const localX = (holoPointerX - rect.left) / rect.width;
  const localY = (holoPointerY - rect.top) / rect.height;
  const cx = Math.min(1.15, Math.max(-0.15, localX));
  const cy = Math.min(1.15, Math.max(-0.15, localY));

  drawDiamond(ctx, rect.width, rect.height, cx, cy, intensity);
}

function updateHoloStickers() {
  holoRafId = null;

  holoTargets.forEach((canvas, sticker) => {
    if (!sticker.isConnected) {
      canvas.remove();
      holoTargets.delete(sticker);
      return;
    }

    const rect = sizeAndPlaceCanvas(sticker, canvas);
    if (!rect) return;

    const padRect = {
      left: rect.left - HOLO_PAD,
      right: rect.right + HOLO_PAD,
      top: rect.top - HOLO_PAD,
      bottom: rect.bottom + HOLO_PAD,
    };

    const inside =
      holoPointerX >= rect.left &&
      holoPointerX <= rect.right &&
      holoPointerY >= rect.top &&
      holoPointerY <= rect.bottom;

    const near =
      holoPointerX >= padRect.left &&
      holoPointerX <= padRect.right &&
      holoPointerY >= padRect.top &&
      holoPointerY <= padRect.bottom;

    if (inside) {
      canvas.classList.add('holo-active');
      canvas.style.opacity = '0.95';
      canvas.style.transform = `translate3d(0, 0, 0) rotateX(${(0.5 - ((holoPointerY - rect.top) / rect.height)) * 6}deg) rotateY(${(((holoPointerX - rect.left) / rect.width) - 0.5) * 6}deg) scale(1.015)`;
      renderStickerHolo(sticker, canvas, HOLO_ACTIVE_INTENSITY);
      return;
    }

    if (near) {
      const dx = holoPointerX < rect.left
        ? rect.left - holoPointerX
        : holoPointerX > rect.right
          ? holoPointerX - rect.right
          : 0;
      const dy = holoPointerY < rect.top
        ? rect.top - holoPointerY
        : holoPointerY > rect.bottom
          ? holoPointerY - rect.bottom
          : 0;
      const dist = Math.hypot(dx, dy);
      const t = Math.max(0, 1 - dist / HOLO_PAD);

      canvas.classList.add('holo-active');
      canvas.style.opacity = `${0.16 + t * 0.34}`;
      canvas.style.transform = `translate3d(0, 0, 0) scale(${1 + t * 0.01})`;
      renderStickerHolo(sticker, canvas, HOLO_IDLE_INTENSITY + t * HOLO_NEAR_INTENSITY);
      return;
    }

    canvas.classList.remove('holo-active');
    canvas.style.opacity = '0.16';
    canvas.style.transform = 'translate3d(0, 0, 0)';
    renderStickerHolo(sticker, canvas, HOLO_IDLE_INTENSITY);
  });
}

function requestHoloUpdate() {
  if (holoRafId) return;
  holoRafId = window.requestAnimationFrame(updateHoloStickers);
}

function onHoloPointerMove(event) {
  holoPointerX = event.touches ? event.touches[0].clientX : event.clientX;
  holoPointerY = event.touches ? event.touches[0].clientY : event.clientY;
  requestHoloUpdate();
}

function initHolographicStickers() {
  document.querySelectorAll(HOLO_TARGET_SELECTOR).forEach((sticker) => {
    if (holoTargets.has(sticker)) return;
    holoTargets.set(sticker, createHoloCanvas(sticker));
  });

  requestHoloUpdate();
}

function refreshHolographicStickers() {
  initHolographicStickers();
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(requestHoloUpdate);
  });
}

window.addEventListener('mousemove', onHoloPointerMove, { passive: true });
window.addEventListener('touchstart', onHoloPointerMove, { passive: true });
window.addEventListener('touchmove', onHoloPointerMove, { passive: true });
window.addEventListener('resize', requestHoloUpdate, { passive: true });
window.addEventListener('scroll', requestHoloUpdate, { passive: true });
document.addEventListener('click', requestHoloUpdate);
window.addEventListener('load', refreshHolographicStickers);
window.addEventListener('sectionchange', refreshHolographicStickers);

if (document.readyState !== 'loading') {
  refreshHolographicStickers();
} else {
  document.addEventListener('DOMContentLoaded', refreshHolographicStickers, { once: true });
}
