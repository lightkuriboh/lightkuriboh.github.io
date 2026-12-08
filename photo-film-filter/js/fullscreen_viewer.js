/**
 * Modular Full-Screen Photo Inspection Viewer (Zoom, Pan, Pinch, Keyboard)
 */
(function (root) {
  'use strict';

  class FullScreenViewer {
    constructor({ onOpenInEditor = null, onDownload = null } = {}) {
      this.onOpenInEditor = onOpenInEditor;
      this.onDownload = onDownload;
      this.state = {
        active: false,
        scale: 1.0,
        minScale: 0.8,
        maxScale: 6.0,
        panX: 0,
        panY: 0,
        isDragging: false,
        startX: 0,
        startY: 0,
        currentEntry: null,
        currentImageUrl: null,
        lastTouchDist: 0,
      };
      this._initialized = false;
    }

    init() {
      if (this._initialized || typeof document === 'undefined') return;
      const viewer = document.getElementById('fullScreenViewer');
      if (!viewer) return;
      this._initialized = true;

      const btnBack = document.getElementById('btnFullScreenBack');
      if (btnBack) btnBack.addEventListener('click', () => this.close());

      const btnClose = document.getElementById('btnCloseFullScreen');
      if (btnClose) btnClose.addEventListener('click', () => this.close());

      const btnZoomIn = document.getElementById('btnFsZoomIn');
      if (btnZoomIn) btnZoomIn.addEventListener('click', () => this.zoomBy(1.25));

      const btnZoomOut = document.getElementById('btnFsZoomOut');
      if (btnZoomOut) btnZoomOut.addEventListener('click', () => this.zoomBy(0.8));

      const btnReset = document.getElementById('btnFsResetZoom');
      if (btnReset) btnReset.addEventListener('click', () => this.resetZoom());

      const btnOpenEditor = document.getElementById('btnFsOpenEditor');
      if (btnOpenEditor) {
        btnOpenEditor.addEventListener('click', () => {
          if (this.state.currentEntry) {
            if (typeof this.onOpenInEditor === 'function') {
              this.onOpenInEditor(this.state.currentEntry);
            }
            this.close(true);
          }
        });
      }

      const btnDownload = document.getElementById('btnFsDownload');
      if (btnDownload) {
        btnDownload.addEventListener('click', async () => {
          if (this.state.currentImageUrl && typeof this.onDownload === 'function') {
            const cleanName = this.state.currentEntry?.filterName
              ? this.state.currentEntry.filterName.replace(/\s+/g, '_')
              : 'photo';
            await this.onDownload(this.state.currentImageUrl, `film_magic_${cleanName}.png`);
          }
        });
      }

      const viewport = document.getElementById('fsViewport');
      if (!viewport) return;

      // Mouse wheel zooming centered at cursor
      viewport.addEventListener('wheel', (e) => {
        if (!this.state.active) return;
        e.preventDefault();
        const rect = viewport.getBoundingClientRect
          ? viewport.getBoundingClientRect()
          : { left: 0, top: 0, width: 800, height: 600 };
        const cursorX = e.clientX - rect.left - rect.width / 2;
        const cursorY = e.clientY - rect.top - rect.height / 2;
        const delta = e.deltaY < 0 ? 1.15 : 0.87;
        this.setScale(this.state.scale * delta, cursorX, cursorY);
      }, { passive: false });

      // Pointer events for smooth drag/pan
      viewport.addEventListener('pointerdown', (e) => {
        if (!this.state.active || (e.button !== undefined && e.button !== 0)) return;
        this.state.isDragging = true;
        this.state.startX = e.clientX - this.state.panX;
        this.state.startY = e.clientY - this.state.panY;
        if (viewport.classList) viewport.classList.add('is-panning');
        try { if (viewport.setPointerCapture) viewport.setPointerCapture(e.pointerId); } catch (_) {}
      });

      viewport.addEventListener('pointermove', (e) => {
        if (!this.state.isDragging) return;
        this.state.panX = e.clientX - this.state.startX;
        this.state.panY = e.clientY - this.state.startY;
        this.applyTransform(false);
      });

      const stopDragging = (e) => {
        if (!this.state.isDragging) return;
        this.state.isDragging = false;
        if (viewport.classList) viewport.classList.remove('is-panning');
        try { if (e && e.pointerId && viewport.releasePointerCapture) viewport.releasePointerCapture(e.pointerId); } catch (_) {}
      };

      viewport.addEventListener('pointerup', stopDragging);
      viewport.addEventListener('pointercancel', stopDragging);

      // Double-click to zoom in/out
      viewport.addEventListener('dblclick', (e) => {
        if (!this.state.active) return;
        e.preventDefault();
        if (this.state.scale > 1.2) {
          this.resetZoom();
        } else {
          const rect = viewport.getBoundingClientRect
            ? viewport.getBoundingClientRect()
            : { left: 0, top: 0, width: 800, height: 600 };
          const focalX = e.clientX - rect.left - rect.width / 2;
          const focalY = e.clientY - rect.top - rect.height / 2;
          this.setScale(2.5, focalX, focalY, true);
        }
      });

      // Touch pinch gesture for mobile browsers
      viewport.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches.length === 2) {
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          this.state.lastTouchDist = Math.hypot(dx, dy);
        }
      }, { passive: true });

      viewport.addEventListener('touchmove', (e) => {
        if (e.touches && e.touches.length === 2) {
          e.preventDefault();
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          const dist = Math.hypot(dx, dy);
          if (this.state.lastTouchDist > 0) {
            const ratio = dist / this.state.lastTouchDist;
            const rect = viewport.getBoundingClientRect
              ? viewport.getBoundingClientRect()
              : { left: 0, top: 0, width: 800, height: 600 };
            const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left - rect.width / 2;
            const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top - rect.height / 2;
            this.setScale(this.state.scale * ratio, midX, midY);
          }
          this.state.lastTouchDist = dist;
        }
      }, { passive: false });

      viewport.addEventListener('touchend', (e) => {
        if (!e.touches || e.touches.length < 2) {
          this.state.lastTouchDist = 0;
        }
      }, { passive: true });

      if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('keydown', (e) => {
          if (!this.state.active) return;
          if (e.key === 'Escape') {
            this.close();
          } else if (e.key === '+' || e.key === '=') {
            this.zoomBy(1.25);
          } else if (e.key === '-' || e.key === '_') {
            this.zoomBy(0.8);
          } else if (e.key === '0') {
            this.resetZoom();
          }
        });
      }
    }

    open(entry, imageUrl) {
      if (typeof document === 'undefined') return;
      const viewer = document.getElementById('fullScreenViewer');
      const img = document.getElementById('fsImage');
      const title = document.getElementById('fsPhotoTitle');
      const meta = document.getElementById('fsPhotoMeta');
      const modal = document.getElementById('libraryModal');

      if (!viewer || !img) return;

      this.state.active = true;
      this.state.currentEntry = entry;
      this.state.currentImageUrl = imageUrl;

      img.src = imageUrl;
      if (title) title.textContent = entry.filterName || 'Film Photo';
      if (meta) {
        const date = new Date(entry.createdAt);
        const dateStr = !isNaN(date.getTime()) ? `${date.getMonth() + 1}/${date.getDate()}` : '';
        meta.textContent = `${entry.width} × ${entry.height} • ${entry.filterCategory || 'Film'} ${dateStr ? '• ' + dateStr : ''}`;
      }

      if (modal) modal.style.display = 'none';
      viewer.style.display = 'flex';

      this.resetZoom();
    }

    close(skipRestoreLibrary = false) {
      if (typeof document !== 'undefined') {
        const viewer = document.getElementById('fullScreenViewer');
        const modal = document.getElementById('libraryModal');
        if (viewer) viewer.style.display = 'none';
        if (!skipRestoreLibrary && modal) {
          modal.style.display = 'flex';
        }
      }
      this.state.active = false;
      this.resetZoom();
    }

    setScale(newScale, focalX = 0, focalY = 0, smooth = false) {
      const clampedScale = Math.max(this.state.minScale, Math.min(this.state.maxScale, newScale));
      const factor = clampedScale / this.state.scale;

      this.state.panX = focalX - (focalX - this.state.panX) * factor;
      this.state.panY = focalY - (focalY - this.state.panY) * factor;
      this.state.scale = clampedScale;

      this.applyTransform(smooth);
    }

    zoomBy(factor) {
      this.setScale(this.state.scale * factor, 0, 0, true);
    }

    resetZoom() {
      this.state.scale = 1.0;
      this.state.panX = 0;
      this.state.panY = 0;
      this.applyTransform(true);
    }

    applyTransform(smooth = false) {
      if (typeof document === 'undefined') return;
      const container = document.getElementById('fsImageContainer');
      const badge = document.getElementById('fsZoomBadge');
      const viewport = document.getElementById('fsViewport');
      const resetBtn = document.getElementById('btnFsResetZoom');

      if (container) {
        if (smooth && container.classList) {
          container.classList.add('smooth-transition');
          setTimeout(() => container.classList && container.classList.remove('smooth-transition'), 260);
        }
        container.style.transform = `translate(${this.state.panX}px, ${this.state.panY}px) scale(${this.state.scale})`;
      }

      if (badge) {
        badge.textContent = `${this.state.scale.toFixed(1)}x`;
      }

      if (viewport && viewport.classList) {
        if (this.state.scale > 1.05) {
          viewport.classList.add('can-pan');
        } else {
          viewport.classList.remove('can-pan');
        }
      }

      if (resetBtn && resetBtn.classList) {
        if (this.state.scale > 1.05 || Math.abs(this.state.panX) > 5 || Math.abs(this.state.panY) > 5) {
          resetBtn.classList.add('is-active');
        } else {
          resetBtn.classList.remove('is-active');
        }
      }
    }
  }

  if (root) {
    root.FullScreenViewer = FullScreenViewer;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FullScreenViewer };
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
