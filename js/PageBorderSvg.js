class PageBorderSvg {

  async run(env) {
      if (!env || !env.container) {
        throw new Error('[PageBorderSvg] run() requires an environment object with a valid container.');
      }
      this.env = env;
      const targetElement = env.container;

      this.state = {
        style: 'ornate',
        width: 896,
        height: 1200,
        pageNumber: '18',
        showParchment: true,
        showAgingStains: true,
        showPaperGrain: true,
        handInkedFilter: true,
        agingIntensity: 0.75,
        showSampleContent: true,
        showGuideGrid: false,
        fitToViewport: true,
        responsiveHtmlMode: false
      };

      this.borderController = null;
      this.controlsDialog = null;
      this.stageEl = null;
      this.pageHostEl = null;
      this.sampleContentEl = null;
      this.statusEl = null;

      this._handleResize = () => this._applyViewportScale();
      window.addEventListener('resize', this._handleResize);

      applyCss(`
        .vpb-studio {
          position: relative;
          width: 100%;
          min-height: 100vh;
          background: radial-gradient(circle at 50% 35%, #232733 0%, #14171f 100%);
          color: #e2e8f0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px;
          box-sizing: border-box;
          overflow: auto;
        }
        .vpb-stage {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          min-height: calc(100vh - 48px);
        }
        .vpb-page-wrapper {
          transform-origin: center center;
          transition: transform 0.16s ease-out;
        }
        .vpb-page-frame {
          position: relative;
          box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 245, 220, 0.08);
          background: transparent;
          overflow: hidden;
        }
        .vpb-page-frame.is-responsive {
          resize: both;
          overflow: auto;
          min-width: 340px;
          min-height: 440px;
          max-width: 92vw;
          max-height: 88vh;
        }
        .vpb-inner-content {
          position: relative;
          z-index: 2;
          width: 100%;
          height: 100%;
          box-sizing: border-box;
          padding: 108px 118px 104px 118px;
          display: flex;
          flex-direction: column;
          gap: 26px;
          font-family: Georgia, "Palatino Linotype", "Book Antiqua", serif;
          color: #2c2015;
        }
        .vpb-page-frame.is-responsive .vpb-inner-content {
          padding: 9.5% 11.5% 9% 11.5%;
        }
        .vpb-art-window {
          flex: 1 1 62%;
          border: 2px solid rgba(76, 57, 41, 0.72);
          border-radius: 42px;
          background: linear-gradient(180deg, rgba(247, 238, 214, 0.45) 0%, rgba(235, 220, 188, 0.32) 100%);
          box-shadow: inset 0 2px 14px rgba(76, 57, 41, 0.12);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px;
          text-align: center;
          color: #6b5640;
        }
        .vpb-art-window-title {
          font-size: 20px;
          font-style: italic;
          margin-bottom: 8px;
        }
        .vpb-art-window-sub {
          font-size: 13px;
          font-family: system-ui, -apple-system, sans-serif;
          opacity: 0.8;
          max-width: 340px;
          line-height: 1.45;
        }
        .vpb-story-block {
          flex: 0 0 auto;
          padding: 0 12px;
        }
        .vpb-story-block h2 {
          margin: 0 0 12px 0;
          font-size: 32px;
          font-weight: 600;
          text-align: center;
          color: #2b1f14;
        }
        .vpb-story-block p {
          margin: 0 0 10px 0;
          font-size: 20px;
          line-height: 1.5;
          color: #35271a;
        }
        .vpb-ctrl-panel {
          display: flex;
          flex-direction: column;
          gap: 10px;
          font-size: 12px;
          color: #d6dde6;
        }
        .vpb-ctrl-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .vpb-ctrl-row label {
          color: #b8c2d0;
          font-weight: 500;
        }
        .vpb-ctrl-grid2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6px;
        }
        .vpb-input, .vpb-select {
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 5px;
          color: #f1f5f9;
          padding: 4px 7px;
          font-size: 12px;
          width: 100%;
          box-sizing: border-box;
        }
        .vpb-section-hdr {
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #8895a7;
          margin-top: 4px;
          padding-top: 8px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }
        .vpb-section-hdr:first-child {
          margin-top: 0;
          padding-top: 0;
          border-top: none;
        }
        .vpb-check {
          display: flex;
          align-items: center;
          gap: 7px;
          cursor: pointer;
          user-select: none;
          color: #d6dde6;
        }
        .vpb-btn {
          background: #2f5fb8;
          color: #ffffff;
          border: none;
          border-radius: 5px;
          padding: 6px 10px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.15s;
        }
        .vpb-btn:hover { background: #3c71d4; }
        .vpb-btn-secondary {
          background: rgba(255, 255, 255, 0.1);
          color: #e2e8f0;
        }
        .vpb-btn-secondary:hover { background: rgba(255, 255, 255, 0.18); }
        .vpb-status {
          font-size: 11px;
          color: #93c5fd;
          min-height: 15px;
          margin-top: 2px;
        }
      `, 'PageBorderSvg-styles');

      targetElement.innerHTML = '';
      targetElement.classList.add('vpb-studio');

      this.stageEl = makeElement('div', { className: 'vpb-stage' });
      this.pageWrapperEl = makeElement('div', { className: 'vpb-page-wrapper' });
      this.pageHostEl = makeElement('div', {
        className: 'vpb-page-frame',
        style: { width: `${this.state.width}px`, height: `${this.state.height}px` }
      });

      this.sampleContentEl = makeElement('div', { className: 'vpb-inner-content' }, [
        ['div', { className: 'vpb-art-window' }, [
          ['div', { className: 'vpb-art-window-title' }, 'Storybook Illustration & HTML Area'],
          ['div', { className: 'vpb-art-window-sub' }, 'This inner layout sits cleanly inside the SVG border safe margins. Switch border styles or toggle "Sample HTML Content" in the toolbox.']
        ]],
        ['div', { className: 'vpb-story-block' }, [
          ['h2', 'The Clockwork Meadow'],
          ['p', 'Brass cogs and garden vines met quietly around the margin of the page, while honeybees traced dotted loops between blossoms of peach and gold.']
        ]]
      ]);

      this.pageHostEl.appendChild(this.sampleContentEl);
      this.pageWrapperEl.appendChild(this.pageHostEl);
      this.stageEl.appendChild(this.pageWrapperEl);
      targetElement.appendChild(this.stageEl);

      this.borderController = VintagePageBorder.decorate(this.pageHostEl, {
        ...this.state,
        responsive: this.state.responsiveHtmlMode
      });

      this._buildControlsDialog();
      this._applyViewportScale();
    }

  _buildControlsDialog() {
      const s = this.state;
      this._isAnimating = false;

      const styleSelect = makeElement('select', {
        className: 'vpb-select',
        onchange: (e) => {
          this.state.style = e.target.value;
          this._syncView();
        }
      }, VintagePageBorder.STYLES.map((st) => ['option', { value: st.id, selected: st.id === s.style }, st.label]));

      const animateBtn = makeElement('button', {
        className: 'vpb-btn',
        style: {
          background: 'linear-gradient(135deg, #c28538 0%, #9f6321 100%)',
          color: '#fff8e8',
          letterSpacing: '0.01em'
        },
        onclick: () => {
          if (!this.borderController) return;
          if (this._isAnimating) {
            this.borderController.stopAnimation();
            return;
          }
          this._isAnimating = true;
          animateBtn.textContent = '⏹ Stop Animation';
          if (this.statusEl) this.statusEl.textContent = 'Bees buzzing & vines swaying…';
          this.borderController.playAnimation({
            duration: 4800,
            onComplete: () => {
              this._isAnimating = false;
              animateBtn.textContent = '✨ Animate Bees & Vines (5s)';
              if (this.statusEl) this.statusEl.textContent = 'Animation settled cleanly back to rest.';
            }
          });
        }
      }, '✨ Animate Bees & Vines (5s)');
      this._animateBtn = animateBtn;

      const presetSelect = makeElement('select', {
        className: 'vpb-select',
        onchange: (e) => {
          const val = e.target.value;
          if (val === 'ref') {
            this.state.width = 896;
            this.state.height = 1200;
            this.state.responsiveHtmlMode = false;
          } else if (val === 'letter') {
            this.state.width = 816;
            this.state.height = 1056;
            this.state.responsiveHtmlMode = false;
          } else if (val === 'landscape') {
            this.state.width = 1080;
            this.state.height = 760;
            this.state.responsiveHtmlMode = false;
          } else if (val === 'responsive') {
            this.state.responsiveHtmlMode = true;
            this.state.fitToViewport = false;
          }
          widthInput.value = this.state.width;
          heightInput.value = this.state.height;
          fitCheckbox.checked = this.state.fitToViewport;
          this._syncView();
        }
      }, [
        ['option', { value: 'ref' }, 'Reference Match (896 × 1200)'],
        ['option', { value: 'letter' }, 'US Letter (816 × 1056)'],
        ['option', { value: 'landscape' }, 'Wide Storybook (1080 × 760)'],
        ['option', { value: 'responsive' }, 'Resizable HTML Box (Drag Corner)']
      ]);

      const widthInput = makeElement('input', {
        className: 'vpb-input',
        type: 'number',
        min: 340,
        max: 2400,
        step: 8,
        value: s.width,
        onchange: () => {
          this.state.width = Math.max(340, Number(widthInput.value) || 896);
          this.state.responsiveHtmlMode = false;
          this._syncView();
        }
      });

      const heightInput = makeElement('input', {
        className: 'vpb-input',
        type: 'number',
        min: 440,
        max: 3200,
        step: 8,
        value: s.height,
        onchange: () => {
          this.state.height = Math.max(440, Number(heightInput.value) || 1200);
          this.state.responsiveHtmlMode = false;
          this._syncView();
        }
      });

      const pageNumInput = makeElement('input', {
        className: 'vpb-input',
        type: 'text',
        value: s.pageNumber,
        placeholder: '(blank to hide)',
        oninput: () => {
          this.state.pageNumber = pageNumInput.value;
          if (this.borderController) {
            this.borderController.setPageNumber(this.state.pageNumber);
          }
          if (this.statusEl) {
            this.statusEl.textContent = this.state.pageNumber
              ? `Page number swapped live → "${this.state.pageNumber}"`
              : 'Page number cleared';
          }
        }
      });

      const agingRange = makeElement('input', {
        type: 'range',
        min: 0,
        max: 1,
        step: 0.05,
        value: s.agingIntensity,
        style: { width: '100%' },
        oninput: () => {
          this.state.agingIntensity = Number(agingRange.value);
          this._syncView();
        }
      });

      const makeToggle = (label, key) => {
        const cb = makeElement('input', {
          type: 'checkbox',
          checked: Boolean(this.state[key]),
          onchange: () => {
            this.state[key] = cb.checked;
            this._syncView();
          }
        });
        return {
          checkbox: cb,
          node: makeElement('label', { className: 'vpb-check' }, cb, label)
        };
      };

      const parchmentToggle = makeToggle('Parchment Paper Fill', 'showParchment');
      const stainsToggle = makeToggle('Aged Edge Stains', 'showAgingStains');
      const grainToggle = makeToggle('Paper Grain Texture', 'showPaperGrain');
      const inkToggle = makeToggle('Hand-Inked Subtle Wobble', 'handInkedFilter');
      const contentToggle = makeToggle('Sample HTML Content', 'showSampleContent');
      const gridToggle = makeToggle('100px Coordinate Grid', 'showGuideGrid');
      const fitToggle = makeToggle('Fit Page to Viewport', 'fitToViewport');
      const fitCheckbox = fitToggle.checkbox;

      this.statusEl = makeElement('div', { className: 'vpb-status' }, 'Ready (896 × 1200 reference grid)');

      const panel = makeElement('div', { className: 'vpb-ctrl-panel' },
        makeElement('div', { className: 'vpb-section-hdr' }, 'Border Style & Flourish'),
        styleSelect,
        animateBtn,

        makeElement('div', { className: 'vpb-section-hdr' }, 'Geometry & Dimensions'),
        presetSelect,
        makeElement('div', { className: 'vpb-ctrl-grid2' },
          makeElement('div', {}, makeElement('label', { style: { fontSize: '10px', color: '#8895a7' } }, 'Width (px)'), widthInput),
          makeElement('div', {}, makeElement('label', { style: { fontSize: '10px', color: '#8895a7' } }, 'Height (px)'), heightInput)
        ),
        makeElement('div', { className: 'vpb-ctrl-row' },
          makeElement('label', { style: { whiteSpace: 'nowrap' } }, 'Page Number:'),
          makeElement('div', { style: { width: '110px' } }, pageNumInput)
        ),

        makeElement('div', { className: 'vpb-section-hdr' }, 'Old-Timey Look'),
        parchmentToggle.node,
        stainsToggle.node,
        grainToggle.node,
        inkToggle.node,
        makeElement('div', {},
          makeElement('label', { style: { fontSize: '11px', color: '#b8c2d0', display: 'block', marginBottom: '2px' } }, 'Aging Intensity'),
          agingRange
        ),

        makeElement('div', { className: 'vpb-section-hdr' }, 'Preview'),
        contentToggle.node,
        fitToggle.node,
        gridToggle.node,

        makeElement('div', { className: 'vpb-section-hdr' }, 'Export for HTML Page'),
        makeElement('div', { className: 'vpb-ctrl-grid2' },
          makeElement('button', {
            className: 'vpb-btn',
            onclick: () => this._copySvg()
          }, 'Copy SVG'),
          makeElement('button', {
            className: 'vpb-btn vpb-btn-secondary',
            onclick: () => this._downloadSvg()
          }, 'Download .svg')
        ),
        makeElement('button', {
          className: 'vpb-btn vpb-btn-secondary',
          onclick: () => this._copyStandaloneHtml()
        }, 'Copy Full HTML Page Snippet'),
        this.statusEl
      );

      this.controlsDialog = UITools.makeDialog({
        env: this.env,
        title: 'Page Border Controls',
        size: [276, 'auto'],
        position: [18, 18],
        contentElement: panel,
        allowMaximize: false
      });
    }

  _syncView() {
        const s = this.state;
        this._isAnimating = false;
        if (this._animateBtn) {
          this._animateBtn.textContent = '✨ Animate Border (5s)';
        }

        this.pageHostEl.classList.toggle('is-responsive', s.responsiveHtmlMode);

        if (!s.responsiveHtmlMode) {
          this.pageHostEl.style.width = `${s.width}px`;
          this.pageHostEl.style.height = `${s.height}px`;
        }

        this.sampleContentEl.style.display = s.showSampleContent ? 'flex' : 'none';

        this.borderController.update({
          style: s.style,
          width: s.width,
          height: s.height,
          pageNumber: s.pageNumber,
          showParchment: s.showParchment,
          showAgingStains: s.showAgingStains,
          showPaperGrain: s.showPaperGrain,
          handInkedFilter: s.handInkedFilter,
          agingIntensity: s.agingIntensity,
          showGuideGrid: s.showGuideGrid,
          responsive: s.responsiveHtmlMode
        });

        if (!s.responsiveHtmlMode && this.sampleContentEl) {
          const insets = this.borderController.getSafeContentInsets();
          this.sampleContentEl.style.padding = `${insets.top + 10}px ${insets.right + 14}px ${insets.bottom + 10}px ${insets.left + 14}px`;
        }

        this._applyViewportScale();
        if (this.statusEl) {
          const styleLabels = {
            ornate: 'Style 1',
            delicate: 'Style 2',
            circuit: 'Style 3',
            astrolabe: 'Style 4',
            nautical: 'Style 5'
          };
          const styleLabel = styleLabels[s.style] || 'Style 1';
          this.statusEl.textContent = s.responsiveHtmlMode
            ? `${styleLabel} — drag bottom-right corner to resize`
            : `${styleLabel} rendered (${s.width} × ${s.height})`;
        }
      }
  _applyViewportScale() {
    if (!this.pageWrapperEl || !this.stageEl) return;
    if (!this.state.fitToViewport || this.state.responsiveHtmlMode) {
      this.pageWrapperEl.style.transform = 'scale(1)';
      return;
    }
    const availW = Math.max(320, window.innerWidth - 64);
    const availH = Math.max(320, window.innerHeight - 64);
    const scale = Math.min(1, availW / this.state.width, availH / this.state.height);
    this.pageWrapperEl.style.transform = `scale(${scale.toFixed(4)})`;
  }

  _getCurrentRenderDimensions() {
    if (this.state.responsiveHtmlMode && this.pageHostEl) {
      return {
        width: Math.round(this.pageHostEl.clientWidth) || this.state.width,
        height: Math.round(this.pageHostEl.clientHeight) || this.state.height
      };
    }
    return { width: this.state.width, height: this.state.height };
  }

  async _copySvg() {
    const dims = this._getCurrentRenderDimensions();
    const svg = VintagePageBorder.toSvgString({ ...this.state, ...dims });
    try {
      await navigator.clipboard.writeText(svg);
      if (this.statusEl) this.statusEl.textContent = `Copied SVG (${(svg.length / 1024).toFixed(1)} KB)`;
    } catch (err) {
      if (this.statusEl) this.statusEl.textContent = 'Clipboard blocked — use Download .svg';
    }
  }

  _downloadSvg() {
    const dims = this._getCurrentRenderDimensions();
    const svg = VintagePageBorder.toSvgString({ ...this.state, ...dims });
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vintage-page-border-${dims.width}x${dims.height}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (this.statusEl) this.statusEl.textContent = `Downloaded ${a.download}`;
  }

  async _copyStandaloneHtml() {
    const dims = this._getCurrentRenderDimensions();
    const html = VintagePageBorder.createStandaloneHtml({ ...this.state, ...dims });
    try {
      await navigator.clipboard.writeText(html);
      if (this.statusEl) this.statusEl.textContent = 'Copied full standalone HTML page!';
    } catch (err) {
      if (this.statusEl) this.statusEl.textContent = 'Clipboard blocked by browser permissions.';
    }
  }

  destroy() {
    window.removeEventListener('resize', this._handleResize);
    if (this.borderController) {
      this.borderController.destroy();
      this.borderController = null;
    }
    if (this.controlsDialog && typeof this.controlsDialog.close === 'function') {
      this.controlsDialog.close();
      this.controlsDialog = null;
    }
  }
}

globalThis.PageBorderSvg = PageBorderSvg;
if (typeof module !== 'undefined' && module.exports) module.exports = PageBorderSvg;