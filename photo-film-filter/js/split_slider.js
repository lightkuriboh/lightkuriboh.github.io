/**
 * Interactive Before / After Split Slider Controller
 * Batches layout measurements on drag-start / resize to avoid per-frame layout thrashing.
 */
class SplitSlider {
  constructor(containerId, beforeCanvasId, afterCanvasId, dividerId) {
    this.container = document.getElementById(containerId);
    this.canvasBefore = document.getElementById(beforeCanvasId);
    this.canvasAfter = document.getElementById(afterCanvasId);
    this.divider = document.getElementById(dividerId);

    this.ctxBefore = this.canvasBefore.getContext('2d');
    this.ctxAfter = this.canvasAfter.getContext('2d');

    this.position = 0.5; // 0.0 to 1.0
    this.isDragging = false;
    this._cachedContainerRect = null;
    this._cachedCanvasRect = null;

    this.initEvents();
  }

  _measureRects() {
    this._cachedContainerRect = this.container.getBoundingClientRect();
    this._cachedCanvasRect = (this.canvasBefore && typeof this.canvasBefore.getBoundingClientRect === 'function')
      ? this.canvasBefore.getBoundingClientRect()
      : this._cachedContainerRect;
  }

  _invalidateRects() {
    this._cachedContainerRect = null;
    this._cachedCanvasRect = null;
  }

  initEvents() {
    const onStart = (e) => {
      if (!e) return;
      this.isDragging = true;
      this._measureRects();
      this.updatePositionFromEvent(e);
    };

    const onMove = (e) => {
      if (!this.isDragging || !e) return;
      this.updatePositionFromEvent(e);
    };

    const onEnd = () => {
      this.isDragging = false;
      this._invalidateRects();
    };

    // Mouse events
    this.container.addEventListener('mousedown', onStart);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onEnd);

    // Touch events for mobile
    this.container.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches[0]) onStart(e.touches[0]);
    }, { passive: true });
    window.addEventListener('touchmove', (e) => {
      if (this.isDragging && e.touches && e.touches[0]) {
        e.preventDefault();
        onMove(e.touches[0]);
      }
    }, { passive: false });
    window.addEventListener('touchend', onEnd);
    window.addEventListener('touchcancel', onEnd);

    window.addEventListener('resize', () => {
      this._invalidateRects();
      this.updateLayout();
    });

    if (typeof ResizeObserver === 'function' && this.container instanceof Element) {
      this._resizeObserver = new ResizeObserver(() => {
        this._invalidateRects();
        this.updateLayout();
      });
      this._resizeObserver.observe(this.container);
    }
  }

  updatePositionFromEvent(e) {
    const rect = (this.isDragging && this._cachedContainerRect)
      ? this._cachedContainerRect
      : this.container.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const x = e.clientX - rect.left;
    this.position = Math.max(0.01, Math.min(0.99, x / rect.width));
    this.updateLayout();
  }

  setDimensions(width, height) {
    this.canvasBefore.width = width;
    this.canvasBefore.height = height;
    this.canvasAfter.width = width;
    this.canvasAfter.height = height;
    this._invalidateRects();
    this.updateLayout();
  }

  updateLayout() {
    const rect = (this.isDragging && this._cachedContainerRect)
      ? this._cachedContainerRect
      : this.container.getBoundingClientRect();
    const splitPx = rect.width * this.position;

    // Position divider element in container coordinates
    this.divider.style.left = `${splitPx}px`;

    // Clip canvasBefore in its own bounding box so letterboxed/pillarboxed images stay aligned
    const canvasRect = (this.isDragging && this._cachedCanvasRect)
      ? this._cachedCanvasRect
      : ((this.canvasBefore && typeof this.canvasBefore.getBoundingClientRect === 'function')
        ? this.canvasBefore.getBoundingClientRect()
        : rect);

    let pct;
    if (canvasRect && canvasRect.width > 0) {
      const splitViewportX = rect.left + splitPx;
      pct = Math.max(0, Math.min(100, ((splitViewportX - canvasRect.left) / canvasRect.width) * 100));
    } else {
      pct = this.position * 100;
    }

    this.canvasBefore.style.clipPath = `polygon(0 0, ${pct}% 0, ${pct}% 100%, 0 100%)`;
  }

  renderBefore(imageData) {
    this.ctxBefore.putImageData(imageData, 0, 0);
  }

  renderAfter(imageData) {
    this.ctxAfter.putImageData(imageData, 0, 0);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SplitSlider };
}
