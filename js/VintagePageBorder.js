/**
 * VintagePageBorder
 * Procedural SVG generator & HTML page frame decorator for an antique
 * botanical-and-gear storybook border (modeled on the 896x1200 reference grid).
 *
 * Works both as:
 *  1. Standalone SVG output (createSvgElement / toSvgString)
 *  2. Responsive HTML page frame (VintagePageBorder.decorate(el, opts))
 */
class VintagePageBorder {
  static get REF_WIDTH() { return 896; }
  static get REF_HEIGHT() { return 1200; }

  static get DEFAULT_OPTIONS() {
      return {
        style: 'ornate', // 'ornate' | 'delicate'
        width: 896,
        height: 1200,
        pageNumber: '18',
        showParchment: true,
        showAgingStains: true,
        showPaperGrain: true,
        handInkedFilter: true,
        agingIntensity: 0.75,
        cornerScale: 'auto', // 'auto' or explicit number (e.g. 1.0)
        showGuideGrid: false,
        palette: {
          ink: '#4c3929',
          inkSoft: '#614a35',
          paperCenter: '#fdf8ea',
          paperMid: '#f7ecd3',
          paperEdge: '#ead7b2',
          stain: '#cfa76b',
          ruleFill: '#dfc085',
          stem: '#979b60',
          leaf: '#b6bb78',
          leafHighlight: '#cdd193',
          leafVein: '#5d603a',
          coral: '#e69b7c',
          coralDark: '#d07d5e',
          goldFlower: '#ecd079',
          goldDark: '#d4a649',
          lilac: '#cbb0ad',
          rose: '#d9a49c',
          terracotta: '#d99b88',
          centerGold: '#e7b552',
          brass: '#d59d58',
          brassLight: '#e6ba7d',
          brassShade: '#b77f3e',
          gearTan: '#d8b48c',
          gearPewter: '#bdb7ab',
          beeYellow: '#ecc258',
          beeWing: '#faf6eb',
          pageNum: '#302217'
        }
      };
    }
  static _uidCounter = 0;

  static _nextPrefix() {
    VintagePageBorder._uidCounter += 1;
    return `vpb_${VintagePageBorder._uidCounter}_`;
  }

  static _mergeOptions(opts = {}) {
    const d = VintagePageBorder.DEFAULT_OPTIONS;
    return {
      ...d,
      ...opts,
      palette: { ...d.palette, ...(opts.palette || {}) }
    };
  }

  static _fmt(n) {
    return Number(n).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
  }

  // ---------------------------------------------------------------------------
  // Parametric SVG Path & Motif Builders (returning SVG markup strings)
  // ---------------------------------------------------------------------------

  static _buildGearPath(cx, cy, teeth, outerR, rootR, angleOffsetDeg = 0) {
    const f = VintagePageBorder._fmt;
    const step = (Math.PI * 2) / teeth;
    const offset = (angleOffsetDeg * Math.PI) / 180;
    const pts = [];

    for (let i = 0; i < teeth; i++) {
      const a0 = offset + i * step;
      const a1 = a0 + step * 0.22;
      const a2 = a0 + step * 0.32;
      const a3 = a0 + step * 0.68;
      const a4 = a0 + step * 0.78;
      const a5 = a0 + step;

      const p0x = cx + Math.cos(a0) * rootR;
      const p0y = cy + Math.sin(a0) * rootR;
      const p1x = cx + Math.cos(a1) * rootR;
      const p1y = cy + Math.sin(a1) * rootR;
      const p2x = cx + Math.cos(a2) * outerR;
      const p2y = cy + Math.sin(a2) * outerR;
      const p3x = cx + Math.cos(a3) * outerR;
      const p3y = cy + Math.sin(a3) * outerR;
      const p4x = cx + Math.cos(a4) * rootR;
      const p4y = cy + Math.sin(a4) * rootR;
      const p5x = cx + Math.cos(a5) * rootR;
      const p5y = cy + Math.sin(a5) * rootR;

      if (i === 0) {
        pts.push(`M ${f(p0x)} ${f(p0y)}`);
      }
      pts.push(`A ${f(rootR)} ${f(rootR)} 0 0 1 ${f(p1x)} ${f(p1y)}`);
      pts.push(`L ${f(p2x)} ${f(p2y)}`);
      pts.push(`A ${f(outerR)} ${f(outerR)} 0 0 1 ${f(p3x)} ${f(p3y)}`);
      pts.push(`L ${f(p4x)} ${f(p4y)}`);
      pts.push(`A ${f(rootR)} ${f(rootR)} 0 0 1 ${f(p5x)} ${f(p5y)}`);
    }
    pts.push('Z');
    return pts.join(' ');
  }

  static _buildCircleSubpath(cx, cy, r) {
    const f = VintagePageBorder._fmt;
    return `M ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 0 ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 0 ${f(cx + r)} ${f(cy)} Z`;
  }

  static _buildSpokeCutoutPath(cx, cy, innerR, outerR, startDeg, endDeg) {
    const f = VintagePageBorder._fmt;
    const a1 = (startDeg * Math.PI) / 180;
    const a2 = (endDeg * Math.PI) / 180;
    const x1 = cx + Math.cos(a1) * outerR;
    const y1 = cy + Math.sin(a1) * outerR;
    const x2 = cx + Math.cos(a2) * outerR;
    const y2 = cy + Math.sin(a2) * outerR;
    const x3 = cx + Math.cos(a2) * innerR;
    const y3 = cy + Math.sin(a2) * innerR;
    const x4 = cx + Math.cos(a1) * innerR;
    const y4 = cy + Math.sin(a1) * innerR;
    const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;

    return [
      `M ${f(x1)} ${f(y1)}`,
      `A ${f(outerR)} ${f(outerR)} 0 ${largeArc} 1 ${f(x2)} ${f(y2)}`,
      `L ${f(x3)} ${f(y3)}`,
      `A ${f(innerR)} ${f(innerR)} 0 ${largeArc} 0 ${f(x4)} ${f(y4)}`,
      'Z'
    ].join(' ');
  }

  static _drawSpokedGear(cx, cy, cfg, pal, prefix = '') {
      const {
        teeth = 10,
        outerR = 37,
        rootR = 28.5,
        rimInnerR = 21.5,
        hubR = 11,
        holeR = 5.4,
        angle = 12,
        spokeOffset = 38,
        fill = prefix ? `url(#${prefix}brassGrad)` : pal.brass,
        light = pal.brassLight,
        strokeWidth = 1.6,
        animSpeed = 1
      } = cfg;

      const outerPath = VintagePageBorder._buildGearPath(cx, cy, teeth, outerR, rootR, angle);
      const cutouts = [];
      const spokeCount = 4;
      const sector = 360 / spokeCount;
      const halfGap = 27;

      for (let i = 0; i < spokeCount; i++) {
        const mid = spokeOffset + i * sector + sector / 2;
        cutouts.push(
          VintagePageBorder._buildSpokeCutoutPath(cx, cy, hubR + 1.2, rimInnerR, mid - halfGap, mid + halfGap)
        );
      }
      const centerHole = VintagePageBorder._buildCircleSubpath(cx, cy, holeR);
      const fullCompound = [outerPath, ...cutouts, centerHole].join(' ');
      const f = VintagePageBorder._fmt;

      return `
        <g class="vpb-gear-large" data-vpb-anim="gear" data-vpb-cx="${f(cx)}" data-vpb-cy="${f(cy)}" data-vpb-speed="${f(animSpeed)}">
          <path d="${fullCompound}" fill="${fill}" fill-rule="evenodd" stroke="${pal.ink}" stroke-width="${strokeWidth}" stroke-linejoin="round" />
          <circle cx="${f(cx)}" cy="${f(cy)}" r="${f((rootR + rimInnerR) / 2)}" fill="none" stroke="${light}" stroke-width="2.1" opacity="0.62" />
          <circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rimInnerR + 2.4)}" fill="none" stroke="${pal.ink}" stroke-width="0.9" opacity="0.45" />
          <circle cx="${f(cx)}" cy="${f(cy)}" r="${f(hubR - 1.2)}" fill="none" stroke="${light}" stroke-width="1.35" opacity="0.65" />
        </g>
      `;
    }

  static _drawSimpleGear(cx, cy, cfg, pal, prefix = '') {
      const {
        teeth = 8,
        outerR = 14,
        rootR = 10.5,
        holeR = 5,
        angle = 22.5,
        fill = prefix ? `url(#${prefix}pewterGrad)` : pal.gearPewter,
        strokeWidth = 1.35,
        animSpeed = -1.25
      } = cfg;
      const outerPath = VintagePageBorder._buildGearPath(cx, cy, teeth, outerR, rootR, angle);
      const holePath = VintagePageBorder._buildCircleSubpath(cx, cy, holeR);
      const f = VintagePageBorder._fmt;

      return `
        <g class="vpb-gear-small" data-vpb-anim="gear" data-vpb-cx="${f(cx)}" data-vpb-cy="${f(cy)}" data-vpb-speed="${f(animSpeed)}">
          <path d="${outerPath} ${holePath}" fill="${fill}" fill-rule="evenodd" stroke="${pal.ink}" stroke-width="${strokeWidth}" stroke-linejoin="round" />
          <circle cx="${f(cx)}" cy="${f(cy)}" r="${f((rootR + holeR) / 2)}" fill="none" stroke="#fff8e8" stroke-width="1.0" opacity="0.42" />
          <circle cx="${f(cx)}" cy="${f(cy)}" r="${f(holeR + 1.8)}" fill="none" stroke="${pal.ink}" stroke-width="0.7" opacity="0.35" />
        </g>
      `;
    }

  static _drawFlower(cx, cy, radius, fill, pal, rotDeg = 0, petalCount = 5) {
      const f = VintagePageBorder._fmt;
      const petals = [];
      const highlights = [];
      const creases = [];
      const step = 360 / petalCount;

      for (let i = 0; i < petalCount; i++) {
        const a = rotDeg + i * step;
        const pLen = radius * (i % 2 === 0 ? 1.03 : 0.96);
        const pW = radius * 0.67;
        petals.push(
          `<path d="M 0 0 C ${f(-pW * 0.92)} ${f(-pLen * 0.36)}, ${f(-pW * 1.05)} ${f(-pLen * 1.05)}, 0 ${f(-pLen)} C ${f(pW * 1.05)} ${f(-pLen * 1.05)}, ${f(pW * 0.92)} ${f(-pLen * 0.36)}, 0 0 Z" transform="rotate(${f(a)})" fill="${fill}" stroke="${pal.ink}" stroke-width="1.25" stroke-linejoin="round" />`
        );
        highlights.push(
          `<path d="M 0 ${f(-pLen * 0.16)} C ${f(-pW * 0.42)} ${f(-pLen * 0.44)}, ${f(-pW * 0.36)} ${f(-pLen * 0.80)}, 0 ${f(-pLen * 0.84)} C ${f(pW * 0.36)} ${f(-pLen * 0.80)}, ${f(pW * 0.42)} ${f(-pLen * 0.44)}, 0 ${f(-pLen * 0.16)} Z" transform="rotate(${f(a)})" fill="#fff8e6" opacity="0.28" />`
        );
        creases.push(
          `<path d="M ${f(-pW * 0.12)} ${f(-pLen * 0.24)} Q ${f(-pW * 0.08)} ${f(-pLen * 0.44)} 0 ${f(-pLen * 0.58)} M ${f(pW * 0.12)} ${f(-pLen * 0.24)} Q ${f(pW * 0.08)} ${f(-pLen * 0.42)} 0 ${f(-pLen * 0.52)}" transform="rotate(${f(a)})" fill="none" stroke="${pal.ink}" stroke-width="0.65" opacity="0.38" stroke-linecap="round" />`
        );
      }

      const centerR = Math.max(2.9, radius * 0.29);
      const stamenDots = [];
      for (let i = 0; i < 6; i++) {
        const sa = ((rotDeg + i * 60) * Math.PI) / 180;
        const sx = Math.cos(sa) * (centerR + 1.45);
        const sy = Math.sin(sa) * (centerR + 1.45);
        stamenDots.push(`<circle cx="${f(sx)}" cy="${f(sy)}" r="0.72" fill="${pal.ink}" opacity="0.58" />`);
      }
      const seed = ((cx * 13 + cy * 7) % 97) / 97;

      return `
        <g class="vpb-flower" data-vpb-anim="flower" data-vpb-cx="${f(cx)}" data-vpb-cy="${f(cy)}" data-vpb-seed="${f(seed)}" transform="translate(${f(cx)}, ${f(cy)})">
          ${petals.join('')}
          ${highlights.join('')}
          <circle cx="0" cy="0" r="${f(centerR * 1.72)}" fill="${pal.ink}" opacity="0.09" />
          ${creases.join('')}
          ${stamenDots.join('')}
          <circle cx="0" cy="0" r="${f(centerR)}" fill="${pal.centerGold}" stroke="${pal.ink}" stroke-width="1.15" />
          <circle cx="${f(-centerR * 0.28)}" cy="${f(-centerR * 0.28)}" r="${f(centerR * 0.36)}" fill="#fff8dc" opacity="0.78" />
        </g>
      `;
    }

  static _drawLeaf(x, y, angleDeg, len, width, pal, bend = 0) {
      const f = VintagePageBorder._fmt;
      const stem = Math.min(2.6, len * 0.12);
      const bodyLen = len - stem;
      const tipX = len;
      const tipY = bend;
      const wTop = width * 1.14;
      const wBot = width * 1.05;

      const topCtrl1X = stem + bodyLen * 0.26;
      const topCtrl1Y = -wTop + bend * 0.2;
      const topCtrl2X = stem + bodyLen * 0.72;
      const topCtrl2Y = -wTop * 0.78 + bend * 0.72;

      const botCtrl1X = stem + bodyLen * 0.72;
      const botCtrl1Y = wBot * 0.78 + bend * 0.72;
      const botCtrl2X = stem + bodyLen * 0.26;
      const botCtrl2Y = wBot + bend * 0.2;

      const midX = stem + bodyLen * 0.52;
      const midY = bend * 0.45;
      const veinEndX = stem + bodyLen * 0.84;
      const veinEndY = bend * 0.84;

      const v1x = stem + bodyLen * 0.36;
      const v1y = bend * 0.26;
      const v2x = stem + bodyLen * 0.58;
      const v2y = bend * 0.52;

      const outlineD = `M ${f(stem)} 0 C ${f(topCtrl1X)} ${f(topCtrl1Y)}, ${f(topCtrl2X)} ${f(topCtrl2Y)}, ${f(tipX)} ${f(tipY)} C ${f(botCtrl1X)} ${f(botCtrl1Y)}, ${f(botCtrl2X)} ${f(botCtrl2Y)}, ${f(stem)} 0 Z`;
      const highlightD = `M ${f(stem)} 0 C ${f(topCtrl1X)} ${f(topCtrl1Y)}, ${f(topCtrl2X)} ${f(topCtrl2Y)}, ${f(tipX)} ${f(tipY)} Q ${f(midX)} ${f(midY)}, ${f(stem)} 0 Z`;
      const seed = ((Math.abs(x * 17 + y * 11 + angleDeg)) % 101) / 101;

      return `
        <g class="vpb-leaf" data-vpb-anim="leaf" data-vpb-x="${f(x)}" data-vpb-y="${f(y)}" data-vpb-angle="${f(angleDeg)}" data-vpb-seed="${f(seed)}" transform="translate(${f(x)}, ${f(y)}) rotate(${f(angleDeg)})">
          <line x1="0" y1="0" x2="${f(stem + 0.6)}" y2="0" stroke="${pal.ink}" stroke-width="1.3" stroke-linecap="round" />
          <path d="${outlineD}" fill="${pal.leaf}" stroke="${pal.ink}" stroke-width="1.25" stroke-linejoin="round" />
          <path d="${highlightD}" fill="${pal.leafHighlight}" opacity="0.55" />
          <path d="M ${f(stem + 0.8)} 0 Q ${f(midX)} ${f(midY)}, ${f(veinEndX)} ${f(veinEndY)}"
                fill="none" stroke="${pal.leafVein}" stroke-width="0.88" stroke-linecap="round" opacity="0.82" />
          <path d="M ${f(v1x)} ${f(v1y)} Q ${f(v1x + bodyLen * 0.12)} ${f(v1y - width * 0.42)}, ${f(v1x + bodyLen * 0.2)} ${f(v1y - width * 0.56)}
                   M ${f(v1x)} ${f(v1y)} Q ${f(v1x + bodyLen * 0.12)} ${f(v1y + width * 0.40)}, ${f(v1x + bodyLen * 0.19)} ${f(v1y + width * 0.52)}
                   M ${f(v2x)} ${f(v2y)} Q ${f(v2x + bodyLen * 0.10)} ${f(v2y - width * 0.30)}, ${f(v2x + bodyLen * 0.16)} ${f(v2y - width * 0.40)}
                   M ${f(v2x)} ${f(v2y)} Q ${f(v2x + bodyLen * 0.10)} ${f(v2y + width * 0.30)}, ${f(v2x + bodyLen * 0.16)} ${f(v2y + width * 0.38)}"
                fill="none" stroke="${pal.leafVein}" stroke-width="0.58" stroke-linecap="round" opacity="0.55" />
        </g>
      `;
    }
  static _drawBud(x, y, angleDeg, scale, fill, pal) {
      const f = VintagePageBorder._fmt;
      return `
        <g class="vpb-bud" transform="translate(${f(x)}, ${f(y)}) rotate(${f(angleDeg)}) scale(${f(scale)})">
          <path d="M 0 1 C -6.8 -3.5, -7.2 -13.5, 0 -18.5 C 7.2 -13.5, 6.8 -3.5, 0 1 Z" fill="${fill}" stroke="${pal.ink}" stroke-width="1.25" stroke-linejoin="round" />
          <path d="M -2.2 -2 C -4.6 -7.5, -3.5 -13, -0.5 -16.5 C -1.8 -11, -1.5 -6, -0.5 -2 Z" fill="#fff8de" opacity="0.45" />
          <path d="M -5.8 -2.5 C -4.2 1.2, -1.8 2.2, 0 2.5 C 1.8 2.2, 4.2 1.2, 5.8 -2.5 Q 2.5 -0.2, 0 -4.8 Q -2.5 -0.2, -5.8 -2.5 Z"
                fill="${pal.leaf}" stroke="${pal.ink}" stroke-width="1.1" stroke-linejoin="round" />
        </g>
      `;
    }

  static _drawTulipBud(x, y, angleDeg, scale, pal) {
      const f = VintagePageBorder._fmt;
      return `
        <g class="vpb-tulip-bud" transform="translate(${f(x)}, ${f(y)}) rotate(${f(angleDeg)}) scale(${f(scale)})">
          <path d="M -5.6 0.5 C -9.2 7.5, -8.2 15.2, -3.4 18.2 L 0 13.8 L 3.4 18.2 C 8.2 15.2, 9.2 7.5, 5.6 0.5 Z"
                fill="${pal.goldFlower}" stroke="${pal.ink}" stroke-width="1.25" stroke-linejoin="round" />
          <path d="M -2.5 2 C -4.2 7, -4.0 12, -2.0 15.2" fill="none" stroke="#fff7db" stroke-width="1.3" stroke-linecap="round" opacity="0.55" />
          <path d="M 0 1.5 L 0 13.8" fill="none" stroke="${pal.ink}" stroke-width="0.75" opacity="0.45" />
          <path d="M -6.2 0.8 Q 0 -4.6, 6.2 0.8 Q 2.4 4.2, 0 2.4 Q -2.4 4.2, -6.2 0.8 Z"
                fill="${pal.leaf}" stroke="${pal.ink}" stroke-width="1.15" stroke-linejoin="round" />
        </g>
      `;
    }

  static _drawBee(x, y, angleDeg, scale, prefix, flipX = false, seed = null) {
      const f = VintagePageBorder._fmt;
      const sx = flipX ? -scale : scale;
      const sy = scale;
      const s = seed != null ? seed : ((Math.abs(x * 19 + y * 7)) % 89) / 89;
      return `
        <g class="vpb-bee vpb-bee-actor"
           data-vpb-anim="bee"
           data-vpb-x="${f(x)}"
           data-vpb-y="${f(y)}"
           data-vpb-angle="${f(angleDeg)}"
           data-vpb-scale="${f(scale)}"
           data-vpb-flip="${flipX ? '1' : '0'}"
           data-vpb-seed="${f(s)}"
           transform="translate(${f(x)}, ${f(y)}) rotate(${f(angleDeg)}) scale(${f(sx)}, ${f(sy)})">
          <g class="vpb-bee-wing-back-wrap">
            <use href="#${prefix}beeWingBack" xlink:href="#${prefix}beeWingBack" />
          </g>
          <use href="#${prefix}beeBody" xlink:href="#${prefix}beeBody" />
          <g class="vpb-bee-wing-front-wrap">
            <use href="#${prefix}beeWingFront" xlink:href="#${prefix}beeWingFront" />
          </g>
        </g>
      `;
    }
  static _drawFlightTrail(d, pal) {
    return `<path d="${d}" fill="none" stroke="${pal.inkSoft}" stroke-width="1.15" stroke-dasharray="3.2 3.8" stroke-linecap="round" opacity="0.78" />`;
  }

  static _drawDoubleRule(x1, y1, x2, y2, horizontal, pal) {
      const f = VintagePageBorder._fmt;
      const thickness = 3.8;
      const half = thickness / 2;
      if (horizontal) {
        if (x2 - x1 < 4) return '';
        return `
          <g class="vpb-rule vpb-rule-h">
            <rect x="${f(x1)}" y="${f(y1 - half)}" width="${f(x2 - x1)}" height="${f(thickness)}" rx="1.7" fill="${pal.ruleFill}" stroke="${pal.ink}" stroke-width="1.25" />
            <line x1="${f(x1 + 3)}" y1="${f(y1 - 0.3)}" x2="${f(x2 - 3)}" y2="${f(y1 - 0.3)}" stroke="#fbf0d2" stroke-width="0.95" opacity="0.72" stroke-linecap="round" />
          </g>
        `;
      } else {
        if (y2 - y1 < 4) return '';
        return `
          <g class="vpb-rule vpb-rule-v">
            <rect x="${f(x1 - half)}" y="${f(y1)}" width="${f(thickness)}" height="${f(y2 - y1)}" rx="1.7" fill="${pal.ruleFill}" stroke="${pal.ink}" stroke-width="1.25" />
            <line x1="${f(x1 - 0.3)}" y1="${f(y1 + 3)}" x2="${f(x1 - 0.3)}" y2="${f(y2 - 3)}" stroke="#fbf0d2" stroke-width="0.95" opacity="0.72" stroke-linecap="round" />
          </g>
        `;
      }
    }
  // ---------------------------------------------------------------------------
  // Four Corner Assemblies (authored in exact 896x1200 reference coordinates)
  // ---------------------------------------------------------------------------

  static _buildTopLeftCorner(pal, prefix) {
      const L = (x, y, a, len, w, bend = 0) => VintagePageBorder._drawLeaf(x, y, a, len, w, pal, bend);
      const F = (x, y, r, col, rot) => VintagePageBorder._drawFlower(x, y, r, col, pal, rot);
      const B = (x, y, a, s, flipX = false, seed = null) => VintagePageBorder._drawBee(x, y, a, s, prefix, flipX, seed);

      return `
        <g class="vpb-corner-tl">
          <!-- Horizontal & Vertical Botanical Branch Groups (sway gently around corner anchor) -->
          <g class="vpb-vine-branch" data-vpb-anim="vine" data-vpb-px="56" data-vpb-py="58" data-vpb-seed="0.15">
            <!-- Main horizontal sweeping vine with soft highlight thread -->
            <path d="M 56 58 C 78 69, 102 43, 134 52 C 162 60, 188 75, 218 62 C 244 51, 266 64, 286 52 C 292 48, 294 41, 287 41 C 282 41, 282 49, 289 51"
                  fill="none" stroke="${pal.ink}" stroke-width="4.2" stroke-linecap="round" />
            <path d="M 56 58 C 78 69, 102 43, 134 52 C 162 60, 188 75, 218 62 C 244 51, 266 64, 286 52 C 292 48, 294 41, 287 41 C 282 41, 282 49, 289 51"
                  fill="none" stroke="${pal.stem}" stroke-width="2.1" stroke-linecap="round" />
            <path d="M 60 57 C 80 67, 103 42, 134 51 C 162 59, 188 73, 218 61 C 244 50, 265 62, 285 51"
                  fill="none" stroke="${pal.leafHighlight}" stroke-width="0.7" opacity="0.6" stroke-linecap="round" />

            <path d="M 244 58 C 254 42, 268 38, 272 46" fill="none" stroke="${pal.ink}" stroke-width="1.9" stroke-linecap="round" />
            <circle cx="297" cy="52" r="1.5" fill="${pal.ink}" />
            <circle cx="295" cy="58" r="1.1" fill="${pal.ink}" opacity="0.7" />

            <!-- Flight trails (under bees) -->
            ${VintagePageBorder._drawFlightTrail('M 126 42 C 134 30, 146 32, 150 42', pal)}
            ${VintagePageBorder._drawFlightTrail('M 196 47 C 206 42, 208 55, 199 59', pal)}

            <!-- Top Horizontal Plump Varied Leaves -->
            ${L(72, 54, -68, 22, 7.6, -2.5)}
            ${L(77, 65, 58, 19, 6.8, 2.2)}
            ${L(98, 52, -18, 23, 8.2, -3.0)}
            ${L(108, 55, 128, 17, 6.4, 2.0)}
            ${L(145, 56, 62, 21, 7.4, -2.4)}
            ${L(161, 61, -48, 18, 6.6, 1.8)}
            ${L(194, 65, 12, 22, 7.8, 3.0)}
            ${L(205, 65, -74, 19, 6.8, -2.0)}
            ${L(234, 58, -16, 23, 8.0, -2.6)}
            ${L(246, 60, 56, 20, 7.2, 2.4)}
            ${L(263, 59, -124, 16, 5.8, -1.5)}
            ${L(274, 55, 18, 18, 6.4, 2.0)}

            ${VintagePageBorder._drawBud(271, 47, 56, 0.82, pal.goldFlower, pal)}
            ${F(178, 56, 11.6, pal.goldFlower, 15)}
            ${F(223, 73, 10.8, pal.lilac, -22)}
          </g>

          <g class="vpb-vine-branch" data-vpb-anim="vine" data-vpb-px="56" data-vpb-py="58" data-vpb-seed="0.52">
            <!-- Main vertical sweeping vine -->
            <path d="M 56 58 C 46 84, 52 108, 60 138 C 66 164, 40 192, 46 226 C 52 258, 62 288, 48 324 C 38 352, 48 384, 46 420"
                  fill="none" stroke="${pal.ink}" stroke-width="4.2" stroke-linecap="round" />
            <path d="M 56 58 C 46 84, 52 108, 60 138 C 66 164, 40 192, 46 226 C 52 258, 62 288, 48 324 C 38 352, 48 384, 46 420"
                  fill="none" stroke="${pal.stem}" stroke-width="2.1" stroke-linecap="round" />
            <path d="M 55 60 C 45 84, 51 108, 59 138 C 65 164, 39 192, 45 226 C 51 258, 61 288, 47 324 C 37 352, 47 384, 45 418"
                  fill="none" stroke="${pal.leafHighlight}" stroke-width="0.7" opacity="0.55" stroke-linecap="round" />

            <!-- Secondary corner shoot & curling tendrils -->
            <path d="M 54 96 C 68 82, 82 76, 94 78" fill="none" stroke="${pal.ink}" stroke-width="2.4" stroke-linecap="round" />
            <path d="M 54 96 C 68 82, 82 76, 94 78" fill="none" stroke="${pal.stem}" stroke-width="1.2" stroke-linecap="round" />
            <path d="M 48 134 C 32 128, 28 116, 36 113 C 42 111, 43 119, 38 121" fill="none" stroke="${pal.ink}" stroke-width="1.4" stroke-linecap="round" />
            <path d="M 51 258 C 69 252, 74 240, 67 236" fill="none" stroke="${pal.ink}" stroke-width="1.35" stroke-linecap="round" />

            ${VintagePageBorder._drawFlightTrail('M 54 150 C 60 138, 74 142, 73 154', pal)}
            ${VintagePageBorder._drawFlightTrail('M 42 222 C 58 228, 58 244, 46 246 C 39 246, 40 236, 48 235', pal)}

            <!-- Left Vertical Plump Varied Leaves -->
            ${L(49, 74, -146, 20, 7.2, -2.2)}
            ${L(50, 95, 172, 22, 7.8, 3.2)}
            ${L(54, 102, -14, 17, 6.2, -1.8)}
            ${L(55, 128, 122, 21, 7.4, -2.4)}
            ${L(58, 144, 18, 20, 7.2, 2.6)}
            ${L(49, 176, 168, 22, 7.8, -2.8)}
            ${L(53, 188, 58, 18, 6.6, 2.0)}
            ${L(47, 230, -162, 21, 7.5, -2.5)}
            ${L(52, 248, 14, 23, 8.2, 3.0)}
            ${L(49, 266, 134, 20, 7.0, 2.2)}
            ${L(54, 290, 178, 18, 6.6, -2.0)}
            ${L(47, 326, 128, 22, 7.8, -2.6)}
            ${L(51, 338, 14, 21, 7.4, 2.8)}
            ${L(48, 376, 48, 20, 7.2, 2.0)}
            ${L(44, 386, 166, 20, 7.2, -2.5)}
            ${L(46, 402, 62, 19, 6.8, -2.0)}
            ${L(45, 405, 118, 19, 6.8, 2.0)}

            ${VintagePageBorder._drawBud(90, 82, 128, 0.86, pal.goldFlower, pal)}
            ${F(67, 114, 10.5, pal.coral, 24)}
            ${F(63, 276, 9.6, pal.lilac, -8)}
            ${F(55, 307, 10.6, pal.coral, 18)}
            ${F(42, 364, 12.2, pal.goldFlower, -16)}
          </g>

          <!-- Anchor Corner Flower & Small Pewter Gear -->
          ${VintagePageBorder._drawSimpleGear(126, 69, { teeth: 8, outerR: 13, rootR: 9.8, holeR: 4.5, angle: 16, fill: `url(#${prefix}pewterGrad)`, animSpeed: 1.25 }, pal, prefix)}
          ${F(58, 57, 14.5, pal.coral, -12)}

          <!-- Canonical Plump Bees -->
          ${B(151, 46, 20, 0.94, true, 0.12)}
          ${B(71, 165, 34, 0.96, false, 0.44)}
          ${B(38, 208, 16, 0.92, true, 0.78)}
        </g>
      `;
    }

  static _buildTopRightCorner(pal, prefix) {
      const L = (x, y, a, len, w, bend = 0) => VintagePageBorder._drawLeaf(x, y, a, len, w, pal, bend);
      const F = (x, y, r, col, rot) => VintagePageBorder._drawFlower(x, y, r, col, pal, rot);
      const B = (x, y, a, s, flipX = false, seed = null) => VintagePageBorder._drawBee(x, y, a, s, prefix, flipX, seed);

      return `
        <g class="vpb-corner-tr">
          <!-- Top horizontal botanical branch -->
          <g class="vpb-vine-branch" data-vpb-anim="vine" data-vpb-px="816" data-vpb-py="62" data-vpb-seed="0.33">
            <path d="M 605 52 C 612 43, 622 45, 624 52 C 638 64, 658 52, 680 60 C 708 70, 734 52, 762 60 C 782 66, 798 56, 816 62"
                  fill="none" stroke="${pal.ink}" stroke-width="4.2" stroke-linecap="round" />
            <path d="M 605 52 C 612 43, 622 45, 624 52 C 638 64, 658 52, 680 60 C 708 70, 734 52, 762 60 C 782 66, 798 56, 816 62"
                  fill="none" stroke="${pal.stem}" stroke-width="2.1" stroke-linecap="round" />
            <path d="M 624 51 C 638 62, 658 51, 680 59 C 708 68, 734 51, 762 59 C 782 64, 798 55, 814 60"
                  fill="none" stroke="${pal.leafHighlight}" stroke-width="0.7" opacity="0.58" stroke-linecap="round" />
            <circle cx="598" cy="52" r="1.5" fill="${pal.ink}" />
            <circle cx="601" cy="58" r="1.1" fill="${pal.ink}" opacity="0.7" />

            ${VintagePageBorder._drawFlightTrail('M 692 48 C 702 44, 704 56, 695 60', pal)}
            ${VintagePageBorder._drawFlightTrail('M 766 42 C 760 30, 748 32, 744 41', pal)}

            <!-- Top Horizontal Plump Varied Leaves -->
            ${L(618, 55, 162, 18, 6.4, -2.0)}
            ${L(628, 56, 118, 19, 6.8, 2.2)}
            ${L(644, 58, -122, 21, 7.6, -2.5)}
            ${L(656, 57, -56, 19, 6.8, 2.0)}
            ${L(692, 62, 166, 20, 7.2, -2.6)}
            ${L(702, 58, -108, 19, 6.8, 2.0)}
            ${L(732, 58, 124, 21, 7.4, -2.4)}
            ${L(749, 58, -14, 21, 7.6, 2.6)}
            ${L(788, 60, -160, 20, 7.2, -2.2)}
            ${L(796, 56, -64, 19, 6.8, 1.8)}

            ${VintagePageBorder._drawBud(626, 46, -54, 0.82, pal.goldFlower, pal)}
            ${F(672, 72, 11.2, pal.terracotta, 12)}
            ${F(717, 56, 10.8, pal.coral, -15)}
          </g>

          <!-- Right vertical botanical branch -->
          <g class="vpb-vine-branch" data-vpb-anim="vine" data-vpb-px="848" data-vpb-py="106" data-vpb-seed="0.71">
            <path d="M 848 106 C 858 134, 856 164, 842 192 C 832 214, 842 246, 850 278 C 856 306, 840 338, 852 372 C 856 390, 848 406, 848 422"
                  fill="none" stroke="${pal.ink}" stroke-width="4.2" stroke-linecap="round" />
            <path d="M 848 106 C 858 134, 856 164, 842 192 C 832 214, 842 246, 850 278 C 856 306, 840 338, 852 372 C 856 390, 848 406, 848 422"
                  fill="none" stroke="${pal.stem}" stroke-width="2.1" stroke-linecap="round" />
            <path d="M 847 108 C 857 134, 855 164, 841 192 C 831 214, 841 246, 849 278 C 855 306, 839 338, 851 372"
                  fill="none" stroke="${pal.leafHighlight}" stroke-width="0.7" opacity="0.55" stroke-linecap="round" />

            <path d="M 852 152 C 842 154, 836 158, 835 164" fill="none" stroke="${pal.ink}" stroke-width="2.3" stroke-linecap="round" />
            <path d="M 852 152 C 842 154, 836 158, 835 164" fill="none" stroke="${pal.stem}" stroke-width="1.2" stroke-linecap="round" />
            <path d="M 844 256 C 826 250, 822 238, 829 234" fill="none" stroke="${pal.ink}" stroke-width="1.35" stroke-linecap="round" />

            ${VintagePageBorder._drawFlightTrail('M 848 228 C 834 234, 834 248, 847 250', pal)}

            <!-- Right Vertical Plump Varied Leaves -->
            ${L(852, 122, 14, 19, 6.8, 2.4)}
            ${L(854, 144, -46, 18, 6.5, -2.0)}
            ${L(848, 174, 52, 20, 7.2, 2.2)}
            ${L(842, 194, 126, 21, 7.6, -2.6)}
            ${L(840, 224, -168, 21, 7.6, 2.8)}
            ${L(846, 246, 10, 22, 8.0, -2.6)}
            ${L(848, 266, 56, 20, 7.2, 2.2)}
            ${L(846, 290, -8, 19, 6.8, -2.2)}
            ${L(848, 326, 48, 22, 7.8, 2.6)}
            ${L(842, 338, 168, 21, 7.4, -2.8)}
            ${L(846, 376, 134, 20, 7.2, -2.2)}
            ${L(852, 386, 14, 20, 7.2, 2.6)}
            ${L(848, 402, 118, 19, 6.8, 2.0)}
            ${L(849, 405, 62, 19, 6.8, -2.0)}

            ${VintagePageBorder._drawTulipBud(834, 164, 4, 1.0, pal)}
            ${F(834, 275, 9.6, pal.lilac, 14)}
            ${F(842, 306, 10.6, pal.coral, -20)}
            ${F(855, 364, 12.2, pal.goldFlower, 16)}
          </g>

          <!-- Interlocking Gears: Pewter (-1.25), Medium Tan (-1.25), Large Spoked Brass (+1.0) -->
          ${VintagePageBorder._drawSimpleGear(773, 69, { teeth: 8, outerR: 13.5, rootR: 10.2, holeR: 4.8, angle: 12, fill: `url(#${prefix}pewterGrad)`, animSpeed: -1.25 }, pal, prefix)}
          ${VintagePageBorder._drawSimpleGear(834, 134, { teeth: 8, outerR: 16.5, rootR: 12.6, holeR: 5.8, angle: 22.5, fill: `url(#${prefix}tanGearGrad)`, animSpeed: -1.25 }, pal, prefix)}
          ${VintagePageBorder._drawSpokedGear(826, 76, { teeth: 10, outerR: 36.5, rootR: 28.5, rimInnerR: 21.2, hubR: 10.8, holeR: 5.2, angle: 10, spokeOffset: 24, animSpeed: 1.0 }, pal, prefix)}

          <!-- Canonical Plump Bees -->
          ${B(744, 44, -22, 0.94, false, 0.27)}
          ${B(857, 211, 24, 0.95, true, 0.63)}
        </g>
      `;
    }

  static _buildBottomLeftCorner(pal, pageNumber, prefix) {
      const L = (x, y, a, len, w, bend = 0) => VintagePageBorder._drawLeaf(x, y, a, len, w, pal, bend);
      const F = (x, y, r, col, rot) => VintagePageBorder._drawFlower(x, y, r, col, pal, rot);
      const B = (x, y, a, s, flipX = false, seed = null) => VintagePageBorder._drawBee(x, y, a, s, prefix, flipX, seed);

      const safePageNum = pageNumber != null && String(pageNumber).trim() !== ''
        ? String(pageNumber).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        : '';

      return `
        <g class="vpb-corner-bl">
          <g class="vpb-vine-branch" data-vpb-anim="vine" data-vpb-px="48" data-vpb-py="1146" data-vpb-seed="0.86">
            <!-- Main sweeping L-vine wrapping bottom-left corner -->
            <path d="M 48 892 C 56 884, 64 892, 56 899 C 46 908, 44 926, 54 950 C 64 976, 46 1004, 52 1034 C 58 1064, 42 1094, 46 1126 C 48 1146, 60 1158, 86 1156 C 122 1154, 152 1142, 188 1152 C 222 1160, 254 1142, 286 1152 C 294 1154, 298 1146, 291 1143"
                  fill="none" stroke="${pal.ink}" stroke-width="4.2" stroke-linecap="round" />
            <path d="M 48 892 C 56 884, 64 892, 56 899 C 46 908, 44 926, 54 950 C 64 976, 46 1004, 52 1034 C 58 1064, 42 1094, 46 1126 C 48 1146, 60 1158, 86 1156 C 122 1154, 152 1142, 188 1152 C 222 1160, 254 1142, 286 1152 C 294 1154, 298 1146, 291 1143"
                  fill="none" stroke="${pal.stem}" stroke-width="2.1" stroke-linecap="round" />
            <path d="M 47 912 C 44 926, 53 950, 53 950 C 63 976, 45 1004, 51 1034 C 57 1064, 41 1094, 45 1126 C 47 1145, 59 1157, 86 1155 C 122 1153, 152 1141, 188 1151 C 222 1159, 254 1141, 284 1150"
                  fill="none" stroke="${pal.leafHighlight}" stroke-width="0.7" opacity="0.55" stroke-linecap="round" />

            <!-- Inner delicate tendril & accent dots -->
            <path d="M 118 1148 C 128 1138, 142 1136, 154 1144" fill="none" stroke="${pal.ink}" stroke-width="2.1" stroke-linecap="round" />
            <path d="M 118 1148 C 128 1138, 142 1136, 154 1144" fill="none" stroke="${pal.stem}" stroke-width="1.0" stroke-linecap="round" />
            <path d="M 52 1010 C 68 1002, 74 990, 68 986" fill="none" stroke="${pal.ink}" stroke-width="1.35" stroke-linecap="round" />
            <circle cx="298" cy="1150" r="1.5" fill="${pal.ink}" />

            <!-- Flight trails -->
            ${VintagePageBorder._drawFlightTrail('M 48 954 C 34 960, 36 973, 47 975', pal)}
            ${VintagePageBorder._drawFlightTrail('M 35 1042 C 30 1031, 41 1025, 50 1032', pal)}
            ${VintagePageBorder._drawFlightTrail('M 126 1155 C 138 1166, 154 1166, 166 1155', pal)}

            <!-- Vertical Plump Varied Leaves -->
            ${L(50, 910, 128, 19, 6.8, -2.2)}
            ${L(54, 922, -52, 20, 7.2, 2.4)}
            ${L(56, 956, 12, 21, 7.6, -2.6)}
            ${L(48, 968, -168, 20, 7.2, 2.4)}
            ${L(54, 1004, 46, 22, 7.8, 2.6)}
            ${L(48, 1018, 134, 20, 7.2, -2.2)}
            ${L(54, 1052, 16, 20, 7.2, 2.4)}
            ${L(50, 1074, 52, 21, 7.6, -2.0)}
            ${L(46, 1086, -158, 21, 7.6, 2.6)}
            ${L(48, 1110, 18, 20, 7.2, 2.2)}
            ${L(45, 1118, 126, 19, 6.8, -2.2)}

            <!-- Bottom Horizontal Plump Varied Leaves -->
            ${L(72, 1154, -76, 18, 6.6, -2.0)}
            ${L(94, 1154, 54, 20, 7.2, 2.2)}
            ${L(114, 1150, -24, 21, 7.6, -2.4)}
            ${L(146, 1146, -62, 22, 7.8, 2.2)}
            ${L(162, 1148, 18, 20, 7.2, 2.6)}
            ${L(194, 1152, -16, 21, 7.6, -2.4)}
            ${L(210, 1154, 58, 20, 7.2, 2.2)}
            ${L(234, 1148, -64, 21, 7.6, -2.2)}
            ${L(258, 1146, -12, 19, 6.8, 2.4)}
            ${L(272, 1150, 48, 19, 6.8, -2.0)}

            ${VintagePageBorder._drawBud(236, 1154, 148, 0.88, pal.goldFlower, pal)}

            <!-- Flowers -->
            ${F(50, 987, 10.6, pal.rose, -10)}
            ${F(71, 1037, 9.6, pal.goldFlower, 22)}
            ${F(176, 1134, 11.8, pal.coral, -14)}
          </g>

          <!-- Canonical Plump Bees -->
          ${B(65, 938, -32, 0.92, false, 0.54)}
          ${B(42, 1056, 28, 0.92, false, 0.91)}

          <!-- Always-present swappable Page Number slot -->
          <text x="78" y="1136"
                class="vpb-page-number"
                data-vpb-role="page-number"
                font-family="Georgia, 'Palatino Linotype', 'Book Antiqua', Times, serif"
                font-size="29"
                font-weight="500"
                letter-spacing="0.5"
                fill="${pal.pageNum}">${safePageNum}</text>
        </g>
      `;
    }

  static _buildBottomRightCorner(pal, prefix = '') {
      return `
        <g class="vpb-corner-br">
          ${VintagePageBorder._drawSpokedGear(824, 1124, {
            teeth: 10,
            outerR: 38,
            rootR: 29.6,
            rimInnerR: 22.2,
            hubR: 11.2,
            holeR: 5.5,
            angle: 18,
            spokeOffset: 0,
            animSpeed: -1.0
          }, pal, prefix)}
        </g>
      `;
    }
  // ---------------------------------------------------------------------------
  // Parchment Background & Old-Timey SVG Filters
  // ---------------------------------------------------------------------------

  static _buildDefs(prefix, options) {
      const pal = options.palette;
      const aging = Math.max(0, Math.min(1, options.agingIntensity ?? 0.75));
      const grainOpacity = (0.12 + aging * 0.14).toFixed(2);
      const stainBlur = 18;

      return `
        <defs>
          <radialGradient id="${prefix}paperGrad" cx="50%" cy="48%" r="72%" fx="48%" fy="44%">
            <stop offset="0%" stop-color="${pal.paperCenter}" />
            <stop offset="68%" stop-color="${pal.paperMid}" />
            <stop offset="100%" stop-color="${pal.paperEdge}" />
          </radialGradient>

          <linearGradient id="${prefix}brassGrad" x1="15%" y1="10%" x2="88%" y2="92%">
            <stop offset="0%" stop-color="#edc98f" />
            <stop offset="50%" stop-color="${pal.brass}" />
            <stop offset="100%" stop-color="${pal.brassShade}" />
          </linearGradient>

          <linearGradient id="${prefix}tanGearGrad" x1="15%" y1="10%" x2="88%" y2="92%">
            <stop offset="0%" stop-color="#edd1a8" />
            <stop offset="55%" stop-color="${pal.gearTan}" />
            <stop offset="100%" stop-color="#ba9163" />
          </linearGradient>

          <linearGradient id="${prefix}pewterGrad" x1="15%" y1="10%" x2="88%" y2="92%">
            <stop offset="0%" stop-color="#dad4ca" />
            <stop offset="55%" stop-color="${pal.gearPewter}" />
            <stop offset="100%" stop-color="#968f83" />
          </linearGradient>

          <linearGradient id="${prefix}edgeShadeTop" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${pal.stain}" stop-opacity="${(0.26 * aging).toFixed(2)}" />
            <stop offset="100%" stop-color="${pal.stain}" stop-opacity="0" />
          </linearGradient>

          <linearGradient id="${prefix}edgeShadeBottom" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stop-color="${pal.stain}" stop-opacity="${(0.30 * aging).toFixed(2)}" />
            <stop offset="100%" stop-color="${pal.stain}" stop-opacity="0" />
          </linearGradient>

          <linearGradient id="${prefix}edgeShadeLeft" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="${pal.stain}" stop-opacity="${(0.24 * aging).toFixed(2)}" />
            <stop offset="100%" stop-color="${pal.stain}" stop-opacity="0" />
          </linearGradient>

          <linearGradient id="${prefix}edgeShadeRight" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stop-color="${pal.stain}" stop-opacity="${(0.24 * aging).toFixed(2)}" />
            <stop offset="100%" stop-color="${pal.stain}" stop-opacity="0" />
          </linearGradient>

          <filter id="${prefix}stainBlur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="${stainBlur}" />
          </filter>

          <filter id="${prefix}paperGrain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.038" numOctaves="4" seed="11" result="noise" />
            <feColorMatrix type="matrix" values="
              0.35 0    0    0 0.56
              0    0.30 0    0 0.48
              0    0    0.20 0 0.32
              0    0    0    ${grainOpacity} 0" in="noise" result="warmNoise" />
          </filter>

          <filter id="${prefix}handInked" x="-3%" y="-3%" width="106%" height="106%">
            <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves="2" seed="7" result="wobble" />
            <feDisplacementMap in="SourceGraphic" in2="wobble" scale="1.35" xChannelSelector="R" yChannelSelector="G" />
          </filter>

          ${VintagePageBorder._buildBeeDefs(prefix, pal)}
        </defs>
      `;
    }
  static _buildParchmentLayer(prefix, width, height, options) {
    if (!options.showParchment) return '';
    const f = VintagePageBorder._fmt;
    const pal = options.palette;
    const aging = Math.max(0, Math.min(1, options.agingIntensity ?? 0.75));
    const edgeBand = Math.min(95, Math.min(width, height) * 0.11);

    const stains = options.showAgingStains ? `
      <g class="vpb-aging-stains" filter="url(#${prefix}stainBlur)" opacity="${(0.55 * aging).toFixed(2)}">
        <ellipse cx="${f(width * 0.04)}" cy="${f(height * 0.14)}" rx="58" ry="120" fill="${pal.stain}" opacity="0.55" />
        <ellipse cx="${f(width * 0.03)}" cy="${f(height * 0.68)}" rx="52" ry="165" fill="${pal.stain}" opacity="0.50" />
        <ellipse cx="${f(width * 0.96)}" cy="${f(height * 0.25)}" rx="48" ry="140" fill="${pal.stain}" opacity="0.45" />
        <ellipse cx="${f(width * 0.95)}" cy="${f(height * 0.82)}" rx="56" ry="130" fill="${pal.stain}" opacity="0.52" />
        <ellipse cx="${f(width * 0.34)}" cy="${f(height * 0.02)}" rx="180" ry="38" fill="${pal.stain}" opacity="0.45" />
        <ellipse cx="${f(width * 0.56)}" cy="${f(height * 0.985)}" rx="230" ry="44" fill="${pal.stain}" opacity="0.55" />
        <ellipse cx="${f(width * 0.08)}" cy="${f(height * 0.96)}" rx="90" ry="60" fill="${pal.stain}" opacity="0.45" />
      </g>
      <rect x="0" y="0" width="${f(width)}" height="${f(edgeBand)}" fill="url(#${prefix}edgeShadeTop)" />
      <rect x="0" y="${f(height - edgeBand)}" width="${f(width)}" height="${f(edgeBand)}" fill="url(#${prefix}edgeShadeBottom)" />
      <rect x="0" y="0" width="${f(edgeBand)}" height="${f(height)}" fill="url(#${prefix}edgeShadeLeft)" />
      <rect x="${f(width - edgeBand)}" y="0" width="${f(edgeBand)}" height="${f(height)}" fill="url(#${prefix}edgeShadeRight)" />
    ` : '';

    const grain = options.showPaperGrain ? `
      <rect x="0" y="0" width="${f(width)}" height="${f(height)}" filter="url(#${prefix}paperGrain)" />
    ` : '';

    return `
      <g class="vpb-parchment">
        <rect x="0" y="0" width="${f(width)}" height="${f(height)}" fill="url(#${prefix}paperGrad)" />
        ${stains}
        ${grain}
      </g>
    `;
  }

  static _buildGuideGrid(width, height) {
    const lines = [];
    for (let x = 100; x < width; x += 100) {
      lines.push(`<line x1="${x}" y1="0" x2="${x}" y2="${height}" stroke="#2563eb" stroke-width="0.75" stroke-dasharray="4 4" opacity="0.35" />`);
      lines.push(`<text x="${x + 3}" y="14" font-family="monospace" font-size="11" fill="#2563eb" opacity="0.65">${x}</text>`);
    }
    for (let y = 100; y < height; y += 100) {
      lines.push(`<line x1="0" y1="${y}" x2="${width}" y2="${y}" stroke="#2563eb" stroke-width="0.75" stroke-dasharray="4 4" opacity="0.35" />`);
      lines.push(`<text x="4" y="${y - 3}" font-family="monospace" font-size="11" fill="#2563eb" opacity="0.65">${y}</text>`);
    }
    return `<g class="vpb-guide-grid" pointer-events="none">${lines.join('')}</g>`;
  }

  // ---------------------------------------------------------------------------
  // Public API: Generate SVG Markup, DOM Element, HTML Snippet, or Decorate
  // ---------------------------------------------------------------------------

  static toSvgString(rawOptions = {}) {
        const options = VintagePageBorder._mergeOptions(rawOptions);
        const width = Math.max(260, Number(options.width) || VintagePageBorder.REF_WIDTH);
        const height = Math.max(320, Number(options.height) || VintagePageBorder.REF_HEIGHT);
        const pal = options.palette;
        const validStyles = ['ornate', 'delicate', 'circuit', 'astrolabe', 'nautical'];
        const styleId = validStyles.includes(options.style) ? options.style : 'ornate';
        const prefix = VintagePageBorder._nextPrefix();
        const f = VintagePageBorder._fmt;

        // Automatically scale down corner ornaments only if the page is too small to fit them unclipped
        let scale = 1;
        if (options.cornerScale === 'auto') {
          const minW = styleId === 'delicate' ? 480 : (styleId === 'circuit' ? 500 : ((styleId === 'astrolabe' || styleId === 'nautical') ? 540 : 630));
          const minH = styleId === 'delicate' ? 500 : (styleId === 'circuit' ? 540 : ((styleId === 'astrolabe' || styleId === 'nautical') ? 560 : 780));
          scale = Math.min(1, width / minW, height / minH);
        } else if (typeof options.cornerScale === 'number' && options.cornerScale > 0) {
          scale = options.cornerScale;
        }

        const effW = width / scale;
        const effH = height / scale;
        const filterAttr = options.handInkedFilter ? ` filter="url(#${prefix}handInked)"` : '';

        let artworkMarkup = '';
        if (styleId === 'delicate') {
          artworkMarkup = VintagePageBorder._buildDelicateBorderGroup(effW, effH, pal, options.pageNumber, prefix);
        } else if (styleId === 'circuit') {
          artworkMarkup = VintagePageBorder._buildCircuitBorderGroup(effW, effH, pal, options.pageNumber, prefix);
        } else if (styleId === 'astrolabe') {
          artworkMarkup = VintagePageBorder._buildAstrolabeBorderGroup(effW, effH, pal, options.pageNumber, prefix);
        } else if (styleId === 'nautical') {
          artworkMarkup = VintagePageBorder._buildNauticalBorderGroup(effW, effH, pal, options.pageNumber, prefix);
        } else {
          const dxRight = effW - VintagePageBorder.REF_WIDTH;
          const dyBottom = effH - VintagePageBorder.REF_HEIGHT;

          const topRule = VintagePageBorder._drawDoubleRule(304, 52, effW - 306, 52, true, pal);
          const leftRule = VintagePageBorder._drawDoubleRule(46, 430, 46, effH - 318, false, pal);
          const rightRule = VintagePageBorder._drawDoubleRule(effW - 48, 430, effW - 48, effH - 118, false, pal);
          const bottomRule = VintagePageBorder._drawDoubleRule(302, effH - 50, effW - 118, effH - 50, true, pal);

          artworkMarkup = `
            ${topRule}
            ${leftRule}
            ${rightRule}
            ${bottomRule}
            ${VintagePageBorder._buildTopLeftCorner(pal, prefix)}
            <g transform="translate(${f(dxRight)}, 0)">
              ${VintagePageBorder._buildTopRightCorner(pal, prefix)}
            </g>
            <g transform="translate(0, ${f(dyBottom)})">
              ${VintagePageBorder._buildBottomLeftCorner(pal, options.pageNumber, prefix)}
            </g>
            <g transform="translate(${f(dxRight)}, ${f(dyBottom)})">
              ${VintagePageBorder._buildBottomRightCorner(pal, prefix)}
            </g>
          `;
        }

        return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${f(width)} ${f(height)}" width="${f(width)}" height="${f(height)}" class="vintage-page-border-svg" data-vpb-style="${styleId}">
      ${VintagePageBorder._buildDefs(prefix, options)}
      ${VintagePageBorder._buildParchmentLayer(prefix, width, height, options)}
      <g class="vpb-border-artwork" transform="scale(${f(scale)})"${filterAttr}>
        ${artworkMarkup}
      </g>
      ${options.showGuideGrid ? VintagePageBorder._buildGuideGrid(width, height) : ''}
    </svg>`;
      }
  static createSvgElement(options = {}) {
    const markup = VintagePageBorder.toSvgString(options);
    const parser = new DOMParser();
    const doc = parser.parseFromString(markup, 'image/svg+xml');
    const svg = doc.documentElement;
    return document.importNode(svg, true);
  }

  static decorate(containerElement, rawOptions = {}) {
      if (!containerElement) {
        throw new Error('[VintagePageBorder.decorate] Requires a valid DOM element.');
      }

      let currentOptions = VintagePageBorder._mergeOptions(rawOptions);
      let activeAnim = null;
      containerElement.style.position = containerElement.style.position || 'relative';

      const layer = document.createElement('div');
      layer.className = 'vpb-backdrop-layer';
      Object.assign(layer.style, {
        position: 'absolute',
        inset: '0',
        pointerEvents: 'none',
        zIndex: '0',
        overflow: 'hidden'
      });

      if (containerElement.firstChild) {
        containerElement.insertBefore(layer, containerElement.firstChild);
      } else {
        containerElement.appendChild(layer);
      }

      const getEffectiveDims = () => ({
        width: currentOptions.responsive
          ? Math.max(260, Math.round(containerElement.clientWidth || currentOptions.width))
          : currentOptions.width,
        height: currentOptions.responsive
          ? Math.max(320, Math.round(containerElement.clientHeight || currentOptions.height))
          : currentOptions.height
      });

      const stopAnimation = () => {
        if (activeAnim) {
          activeAnim.stop();
          activeAnim = null;
        }
      };

      const render = () => {
        stopAnimation();
        const dims = getEffectiveDims();
        const svgEl = VintagePageBorder.createSvgElement({
          ...currentOptions,
          width: dims.width,
          height: dims.height
        });
        svgEl.style.width = '100%';
        svgEl.style.height = '100%';
        svgEl.style.display = 'block';

        layer.innerHTML = '';
        layer.appendChild(svgEl);
      };

      let ro = null;
      if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(() => {
          if (currentOptions.responsive) render();
        });
        ro.observe(containerElement);
      }

      render();

      return {
        layer,
        setPageNumber(newPageNumber) {
          currentOptions.pageNumber = newPageNumber != null ? String(newPageNumber) : '';
          VintagePageBorder.setPageNumber(layer, currentOptions.pageNumber);
        },
        getSafeContentInsets() {
          return VintagePageBorder.getSafeContentInsets({ ...currentOptions, ...getEffectiveDims() });
        },
        playAnimation(opts = {}) {
          stopAnimation();
          activeAnim = VintagePageBorder.playAnimation(layer, {
            ...opts,
            onComplete: () => {
              activeAnim = null;
              if (typeof opts.onComplete === 'function') opts.onComplete();
            }
          });
          return activeAnim;
        },
        stopAnimation,
        update(patch = {}) {
          currentOptions = VintagePageBorder._mergeOptions({ ...currentOptions, ...patch });
          render();
        },
        destroy() {
          stopAnimation();
          if (ro) ro.disconnect();
          layer.remove();
        }
      };
    }
  /**
   * Generates a standalone copy-pasteable HTML page using the exact rendered SVG
   * as an HTML page border around editable content.
   */
  static createStandaloneHtml(rawOptions = {}) {
    const opts = VintagePageBorder._mergeOptions(rawOptions);
    const svgCode = VintagePageBorder.toSvgString(opts);
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Vintage Storybook Page</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #1b1d24;
      padding: 24px;
      font-family: Georgia, "Palatino Linotype", "Book Antiqua", serif;
      color: #2f2318;
    }
    .storybook-page {
      position: relative;
      width: ${opts.width}px;
      max-width: 100%;
      aspect-ratio: ${opts.width} / ${opts.height};
      box-shadow: 0 22px 60px rgba(0, 0, 0, 0.55);
      overflow: hidden;
    }
    .storybook-page > .border-svg-layer {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }
    .storybook-page > .border-svg-layer svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    .storybook-content {
      position: relative;
      z-index: 1;
      height: 100%;
      padding: 10.5% 11.5% 9.5% 11.5%;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .illustration-frame {
      flex: 1 1 56%;
      border: 2px solid #4c3929;
      border-radius: 36px;
      background: rgba(255, 252, 242, 0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      font-style: italic;
      color: #7c664e;
    }
    .story-copy {
      flex: 0 0 auto;
      padding: 4px 12px;
      line-height: 1.55;
      font-size: clamp(14px, 2vw, 22px);
    }
    .story-copy h1 {
      margin: 0 0 12px 0;
      font-size: clamp(20px, 3vw, 34px);
      text-align: center;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <article class="storybook-page">
    <div class="border-svg-layer">
      ${svgCode}
    </div>
    <div class="storybook-content">
      <div class="illustration-frame">Your Illustration or HTML Content Here</div>
      <div class="story-copy">
        <h1>A Clockwork Garden Tale</h1>
        <p>
          Beneath the golden gears and gentle hum of bees, the garden waited in warm afternoon light.
          Every petal and brass tooth turned in quiet harmony, framing the stories written upon the page.
        </p>
      </div>
    </div>
  </article>
</body>
</html>`;
  }

  static _buildBeeDefs(prefix, pal) {
      return `
        <radialGradient id="${prefix}beeBodyGrad" cx="42%" cy="28%" r="68%">
          <stop offset="0%" stop-color="#fde894" />
          <stop offset="54%" stop-color="${pal.beeYellow}" />
          <stop offset="100%" stop-color="#c38722" />
        </radialGradient>

        <linearGradient id="${prefix}beeWingGrad" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95" />
          <stop offset="55%" stop-color="${pal.beeWing}" stop-opacity="0.86" />
          <stop offset="100%" stop-color="#dfe6e1" stop-opacity="0.76" />
        </linearGradient>

        <clipPath id="${prefix}beeBodyClip">
          <path d="M -10.4 0.4 C -10.4 -6.0, -4.9 -8.2, 0.9 -7.6 C 5.1 -7.2, 8.3 -4.9, 8.7 -1.1 C 9.0 2.3, 6.6 6.9, 0.9 7.5 C -5.1 8.1, -10.4 5.7, -10.4 0.4 Z" />
        </clipPath>

        <!-- Canonical Bee Part 1: Rear Hindwing (pivots naturally around 0, -4.4) -->
        <g id="${prefix}beeWingBack" class="vpb-bee-part-wing-back">
          <path d="M -0.4 -4.5 C -4.2 -9.6, -11.0 -14.0, -12.0 -10.8 C -12.8 -8.2, -8.0 -4.2, -1.6 -3.7 Z"
                fill="url(#${prefix}beeWingGrad)" stroke="${pal.ink}" stroke-width="0.95" stroke-linejoin="round" />
          <path d="M -1.8 -4.8 Q -6.6 -8.4, -9.8 -10.4 M -4.8 -6.6 Q -6.5 -9.0, -7.8 -10.4"
                fill="none" stroke="${pal.ink}" stroke-width="0.52" opacity="0.45" stroke-linecap="round" />
        </g>

        <!-- Canonical Bee Part 2: Plump Body, Three Jointed Legs, Fuzzy Stripes & Expressive Head -->
        <g id="${prefix}beeBody" class="vpb-bee-part-body">
          <!-- Three cute little jointed legs with tiny feet tucked beneath the plump belly -->
          <path d="M -4.4 6.0 L -6.6 9.6 L -8.9 10.3 M -8.9 10.3 L -9.6 9.9" fill="none" stroke="${pal.ink}" stroke-width="1.22" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 0.2 6.8 L -0.4 10.5 L -2.2 11.4 M -2.2 11.4 L -2.9 11.0" fill="none" stroke="${pal.ink}" stroke-width="1.22" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 4.4 5.8 L 5.8 9.4 L 7.7 9.8 M 7.7 9.8 L 8.4 9.2" fill="none" stroke="${pal.ink}" stroke-width="1.22" stroke-linecap="round" stroke-linejoin="round" />

          <!-- Tiny tapered stinger -->
          <path d="M -9.8 -0.2 L -13.0 0.8 L -9.5 2.0 Z" fill="${pal.ink}" />

          <!-- Plump golden-honey body -->
          <path d="M -10.4 0.4 C -10.4 -6.0, -4.9 -8.2, 0.9 -7.6 C 5.1 -7.2, 8.3 -4.9, 8.7 -1.1 C 9.0 2.3, 6.6 6.9, 0.9 7.5 C -5.1 8.1, -10.4 5.7, -10.4 0.4 Z"
                fill="url(#${prefix}beeBodyGrad)" />

          <!-- Clipped 3D curved dark velvet stripes & upper sheen -->
          <g clip-path="url(#${prefix}beeBodyClip)">
            <path d="M -11.4 -6.6 C -7.4 -3.6, -7.4 4.2, -11.4 7.6 L -12.2 7.6 L -12.2 -6.6 Z" fill="${pal.ink}" />
            <path d="M -5.8 -8.4 C -7.9 -2.8, -7.9 3.3, -5.8 8.6 L -3.0 8.6 C -5.0 3.3, -5.0 -2.8, -3.0 -8.4 Z" fill="${pal.ink}" />
            <path d="M -0.5 -8.4 C -2.4 -2.8, -2.4 3.3, -0.5 8.6 L 2.6 8.6 C 0.8 3.3, 0.8 -2.8, 2.6 -8.4 Z" fill="${pal.ink}" />
            <path d="M 4.7 -8.0 C 3.2 -2.8, 3.2 3.0, 4.7 8.0 L 7.4 8.0 C 5.9 3.0, 5.9 -2.8, 7.4 -8.0 Z" fill="${pal.ink}" opacity="0.92" />
            <ellipse cx="-1.4" cy="-4.9" rx="6.4" ry="1.9" fill="#fffbe2" opacity="0.38" />
          </g>

          <!-- Crisp outer body outline -->
          <path d="M -10.4 0.4 C -10.4 -6.0, -4.9 -8.2, 0.9 -7.6 C 5.1 -7.2, 8.3 -4.9, 8.7 -1.1 C 9.0 2.3, 6.6 6.9, 0.9 7.5 C -5.1 8.1, -10.4 5.7, -10.4 0.4 Z"
                fill="none" stroke="${pal.ink}" stroke-width="1.3" stroke-linejoin="round" />

          <!-- Plump head, warm cheek, bright eye catchlight & knob-tipped antennae -->
          <ellipse cx="9.2" cy="-0.4" rx="4.1" ry="3.9" fill="#3b2a1c" stroke="${pal.ink}" stroke-width="1.1" />
          <ellipse cx="9.6" cy="1.1" rx="1.2" ry="0.7" fill="#d98c6c" opacity="0.45" />
          <circle cx="10.5" cy="-1.5" r="1.05" fill="#fffaf0" opacity="0.92" />
          <circle cx="10.9" cy="-1.7" r="0.4" fill="#ffffff" />
          <path d="M 11.2 -2.7 C 13.7 -6.2, 16.0 -6.6, 17.2 -4.9" fill="none" stroke="${pal.ink}" stroke-width="1.05" stroke-linecap="round" />
          <circle cx="17.2" cy="-4.9" r="0.9" fill="${pal.ink}" />
          <path d="M 12.0 -0.6 C 14.8 -2.2, 16.8 -1.6, 17.6 0.2" fill="none" stroke="${pal.ink}" stroke-width="1.05" stroke-linecap="round" />
          <circle cx="17.6" cy="0.2" r="0.9" fill="${pal.ink}" />
        </g>

        <!-- Canonical Bee Part 3: Forewing (pivots naturally around 2.4, -3.6) -->
        <g id="${prefix}beeWingFront" class="vpb-bee-part-wing-front">
          <path d="M 2.4 -3.6 C -0.4 -9.8, -6.5 -16.4, -3.3 -17.2 C 0.5 -18.0, 5.7 -12.8, 4.6 -4.4 Z"
                fill="url(#${prefix}beeWingGrad)" stroke="${pal.ink}" stroke-width="1.05" stroke-linejoin="round" />
          <path d="M 2.3 -5.0 Q -0.9 -10.5, -3.0 -14.6 M 1.1 -8.4 Q 2.7 -11.0, 3.0 -13.1 M -0.2 -10.4 Q -2.2 -12.2, -3.6 -13.2"
                fill="none" stroke="${pal.ink}" stroke-width="0.56" opacity="0.46" stroke-linecap="round" />
        </g>
      `;
    }
  static setPageNumber(svgOrContainer, pageNumber) {
      if (!svgOrContainer || typeof svgOrContainer.querySelector !== 'function') return false;
      const textEl = svgOrContainer.querySelector('[data-vpb-role="page-number"]');
      if (!textEl) return false;
      textEl.textContent = pageNumber != null ? String(pageNumber) : '';
      return true;
    }

  static getSafeContentInsets(rawOptions = {}) {
        const opts = VintagePageBorder._mergeOptions(rawOptions);
        const width = Math.max(260, Number(opts.width) || VintagePageBorder.REF_WIDTH);
        const height = Math.max(320, Number(opts.height) || VintagePageBorder.REF_HEIGHT);
        const validStyles = ['ornate', 'delicate', 'circuit', 'astrolabe', 'nautical'];
        const styleId = validStyles.includes(opts.style) ? opts.style : 'ornate';

        let scale = 1;
        if (opts.cornerScale === 'auto') {
          const minW = styleId === 'delicate' ? 480 : (styleId === 'circuit' ? 500 : ((styleId === 'astrolabe' || styleId === 'nautical') ? 540 : 630));
          const minH = styleId === 'delicate' ? 500 : (styleId === 'circuit' ? 540 : ((styleId === 'astrolabe' || styleId === 'nautical') ? 560 : 780));
          scale = Math.min(1, width / minW, height / minH);
        } else if (typeof opts.cornerScale === 'number' && opts.cornerScale > 0) {
          scale = opts.cornerScale;
        }

        if (styleId === 'delicate') {
          return {
            top: Math.round(78 * scale),
            right: Math.round(86 * scale),
            bottom: Math.round(86 * scale),
            left: Math.round(86 * scale)
          };
        }

        if (styleId === 'circuit') {
          return {
            top: Math.round(74 * scale),
            right: Math.round(74 * scale),
            bottom: Math.round(78 * scale),
            left: Math.round(74 * scale)
          };
        }

        if (styleId === 'astrolabe' || styleId === 'nautical') {
          return {
            top: Math.round(78 * scale),
            right: Math.round(78 * scale),
            bottom: Math.round(82 * scale),
            left: Math.round(78 * scale)
          };
        }

        return {
          top: Math.round(98 * scale),
          right: Math.round(104 * scale),
          bottom: Math.round(94 * scale),
          left: Math.round(104 * scale)
        };
      }
  static get STYLES() {
        return [
          { id: 'ornate', label: 'Ornate Vines & Gears (Style 1)' },
          { id: 'delicate', label: 'Corner Bees & Scrolls (Style 2)' },
          { id: 'circuit', label: 'Circuit & Honeycomb (Style 3)' },
          { id: 'astrolabe', label: 'Celestial Astrolabe (Style 4)' },
          { id: 'nautical', label: 'Maritime Atlas & Shells (Style 5)' }
        ];
      }
  static _drawSingleRule(x1, y1, x2, y2, horizontal, pal) {
      const f = VintagePageBorder._fmt;
      if (horizontal && x2 - x1 < 4) return '';
      if (!horizontal && y2 - y1 < 4) return '';
      return `
        <g class="vpb-single-rule">
          <line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"
                stroke="#8f7250" stroke-width="2.1" stroke-linecap="round" />
          <line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"
                stroke="#c9ad7e" stroke-width="0.8" stroke-linecap="round" opacity="0.65" />
        </g>
      `;
    }

  static _buildDelicateScrollH(pal, seed = 0.2) {
      const L = (x, y, a, len, w, bend = 0) => VintagePageBorder._drawLeaf(x, y, a, len, w, pal, bend);
      const F = (x, y, r, col, rot) => VintagePageBorder._drawFlower(x, y, r, col, pal, rot);
      const stemInk = '#6e5339';
      const stemLight = '#a88d65';

      return `
        <g class="vpb-delicate-scroll-h" data-vpb-anim="vine" data-vpb-px="96" data-vpb-py="54" data-vpb-seed="${VintagePageBorder._fmt(seed)}">
          <!-- Graceful calligraphic S-vine stem & spirals -->
          <path d="M 96 54 C 112 44, 128 43, 143 52 C 156 60, 168 42, 182 44 C 192 46, 194 56, 186 61 C 179 65, 173 57, 178 51"
                fill="none" stroke="${stemInk}" stroke-width="2.35" stroke-linecap="round" />
          <path d="M 98 53 C 113 44, 128 43, 143 51 C 155 58, 167 42, 181 44"
                fill="none" stroke="${stemLight}" stroke-width="0.75" opacity="0.65" stroke-linecap="round" />
          <path d="M 164 49 C 179 38, 200 38, 208 47 C 212 52, 208 59, 202 58 C 197 57, 197 51, 202 50"
                fill="none" stroke="${stemInk}" stroke-width="1.95" stroke-linecap="round" />
          <path d="M 122 49 C 133 59, 144 65, 156 61 C 163 59, 165 52, 159 50"
                fill="none" stroke="${stemInk}" stroke-width="1.75" stroke-linecap="round" />
          <!-- Terminal ink dot -->
          <circle cx="218" cy="49" r="2.2" fill="#826646" />

          <!-- Plump olive leaves -->
          ${L(101, 51, -64, 20.5, 7.4, -2.3)}
          ${L(113, 52, -14, 15.5, 5.6, -1.5)}
          ${L(141, 49, -42, 21.5, 7.6, -2.5)}
          ${L(145, 53, 38, 19.5, 7.0, 2.3)}

          <!-- Warm golden-apricot 5-petal blossom -->
          ${F(120, 61, 10.0, '#ecc579', -14)}
        </g>
      `;
    }

  static _buildDelicateScrollV(pal, seed = 0.6) {
      const L = (x, y, a, len, w, bend = 0) => VintagePageBorder._drawLeaf(x, y, a, len, w, pal, bend);
      const F = (x, y, r, col, rot) => VintagePageBorder._drawFlower(x, y, r, col, pal, rot);
      const stemInk = '#6e5339';
      const stemLight = '#a88d65';

      return `
        <g class="vpb-delicate-scroll-v" data-vpb-anim="vine" data-vpb-px="54" data-vpb-py="98" data-vpb-seed="${VintagePageBorder._fmt(seed)}">
          <!-- Graceful calligraphic vertical S-vine stem & spirals -->
          <path d="M 54 98 C 44 114, 43 130, 52 145 C 60 158, 42 170, 44 184 C 46 194, 56 196, 61 188 C 65 181, 57 175, 51 180"
                fill="none" stroke="${stemInk}" stroke-width="2.35" stroke-linecap="round" />
          <path d="M 53 100 C 44 115, 43 130, 51 145 C 58 157, 42 169, 44 183"
                fill="none" stroke="${stemLight}" stroke-width="0.75" opacity="0.65" stroke-linecap="round" />
          <path d="M 49 166 C 38 181, 38 202, 47 210 C 52 214, 59 210, 58 204 C 57 199, 51 199, 50 204"
                fill="none" stroke="${stemInk}" stroke-width="1.95" stroke-linecap="round" />
          <path d="M 49 124 C 59 135, 65 146, 61 158 C 59 165, 52 167, 50 161"
                fill="none" stroke="${stemInk}" stroke-width="1.75" stroke-linecap="round" />
          <!-- Terminal ink dot -->
          <circle cx="45" cy="223" r="2.2" fill="#826646" />

          <!-- Plump olive leaves -->
          ${L(51, 103, 154, 20.5, 7.4, 2.3)}
          ${L(52, 115, 104, 15.5, 5.6, 1.5)}
          ${L(49, 143, 132, 21.5, 7.6, 2.5)}
          ${L(53, 147, 52, 19.5, 7.0, -2.3)}

          <!-- Warm golden-apricot 5-petal blossom -->
          ${F(60, 125, 9.8, '#ecc579', 16)}
        </g>
      `;
    }

  static _buildDelicateGear(cx, cy, pal, prefix = '') {
      const f = VintagePageBorder._fmt;
      const outerR = 24.2;
      const rootR = 18.0;
      const holeR = 8.6;
      const outerPath = VintagePageBorder._buildGearPath(cx, cy, 8, outerR, rootR, 22.5);
      const holePath = VintagePageBorder._buildCircleSubpath(cx, cy, holeR);
      const fill = prefix ? `url(#${prefix}tanGearGrad)` : '#dfb77c';

      return `
        <g class="vpb-delicate-gear" data-vpb-anim="gear" data-vpb-cx="${f(cx)}" data-vpb-cy="${f(cy)}" data-vpb-speed="1.0">
          <path d="${outerPath} ${holePath}" fill="${fill}" fill-rule="evenodd" stroke="${pal.ink}" stroke-width="1.55" stroke-linejoin="round" />
          <circle cx="${f(cx)}" cy="${f(cy)}" r="13.8" fill="none" stroke="#f7e3b7" stroke-width="1.6" opacity="0.68" />
          <circle cx="${f(cx)}" cy="${f(cy)}" r="11.4" fill="none" stroke="${pal.ink}" stroke-width="0.85" opacity="0.45" />
        </g>
      `;
    }

  static _buildDelicateBorderGroup(effW, effH, pal, pageNumber, prefix) {
      const f = VintagePageBorder._fmt;
      const dxRight = effW - VintagePageBorder.REF_WIDTH;
      const dyBottom = effH - VintagePageBorder.REF_HEIGHT;

      const leftRule = VintagePageBorder._drawSingleRule(45, 238, 45, effH - 236, false, pal);
      const rightRule = VintagePageBorder._drawSingleRule(effW - 45, 238, effW - 45, effH - 236, false, pal);
      const bottomRule = VintagePageBorder._drawSingleRule(232, effH - 43, effW - 232, effH - 43, true, pal);

      const safePageNum = pageNumber != null && String(pageNumber).trim() !== ''
        ? String(pageNumber).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        : '';

      return `
        ${leftRule}
        ${rightRule}
        ${bottomRule}

        <!-- Top-Left Corner: Large Bee + Delicate Horizontal & Vertical Scrolls -->
        <g class="vpb-delicate-tl">
          ${VintagePageBorder._buildDelicateScrollH(pal, 0.14)}
          ${VintagePageBorder._buildDelicateScrollV(pal, 0.37)}
          ${VintagePageBorder._drawBee(66, 66, -44, 1.78, prefix, false, 0.18)}
        </g>

        <!-- Top-Right Corner: Exact Horizontal Mirror -->
        <g class="vpb-delicate-tr" transform="translate(${f(dxRight)}, 0)">
          <g transform="translate(896, 0) scale(-1, 1)">
            ${VintagePageBorder._buildDelicateScrollH(pal, 0.56)}
            ${VintagePageBorder._buildDelicateScrollV(pal, 0.79)}
            ${VintagePageBorder._drawBee(66, 66, -44, 1.78, prefix, false, 0.67)}
          </g>
        </g>

        <!-- Bottom-Left Corner: Mirrored Scrolls + Swappable Page Number -->
        <g class="vpb-delicate-bl" transform="translate(0, ${f(dyBottom)})">
          <g transform="translate(0, 1200) scale(1, -1)">
            ${VintagePageBorder._buildDelicateScrollH(pal, 0.42)}
            ${VintagePageBorder._buildDelicateScrollV(pal, 0.88)}
          </g>
          <text x="58" y="1161"
                text-anchor="middle"
                class="vpb-page-number"
                data-vpb-role="page-number"
                font-family="Georgia, 'Palatino Linotype', 'Book Antiqua', Times, serif"
                font-size="27"
                font-weight="600"
                letter-spacing="0.4"
                fill="#231911">${safePageNum}</text>
        </g>

        <!-- Bottom-Right Corner: Mirrored Scrolls + Beveled 8-Tooth Gear -->
        <g class="vpb-delicate-br" transform="translate(${f(dxRight)}, ${f(dyBottom)})">
          <g transform="translate(896, 1200) scale(-1, -1)">
            ${VintagePageBorder._buildDelicateScrollH(pal, 0.25)}
            ${VintagePageBorder._buildDelicateScrollV(pal, 0.64)}
          </g>
          ${VintagePageBorder._buildDelicateGear(834, 1144, pal, prefix)}
        </g>
      `;
    }

  static playAnimation(svgOrContainer, opts = {}) {
      const svg = svgOrContainer?.tagName?.toLowerCase() === 'svg'
        ? svgOrContainer
        : svgOrContainer?.querySelector?.('svg.vintage-page-border-svg');

      if (!svg) {
        return { stop() {}, promise: Promise.resolve() };
      }

      // Stop any previous active animation on this SVG cleanly
      if (typeof svg._vpbStopAnim === 'function') {
        svg._vpbStopAnim();
      }

      const duration = Math.max(1200, Number(opts.duration) || 4800);
      const svgNS = 'http://www.w3.org/2000/svg';
      const refW = VintagePageBorder.REF_WIDTH;
      const refH = VintagePageBorder.REF_HEIGHT;

      const bees = Array.from(svg.querySelectorAll('[data-vpb-anim="bee"]')).map((el, idx) => ({
        el,
        wingFront: el.querySelector('.vpb-bee-wing-front-wrap'),
        wingBack: el.querySelector('.vpb-bee-wing-back-wrap'),
        x: parseFloat(el.getAttribute('data-vpb-x')) || 0,
        y: parseFloat(el.getAttribute('data-vpb-y')) || 0,
        angle: parseFloat(el.getAttribute('data-vpb-angle')) || 0,
        scale: parseFloat(el.getAttribute('data-vpb-scale')) || 1,
        flip: el.getAttribute('data-vpb-flip') === '1',
        seed: parseFloat(el.getAttribute('data-vpb-seed')) || (idx * 0.23),
        lastSparkle: 0
      }));

      const vines = Array.from(svg.querySelectorAll('[data-vpb-anim="vine"]')).map((el, idx) => ({
        el,
        px: parseFloat(el.getAttribute('data-vpb-px')) || 0,
        py: parseFloat(el.getAttribute('data-vpb-py')) || 0,
        seed: parseFloat(el.getAttribute('data-vpb-seed')) || (idx * 0.31)
      }));

      const leaves = Array.from(svg.querySelectorAll('[data-vpb-anim="leaf"]')).map((el, idx) => ({
        el,
        x: parseFloat(el.getAttribute('data-vpb-x')) || 0,
        y: parseFloat(el.getAttribute('data-vpb-y')) || 0,
        angle: parseFloat(el.getAttribute('data-vpb-angle')) || 0,
        seed: parseFloat(el.getAttribute('data-vpb-seed')) || (idx * 0.17)
      }));

      const flowers = Array.from(svg.querySelectorAll('[data-vpb-anim="flower"]')).map((el, idx) => ({
        el,
        cx: parseFloat(el.getAttribute('data-vpb-cx')) || 0,
        cy: parseFloat(el.getAttribute('data-vpb-cy')) || 0,
        seed: parseFloat(el.getAttribute('data-vpb-seed')) || (idx * 0.29)
      }));

      const gears = Array.from(svg.querySelectorAll('[data-vpb-anim="gear"]')).map((el) => ({
        el,
        cx: parseFloat(el.getAttribute('data-vpb-cx')) || 0,
        cy: parseFloat(el.getAttribute('data-vpb-cy')) || 0,
        speed: parseFloat(el.getAttribute('data-vpb-speed')) || 1
      }));

      // Sparkle pollen pools per bee parent so sparkles inherit the exact same mirror/corner space
      const sparkleGroups = new Map();
      const activeSparkles = [];
      const getSparkleLayer = (parent) => {
        if (!sparkleGroups.has(parent)) {
          const g = document.createElementNS(svgNS, 'g');
          g.setAttribute('class', 'vpb-anim-sparkles');
          g.setAttribute('pointer-events', 'none');
          parent.insertBefore(g, parent.firstChild);
          sparkleGroups.set(parent, g);
        }
        return sparkleGroups.get(parent);
      };

      let rafId = null;
      let stopped = false;
      let resolveDone = null;
      const promise = new Promise((resolve) => { resolveDone = resolve; });
      const startTime = performance.now();

      const resetAll = () => {
        bees.forEach((b) => {
          const sx = b.flip ? -b.scale : b.scale;
          b.el.setAttribute('transform', `translate(${b.x}, ${b.y}) rotate(${b.angle}) scale(${sx}, ${b.scale})`);
          if (b.wingFront) b.wingFront.removeAttribute('transform');
          if (b.wingBack) b.wingBack.removeAttribute('transform');
        });
        vines.forEach((v) => v.el.removeAttribute('transform'));
        leaves.forEach((l) => l.el.setAttribute('transform', `translate(${l.x}, ${l.y}) rotate(${l.angle})`));
        flowers.forEach((fl) => fl.el.setAttribute('transform', `translate(${fl.cx}, ${fl.cy})`));
        gears.forEach((g) => g.el.removeAttribute('transform'));
        sparkleGroups.forEach((g) => g.remove());
        sparkleGroups.clear();
        activeSparkles.length = 0;
      };

      const stop = () => {
        if (stopped) return;
        stopped = true;
        if (rafId != null) cancelAnimationFrame(rafId);
        resetAll();
        if (svg._vpbStopAnim === stop) delete svg._vpbStopAnim;
        if (typeof opts.onComplete === 'function') opts.onComplete();
        resolveDone();
      };

      svg._vpbStopAnim = stop;

      const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

      const tick = (now) => {
        if (stopped) return;
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        const sec = elapsed / 1000;

        // Smooth bell envelope (0 -> 1 -> 0) for effortless takeoff & landing
        const env = Math.pow(Math.sin(Math.PI * t), 1.35);
        const gearEase = easeInOutCubic(t);

        // 1. Bees: figure-8 swooping flight, subtle banking, rapid wing flutter & pollen sparkles
        for (let i = 0; i < bees.length; i++) {
          const b = bees[i];
          const phase = b.seed * Math.PI * 2;
          const inwardX = b.x < refW * 0.5 ? 1 : -1;
          const inwardY = b.y < refH * 0.5 ? 1 : -1;
          const isBigBee = b.scale > 1.3;
          const ampX = isBigBee ? 48 : 34;
          const ampY = isBigBee ? 36 : 26;
          const loopT = t * Math.PI * 4 + phase;

          const dx = env * (inwardX * (isBigBee ? 34 : 24) + Math.sin(loopT) * ampX);
          const dy = env * (inwardY * (isBigBee ? 28 : 18) + Math.sin(loopT * 1.5 + 0.6) * ampY);
          const bank = env * (Math.cos(loopT) * 18 + Math.cos(loopT * 1.5 + 0.6) * 10);
          const sx = b.flip ? -b.scale : b.scale;

          b.el.setAttribute(
            'transform',
            `translate(${(b.x + dx).toFixed(2)}, ${(b.y + dy).toFixed(2)}) rotate(${(b.angle + bank).toFixed(2)}) scale(${sx.toFixed(3)}, ${b.scale.toFixed(3)})`
          );

          const wingEnv = Math.min(1, env * 2.6);
          const flap = Math.sin(sec * Math.PI * 2 * 23 + b.seed * 19);
          if (b.wingFront) {
            const rot = (-flap * 30 * wingEnv).toFixed(1);
            const scY = (1 - Math.abs(flap) * 0.28 * wingEnv).toFixed(3);
            b.wingFront.setAttribute('transform', `translate(2.4, -3.6) rotate(${rot}) scale(1, ${scY}) translate(-2.4, 3.6)`);
          }
          if (b.wingBack) {
            const rot = (flap * 24 * wingEnv).toFixed(1);
            const scY = (1 - Math.abs(flap) * 0.22 * wingEnv).toFixed(3);
            b.wingBack.setAttribute('transform', `translate(0, -4.4) rotate(${rot}) scale(1, ${scY}) translate(0, 4.4)`);
          }

          // Spawn gentle golden pollen dust along flight path
          if (env > 0.22 && elapsed - b.lastSparkle > 115 && b.el.parentNode) {
            b.lastSparkle = elapsed;
            const layer = getSparkleLayer(b.el.parentNode);
            const dot = document.createElementNS(svgNS, 'circle');
            const jx = (Math.sin(sec * 17 + i) * 4);
            const jy = (Math.cos(sec * 13 + i) * 4);
            const r = (isBigBee ? 2.4 : 1.7) * (0.75 + 0.4 * ((i + sec) % 1));
            dot.setAttribute('cx', (b.x + dx + jx).toFixed(1));
            dot.setAttribute('cy', (b.y + dy + jy).toFixed(1));
            dot.setAttribute('r', r.toFixed(2));
            dot.setAttribute('fill', '#f5cb5c');
            dot.setAttribute('opacity', '0.75');
            layer.appendChild(dot);
            activeSparkles.push({ node: dot, born: elapsed, life: 680, baseY: b.y + dy + jy });
          }
        }

        // Fade out active pollen sparkles
        for (let i = activeSparkles.length - 1; i >= 0; i--) {
          const sp = activeSparkles[i];
          const age = (elapsed - sp.born) / sp.life;
          if (age >= 1) {
            sp.node.remove();
            activeSparkles.splice(i, 1);
          } else {
            sp.node.setAttribute('opacity', ((1 - age) * 0.72).toFixed(2));
            sp.node.setAttribute('cy', (sp.baseY + age * 6).toFixed(1));
          }
        }

        // 2. Vines: gentle meadow-breeze sway around anchor pivot
        for (let i = 0; i < vines.length; i++) {
          const v = vines[i];
          const sway = env * (Math.sin(sec * 3.1 + v.seed * 6.28) * 1.65 + Math.sin(sec * 5.3 + v.seed * 3.1) * 0.55);
          v.el.setAttribute('transform', `rotate(${sway.toFixed(2)}, ${v.px}, ${v.py})`);
        }

        // 3. Leaves: individual organic rustling around stem base
        for (let i = 0; i < leaves.length; i++) {
          const l = leaves[i];
          const rustle = env * Math.sin(sec * 4.8 + l.seed * 9.4) * 5.6;
          l.el.setAttribute('transform', `translate(${l.x}, ${l.y}) rotate(${(l.angle + rustle).toFixed(2)})`);
        }

        // 4. Flowers: soft nodding & gentle breathing bloom
        for (let i = 0; i < flowers.length; i++) {
          const fl = flowers[i];
          const nod = env * Math.sin(sec * 3.7 + fl.seed * 7.5) * 6.5;
          const pulse = 1 + env * (0.055 * (0.5 + 0.5 * Math.sin(sec * 4.2 + fl.seed * 5.0)));
          fl.el.setAttribute('transform', `translate(${fl.cx}, ${fl.cy}) rotate(${nod.toFixed(2)}) scale(${pulse.toFixed(3)})`);
        }

        // 5. Gears: smooth interlocking clockwork rotation (180 deg * speed lands cleanly on matching teeth)
        for (let i = 0; i < gears.length; i++) {
          const g = gears[i];
          const deg = gearEase * 180 * g.speed;
          g.el.setAttribute('transform', `rotate(${deg.toFixed(2)}, ${g.cx}, ${g.cy})`);
        }

        if (t < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          stop();
        }
      };

      rafId = requestAnimationFrame(tick);
      return { stop, promise };
    }

  static _circuitPalette() {
        return {
          ink: '#4f3f2d',
          trace: '#bb8d4d',
          traceSoft: '#a77b3f',
          gold: '#dab062',
          goldLight: '#e6c580',
          sage: '#92a692',
          sageLight: '#a6b9a5',
          sageDark: '#7d937e',
          coral: '#d68967',
          coralLight: '#e4a486',
          frameInk: '#54432f'
        };
      }

  static _drawCircuitHex(cx, cy, r, fill, cp, rotDeg = 0) {
        const f = VintagePageBorder._fmt;
        const pts = (rad) => {
          const arr = [];
          for (let i = 0; i < 6; i++) {
            const a = ((-90 + rotDeg + i * 60) * Math.PI) / 180;
            arr.push(`${f(cx + Math.cos(a) * rad)},${f(cy + Math.sin(a) * rad)}`);
          }
          return arr.join(' ');
        };
        return `
          <g class="vpb-circuit-hex">
            <polygon points="${pts(r)}" fill="${fill}" stroke="${cp.ink}" stroke-width="1.8" stroke-linejoin="round" />
            <polygon points="${pts(r * 0.77)}" fill="none" stroke="${cp.ink}" stroke-width="1.15" stroke-linejoin="round" opacity="0.82" />
          </g>
        `;
      }

  static _drawCircuitHeart(cx, cy, scale, cp, seed = 0.2) {
        const f = VintagePageBorder._fmt;
        return `
          <g class="vpb-circuit-heart" data-vpb-anim="circuit-heart" data-vpb-cx="${f(cx)}" data-vpb-cy="${f(cy)}" data-vpb-scale="${f(scale)}" data-vpb-seed="${f(seed)}" transform="translate(${f(cx)}, ${f(cy)}) scale(${f(scale)})">
            <path d="M 0 8.8 C -2.2 6.6, -10.8 1.2, -10.8 -4.2 C -10.8 -8.6, -7.0 -10.8, -3.6 -9.7 C -1.5 -9.0, -0.3 -7.3, 0 -5.6 C 0.3 -7.3, 1.5 -9.0, 3.6 -9.7 C 7.0 -10.8, 10.8 -8.6, 10.8 -4.2 C 10.8 1.2, 2.2 6.6, 0 8.8 Z"
                  fill="${cp.coral}" stroke="${cp.ink}" stroke-width="${f(1.75 / Math.max(0.75, scale))}" stroke-linejoin="round" />
          </g>
        `;
      }

  static _drawCircuitNode(cx, cy, r, fill, cp, seed = null) {
        const f = VintagePageBorder._fmt;
        const s = seed != null ? seed : ((Math.abs(cx * 13 + cy * 7)) % 97) / 97;
        return `<circle class="vpb-circuit-node" data-vpb-anim="circuit-node" data-vpb-cx="${f(cx)}" data-vpb-cy="${f(cy)}" data-vpb-r="${f(r)}" data-vpb-seed="${f(s)}" cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${fill}" stroke="${cp.ink}" stroke-width="1.6" />`;
      }

  static _drawCircuitTrace(d, cp, opts = {}) {
        const { width = 1.9, dashed = false, color = cp.trace, pulse = false } = opts;
        const dashAttr = dashed ? ' stroke-dasharray="2.2 4.2"' : '';
        const pulseAttr = pulse ? ' data-vpb-anim="circuit-trace"' : '';
        return `<path class="vpb-circuit-trace" d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dashAttr}${pulseAttr} />`;
      }

  static _drawCircuitDiamond(cx, cy, rx, ry, cp, detailed = false) {
        const f = VintagePageBorder._fmt;
        const outer = `${f(cx)},${f(cy - ry)} ${f(cx + rx)},${f(cy)} ${f(cx)},${f(cy + ry)} ${f(cx - rx)},${f(cy)}`;
        const leftHalf = `${f(cx)},${f(cy - ry)} ${f(cx)},${f(cy + ry)} ${f(cx - rx)},${f(cy)}`;
        const rightHalf = `${f(cx)},${f(cy - ry)} ${f(cx + rx)},${f(cy)} ${f(cx)},${f(cy + ry)}`;
        const inner = detailed
          ? `<polygon points="${f(cx)},${f(cy - ry * 0.56)} ${f(cx + rx * 0.56)},${f(cy)} ${f(cx)},${f(cy + ry * 0.56)} ${f(cx - rx * 0.56)},${f(cy)}" fill="none" stroke="${cp.ink}" stroke-width="1.15" opacity="0.85" />
             <line x1="${f(cx - rx)}" y1="${f(cy)}" x2="${f(cx + rx)}" y2="${f(cy)}" stroke="${cp.ink}" stroke-width="1.05" opacity="0.7" />`
          : '';
        return `
          <g class="vpb-circuit-diamond" data-vpb-anim="circuit-diamond" data-vpb-cx="${f(cx)}" data-vpb-cy="${f(cy)}">
            <polygon points="${leftHalf}" fill="${cp.sageLight}" />
            <polygon points="${rightHalf}" fill="${cp.sageDark}" />
            <polygon points="${outer}" fill="none" stroke="${cp.ink}" stroke-width="1.7" stroke-linejoin="round" />
            <line x1="${f(cx)}" y1="${f(cy - ry)}" x2="${f(cx)}" y2="${f(cy + ry)}" stroke="${cp.ink}" stroke-width="1.2" opacity="0.82" />
            ${inner}
          </g>
        `;
      }

  static _buildCircuitTopLeft(cp) {
        const T = (d, opts) => VintagePageBorder._drawCircuitTrace(d, cp, opts);
        const N = (x, y, r = 4.6, fill = cp.gold) => VintagePageBorder._drawCircuitNode(x, y, r, fill, cp);
        const H = (x, y, fill) => VintagePageBorder._drawCircuitHex(x, y, 20.2, fill, cp, 0);

        return `
          <g class="vpb-circuit-tl">
            <!-- Outgoing traces right along top margin -->
            ${T('M 111 45 L 136 45 L 154 27 L 235 27', { pulse: true })}
            ${T('M 112 53 L 143 53 L 158 38 L 201 38 L 211 48', { pulse: true })}
            ${T('M 111 61 L 156 61 L 169 48 L 182 48 L 197 63 L 239 63', { pulse: true })}
            ${T('M 106 67 L 142 67 L 157 82 L 184 82')}
            ${T('M 142 67 L 152 67 L 161 76')}

            <!-- Outgoing traces down along left margin -->
            ${T('M 45 129 L 27 151 L 27 236', { pulse: true })}
            ${T('M 52 132 L 39 152 L 39 206 L 47 215')}
            ${T('M 58 134 L 58 156 L 63 161 L 63 246', { pulse: true })}
            ${T('M 61 133 L 61 174')}
            ${T('M 66 131 L 66 160 L 76 172 L 76 181')}
            ${T('M 66 164 L 76 196 L 76 213')}

            <!-- Nodes on top-left traces -->
            ${N(235, 27, 4.8)}
            ${N(211, 48, 4.6)}
            ${N(239, 63, 4.8)}
            ${N(161, 76, 4.2)}
            ${N(184, 82, 4.8)}

            ${N(27, 236, 4.8)}
            ${N(47, 215, 4.4)}
            ${N(60, 174, 4.4)}
            ${N(76, 181, 4.6)}
            ${N(76, 213, 4.6)}
            ${N(63, 246, 4.8)}

            <!-- 5-Hexagon Beveled Honeycomb Cluster (pointy-top tessellation) -->
            ${H(60, 49, cp.gold)}
            ${H(94.9, 49, cp.gold)}
            ${H(42.5, 79.3, cp.gold)}
            ${H(77.4, 79.3, cp.sage)}
            ${H(60, 109.6, cp.coral)}

            <!-- Small Terracotta Heart tucked inside corner -->
            ${VintagePageBorder._drawCircuitHeart(114, 94, 0.96, cp, 0.12)}
          </g>
        `;
      }

  static _buildCircuitTopRight(cp) {
        const T = (d, opts) => VintagePageBorder._drawCircuitTrace(d, cp, opts);
        const N = (x, y, r = 4.6, fill = cp.gold) => VintagePageBorder._drawCircuitNode(x, y, r, fill, cp);

        // 7 main neural network nodes + 2 tiny satellite nodes
        const nTL = [810, 31];
        const nTR = [846, 39];
        const nFR = [867, 68];
        const nML = [798, 72];
        const nCT = [830, 56];
        const nLR = [845, 92];
        const nBL = [812, 113];
        const nIn = [786, 48];
        const nSat = [859, 108];

        const edge = (a, b, dashed = false) =>
          `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${cp.ink}" stroke-width="${dashed ? '1.35' : '1.6'}" stroke-linecap="round"${dashed ? ' stroke-dasharray="2.2 3.8"' : ''} />`;

        return `
          <g class="vpb-circuit-tr">
            <!-- Incoming traces from top edge (mirroring top-left fan) -->
            ${T('M 785 45 L 760 45 L 742 27 L 661 27', { pulse: true })}
            ${T('M 784 53 L 753 53 L 738 38 L 695 38 L 685 48', { pulse: true })}
            ${T('M 785 61 L 740 61 L 727 48 L 714 48 L 699 63 L 657 63', { pulse: true })}
            ${T('M 790 67 L 754 67 L 739 82 L 712 82')}
            ${T('M 754 67 L 744 67 L 735 76')}

            <!-- Outgoing traces down along right margin (mirroring top-left downward fan) -->
            ${T('M 851 129 L 869 151 L 869 236', { pulse: true })}
            ${T('M 844 132 L 857 152 L 857 206 L 849 215')}
            ${T('M 838 134 L 838 156 L 833 161 L 833 246', { pulse: true })}
            ${T('M 835 133 L 835 174')}
            ${T('M 830 131 L 830 160 L 820 172 L 820 181')}
            ${T('M 830 164 L 820 196 L 820 213')}
            ${T('M 845 97 L 845 130', { dashed: true, color: cp.ink, width: 1.35 })}
            ${T('M 841 110 L 841 130', { color: cp.trace, width: 1.8 })}

            <!-- Fan terminal nodes -->
            ${N(661, 27, 4.8)}
            ${N(685, 48, 4.6)}
            ${N(657, 63, 4.8)}
            ${N(735, 76, 4.2)}
            ${N(712, 82, 4.8)}

            ${N(869, 236, 4.8)}
            ${N(849, 215, 4.4)}
            ${N(836, 174, 4.4)}
            ${N(820, 181, 4.6)}
            ${N(820, 213, 4.6)}
            ${N(833, 246, 4.8)}
            ${N(840, 122, 4.2)}

            <!-- Neural Constellation Mesh Edges -->
            <g class="vpb-circuit-neural-edges">
              ${edge(nTL, nTR)}
              ${edge(nTR, nFR)}
              ${edge(nFR, nLR)}
              ${edge(nLR, nBL)}
              ${edge(nBL, nML)}
              ${edge(nML, nTL)}
              ${edge(nCT, nTL)}
              ${edge(nCT, nTR)}
              ${edge(nCT, nFR)}
              ${edge(nCT, nLR)}
              ${edge(nCT, nBL)}
              ${edge(nCT, nML)}
              ${edge(nML, nLR)}
              ${edge(nTL, nBL)}
              ${edge(nIn, nTL, true)}
              ${edge(nIn, nML, true)}
              ${edge(nLR, nSat, true)}
            </g>

            <!-- Neural Constellation Nodes -->
            <g class="vpb-circuit-neural-nodes">
              ${N(nIn[0], nIn[1], 4.0, cp.gold)}
              ${N(nTL[0], nTL[1], 6.4, cp.sage)}
              ${N(nTR[0], nTR[1], 5.6, cp.gold)}
              ${N(nFR[0], nFR[1], 6.6, cp.sage)}
              ${N(nML[0], nML[1], 6.6, cp.sage)}
              ${N(nCT[0], nCT[1], 5.0, cp.coral)}
              ${N(nLR[0], nLR[1], 6.2, cp.sage)}
              ${N(nBL[0], nBL[1], 6.6, cp.gold)}
              ${N(nSat[0], nSat[1], 4.2, cp.gold)}
            </g>

            <!-- Small Terracotta Heart tucked symmetrically inside top-right corner -->
            ${VintagePageBorder._drawCircuitHeart(782, 94, 0.96, cp, 0.54)}
          </g>
        `;
      }

  static _buildCircuitTopSpan(effW, cp) {
        const f = VintagePageBorder._fmt;
        const dx = effW - VintagePageBorder.REF_WIDTH;
        const midX = 484 + dx * 0.5;
        const T = (d, opts) => VintagePageBorder._drawCircuitTrace(d, cp, opts);
        const N = (x, y, r = 4.6, fill = cp.gold) => VintagePageBorder._drawCircuitNode(x, y, r, fill, cp);

        return `
          <g class="vpb-circuit-top-span">
            <!-- Main continuous top horizontal bus -->
            ${T(`M 274 28 L ${f(560 + dx)} 28 L ${f(578 + dx)} 46 L ${f(655 + dx)} 46`, { pulse: true })}
            <!-- Left-center stepped bus -->
            ${T(`M 259 63 L 276 46 L ${f(midX - 22)} 46`, { pulse: true })}
            <!-- Left dotted-to-solid signal trace -->
            ${T('M 190 82 L 269 82 L 291 60', { dashed: true, color: cp.ink, width: 1.35 })}
            ${T(`M 291 60 L ${f(midX - 11)} 60 L ${f(midX)} 47`, { pulse: true })}
            <!-- Center dotted bridge to right fan -->
            ${T(`M ${f(midX + 6)} 47 L ${f(midX + 24)} 47 L ${f(midX + 51)} 75 L ${f(640 + dx)} 75 L ${f(649 + dx)} 82 L ${f(706 + dx)} 82`, { dashed: true, color: cp.ink, width: 1.35 })}
            <!-- Right-center stepped bus -->
            ${T(`M ${f(midX + 43)} 46 L ${f(midX + 58)} 61 L ${f(625 + dx)} 61 L ${f(640 + dx)} 75`, { pulse: true })}

            <!-- Span terminal nodes -->
            ${N(274, 28, 4.8)}
            ${N(259, 63, 4.8)}
            ${N(midX - 22, 46, 4.8)}
            ${N(midX, 47, 4.8)}
            ${N(midX + 43, 46, 4.8)}
            ${N(655 + dx, 46, 4.8)}
          </g>
        `;
      }

  static _buildCircuitSideEdge(effH, cp) {
        const f = VintagePageBorder._fmt;
        const dy = effH - VintagePageBorder.REF_HEIGHT;
        const midY = 594 + dy * 0.5;
        const botBase = 848 + dy;
        const T = (d, opts) => VintagePageBorder._drawCircuitTrace(d, cp, opts);
        const N = (x, y, r = 5.2, fill = cp.sage) => VintagePageBorder._drawCircuitNode(x, y, r, fill, cp);

        return `
          <g class="vpb-circuit-side-channel">
            <!-- Long outer vertical bus (sage node to sage node) -->
            ${T(`M 28 323 L 28 ${f(786 + dy * 0.78)}`, { pulse: true })}
            <!-- Upper diagonal-to-vertical track into mid-upper sage node -->
            ${T(`M 28 272 L 44 290 L 44 ${f(midY - 79)}`, { pulse: true })}
            <!-- Short bridge between upper and lower mid sage nodes -->
            ${T(`M 44 ${f(midY - 79)} L 44 ${f(midY + 52)}`)}
            <!-- Center spine from upper gold node through diamond to lower sage node -->
            ${T(`M 60 276 L 60 ${f(midY - 14)}`, { pulse: true })}
            ${T(`M 60 ${f(midY + 14)} L 60 ${f(midY + 112)}`)}
            <!-- Inner upper gold segment -->
            ${T(`M 74 ${f(midY - 154)} L 74 ${f(midY - 32)}`)}
            <!-- Inner lower gold segment -->
            ${T(`M 74 ${f(midY + 38)} L 74 ${f(botBase - 6)}`, { pulse: true })}

            <!-- Lower vertical-to-angled fan -->
            ${T(`M 44 ${f(midY + 72)} L 44 ${f(botBase)} L 28 ${f(botBase + 16)} L 28 ${f(botBase + 36)}`, { pulse: true })}
            ${T(`M 60 ${f(midY + 130)} L 60 ${f(botBase + 6)} L 44 ${f(botBase + 22)} L 44 ${f(botBase + 110)}`, { pulse: true })}
            ${T(`M 44 ${f(botBase + 40)} L 70 ${f(botBase + 66)} L 70 ${f(botBase + 76)}`)}
            ${T(`M 44 ${f(botBase + 62)} L 30 ${f(botBase + 76)} L 30 ${f(botBase + 90)}`)}

            <!-- Faceted Sage Diamond at vertical midpoint -->
            ${VintagePageBorder._drawCircuitDiamond(60, midY, 12, 14, cp, false)}

            <!-- Channel Nodes -->
            ${N(28, 272, 5.2, cp.sage)}
            ${N(60, 276, 5.2, cp.gold)}
            ${N(28, 323, 5.6, cp.sage)}
            ${N(74, midY - 154, 5.2, cp.gold)}
            ${N(44, midY - 79, 5.4, cp.sage)}
            ${N(74, midY - 32, 5.4, cp.gold)}
            ${N(74, midY + 38, 5.4, cp.gold)}
            ${N(44, midY + 52, 5.4, cp.sage)}
            ${N(60, midY + 112, 5.6, cp.sage)}
            ${N(28, 786 + dy * 0.78, 5.6, cp.sage)}
            ${N(74, botBase - 6, 5.4, cp.gold)}
            ${N(28, botBase + 36, 5.4, cp.gold)}
            ${N(70, botBase + 76, 5.2, cp.gold)}
            ${N(30, botBase + 90, 5.2, cp.gold)}
            ${N(44, botBase + 110, 5.4, cp.gold)}
          </g>
        `;
      }

  static _buildCircuitBottomLeft(cp) {
        const T = (d, opts) => VintagePageBorder._drawCircuitTrace(d, cp, opts);
        const N = (x, y, r = 4.4, fill = cp.gold) => VintagePageBorder._drawCircuitNode(x, y, r, fill, cp);
        const H = (x, y) => VintagePageBorder._drawCircuitHex(x, y, 29.5, cp.gold, cp, -18);

        return `
          <g class="vpb-circuit-bl">
            <!-- Upward radiating circuit branches -->
            ${T('M 60 1054 L 60 978', { pulse: true })}
            ${T('M 54 1055 L 29 1030 L 29 1016')}
            ${T('M 58 1038 L 42 1022 L 42 1002')}
            ${T('M 60 1024 L 90 986', { pulse: true })}
            ${T('M 71 1053 L 71 1026 L 85 1011')}
            ${T('M 71 1034 L 78 1026')}

            <!-- Rightward radiating circuit branches -->
            ${T('M 134 1126 L 198 1126', { pulse: true })}
            ${T('M 142 1126 L 164 1105')}
            ${T('M 161 1126 L 191 1101')}
            ${T('M 150 1126 L 166 1142 L 182 1142')}
            ${T('M 124 1138 L 157 1152')}
            ${T('M 103 1142 L 128 1166 L 146 1166')}

            <!-- Branch terminal nodes -->
            ${N(60, 978, 4.4)}
            ${N(90, 986, 4.4)}
            ${N(42, 1002, 4.4)}
            ${N(29, 1016, 4.4)}
            ${N(85, 1011, 4.2)}
            ${N(73, 1025, 4.0)}

            ${N(164, 1105, 4.0)}
            ${N(191, 1101, 4.2)}
            ${N(198, 1126, 4.4)}
            ${N(182, 1142, 4.2)}
            ${N(157, 1152, 4.2)}
            ${N(146, 1166, 4.4)}

            <!-- 3-Hexagon Tilted Interlocking Honeycomb Cluster -->
            ${H(70, 1082)}
            ${H(59.4, 1132)}
            ${H(108.0, 1116.2)}
          </g>
        `;
      }

  static _buildCircuitBottomRight(cp) {
        const f = VintagePageBorder._fmt;
        const T = (d, opts) => VintagePageBorder._drawCircuitTrace(d, cp, opts);
        const N = (x, y, r = 4.2, fill = cp.gold) => VintagePageBorder._drawCircuitNode(x, y, r, fill, cp);

        const cx = 784;
        const cy = 1078;
        const pins = [];
        const offsets = [-35, -21, -7, 7, 21, 35];

        // 6 metallic pin pads on each of the 4 sides of the chip casing
        for (const off of offsets) {
          // Top & Bottom pins
          pins.push(`<rect x="${f(cx + off - 3.5)}" y="1021" width="7" height="10" rx="1.6" fill="${cp.gold}" stroke="${cp.ink}" stroke-width="1.4" />`);
          pins.push(`<rect x="${f(cx + off - 3.5)}" y="1125" width="7" height="10" rx="1.6" fill="${cp.gold}" stroke="${cp.ink}" stroke-width="1.4" />`);
          // Left & Right pins
          pins.push(`<rect x="727" y="${f(cy + off - 3.5)}" width="10" height="7" rx="1.6" fill="${cp.gold}" stroke="${cp.ink}" stroke-width="1.4" />`);
          pins.push(`<rect x="831" y="${f(cy + off - 3.5)}" width="10" height="7" rx="1.6" fill="${cp.gold}" stroke="${cp.ink}" stroke-width="1.4" />`);
        }

        return `
          <g class="vpb-circuit-br">
            <!-- Outgoing traces from top pins -->
            ${T('M 749 1021 L 749 1004 L 740 990', { pulse: true })}
            ${T('M 763 1021 L 763 1008 L 758 996')}
            ${T('M 791 1021 L 791 999', { pulse: true })}
            ${T('M 805 1021 L 805 1011 L 811 1003')}
            ${T('M 819 1021 L 819 1004 L 827 990', { pulse: true })}

            <!-- Outgoing traces from bottom pins -->
            ${T('M 749 1135 L 749 1152 L 740 1166', { pulse: true })}
            ${T('M 763 1135 L 763 1146 L 758 1154')}
            ${T('M 777 1135 L 777 1158', { pulse: true })}
            ${T('M 805 1135 L 805 1148 L 810 1159')}
            ${T('M 819 1135 L 819 1152 L 827 1166', { pulse: true })}

            <!-- Outgoing traces from left pins -->
            ${T('M 727 1043 L 710 1043 L 696 1034', { pulse: true })}
            ${T('M 727 1057 L 714 1057 L 704 1051')}
            ${T('M 727 1071 L 712 1071')}
            ${T('M 727 1085 L 714 1085 L 706 1091')}
            ${T('M 727 1099 L 710 1099 L 700 1104')}
            ${T('M 727 1113 L 710 1113 L 696 1121', { pulse: true })}

            <!-- Outgoing traces from right pins -->
            ${T('M 841 1043 L 858 1043 L 872 1034', { pulse: true })}
            ${T('M 841 1057 L 854 1057 L 864 1051')}
            ${T('M 841 1071 L 856 1071')}
            ${T('M 841 1085 L 854 1085 L 862 1091')}
            ${T('M 841 1099 L 858 1099 L 868 1104')}
            ${T('M 841 1113 L 858 1113 L 872 1121', { pulse: true })}

            <!-- Terminal nodes around microchip -->
            ${N(740, 990)} ${N(758, 996)} ${N(791, 999)} ${N(811, 1003)} ${N(827, 990)}
            ${N(740, 1166)} ${N(758, 1154)} ${N(777, 1158)} ${N(810, 1159)} ${N(827, 1166)}
            ${N(696, 1034)} ${N(704, 1051)} ${N(712, 1071)} ${N(706, 1091)} ${N(700, 1104)} ${N(696, 1121)}
            ${N(872, 1034)} ${N(864, 1051)} ${N(856, 1071)} ${N(862, 1091)} ${N(868, 1104)} ${N(872, 1121)}

            <!-- Metallic pins -->
            <g class="vpb-circuit-chip-pins">
              ${pins.join('')}
            </g>

            <!-- Microchip Body (Sage Outer Casing + Golden Inner Die + Heart) -->
            <g class="vpb-circuit-chip">
              <rect x="736" y="1030" width="96" height="96" rx="8" fill="${cp.sage}" stroke="${cp.ink}" stroke-width="2.0" />
              <rect x="746" y="1040" width="76" height="76" rx="5" fill="${cp.goldLight}" stroke="${cp.ink}" stroke-width="1.8" />
              <path d="M 750 1045 L 818 1045 M 750 1045 L 750 1111" fill="none" stroke="#fff7df" stroke-width="1.2" opacity="0.55" stroke-linecap="round" />
              ${VintagePageBorder._drawCircuitHeart(784, 1079, 1.72, cp, 0.85)}
            </g>
          </g>
        `;
      }

  static _buildCircuitBorderGroup(effW, effH, pal, pageNumber, prefix) {
        const f = VintagePageBorder._fmt;
        const cp = VintagePageBorder._circuitPalette();
        const T = (d, opts) => VintagePageBorder._drawCircuitTrace(d, cp, opts);
        const N = (x, y, r = 4.6, fill = cp.gold) => VintagePageBorder._drawCircuitNode(x, y, r, fill, cp);

        const sTop = 0.72;
        const sBot = 0.60;
        const padTop = 4;
        const padBot = 6;

        // Scaled coordinate spaces keep every node circular while hugging the outer edges tightly
        const effWTop = (effW - padTop * 2) / sTop;
        const dxTop = effWTop - VintagePageBorder.REF_WIDTH;

        const effWBot = (effW - padBot * 2) / sBot;
        const dxBot = effWBot - VintagePageBorder.REF_WIDTH;

        // Align side channels cleanly between top corners (y ~ 181) and bottom corners (y ~ effH - 139)
        const effHSide = (effH - 152) / sTop + 242;

        const safePageNum = pageNumber != null && String(pageNumber).trim() !== ''
          ? String(pageNumber).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
          : '';

        return `
          <g class="vpb-circuit-border">
            <!-- Top Edge: Honeycomb TL + Stepped Span + Neural TR (tightly scaled to outer edge) -->
            <g transform="translate(${padTop}, ${padTop}) scale(${sTop})">
              ${VintagePageBorder._buildCircuitTopSpan(effWTop, cp)}
              ${VintagePageBorder._buildCircuitTopLeft(cp)}
              <g transform="translate(${f(dxTop)}, 0)">
                ${VintagePageBorder._buildCircuitTopRight(cp)}
              </g>
            </g>

            <!-- Left & Right Vertical Circuit Channels (tightly hugged to side edges) -->
            <g transform="translate(${padTop}, 0) scale(${sTop})">
              ${VintagePageBorder._buildCircuitSideEdge(effHSide, cp)}
            </g>
            <g class="vpb-circuit-side-right" transform="translate(${f(effW - padTop)}, 0) scale(${-sTop}, ${sTop})">
              ${VintagePageBorder._buildCircuitSideEdge(effHSide, cp)}
            </g>

            <!-- Bottom Edge: Smaller Honeycomb BL + Stepped Bus + Smaller Heart Microchip BR -->
            <g transform="translate(${padBot}, ${f(effH - padBot)}) scale(${sBot}) translate(0, -1200)">
              <g class="vpb-circuit-bottom-span">
                ${T(`M 162 1166 L ${f(686 + dxBot)} 1166`, { pulse: true })}
                ${T(`M 202 1166 L 216 1152 L ${f(694 + dxBot)} 1152`, { pulse: true })}
                ${T(`M 330 1152 L 344 1138 L ${f(682 + dxBot)} 1138`, { pulse: true })}
                ${N(686 + dxBot, 1166, 4.6, cp.gold)}
                ${N(682 + dxBot, 1138, 4.6, cp.gold)}
                ${VintagePageBorder._drawCircuitDiamond(709 + dxBot, 1152, 15, 15, cp, true)}
              </g>
              ${VintagePageBorder._buildCircuitBottomLeft(cp)}
              <g transform="translate(${f(dxBot)}, 0)">
                ${VintagePageBorder._buildCircuitBottomRight(cp)}
              </g>
            </g>

            <!-- Optional Page Number Slot (tucked cleanly above bottom bus) -->
            <text x="${f(effW * 0.5)}" y="${f(effH - 52)}"
                  text-anchor="middle"
                  class="vpb-page-number"
                  data-vpb-role="page-number"
                  font-family="Georgia, 'Palatino Linotype', 'Book Antiqua', Times, serif"
                  font-size="22"
                  font-weight="500"
                  letter-spacing="0.5"
                  opacity="0.78"
                  fill="${cp.ink}">${safePageNum}</text>
          </g>
        `;
      }

  static _astrolabePalette() {
        return {
          ink: '#4a3828',
          inkSoft: '#6d553d',
          brass: '#d5a352',
          brassLight: '#f0d592',
          brassShade: '#a6752f',
          slate: '#687f8a',
          slateLight: '#8ea4ae',
          slateDark: '#475b66',
          sage: '#99ab7f',
          sageLight: '#c0cca4',
          coral: '#d98a6b',
          coralLight: '#eab197',
          cream: '#fcf5e0',
          lineGold: '#b88946'
        };
      }

  static _drawSparkleStar(cx, cy, r, fill, stroke) {
        const f = VintagePageBorder._fmt;
        const k = r * 0.28;
        const d = [
          `M ${f(cx)} ${f(cy - r)}`,
          `Q ${f(cx + k * 0.55)} ${f(cy - k * 0.55)}, ${f(cx + r)} ${f(cy)}`,
          `Q ${f(cx + k * 0.55)} ${f(cy + k * 0.55)}, ${f(cx)} ${f(cy + r)}`,
          `Q ${f(cx - k * 0.55)} ${f(cy + k * 0.55)}, ${f(cx - r)} ${f(cy)}`,
          `Q ${f(cx - k * 0.55)} ${f(cy - k * 0.55)}, ${f(cx)} ${f(cy - r)} Z`
        ].join(' ');
        return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.05" stroke-linejoin="round" />`;
      }

  static _drawCompassStar(cx, cy, outerR, innerR, points, ap, rotDeg = 0, animSpeed = 0) {
        const f = VintagePageBorder._fmt;
        const step = (Math.PI * 2) / points;
        const baseRad = ((rotDeg - 90) * Math.PI) / 180;
        const facets = [];

        for (let i = 0; i < points; i++) {
          const a = baseRad + i * step;
          const aL = a - step * 0.5;
          const aR = a + step * 0.5;
          const tipR = points >= 8 && i % 2 === 1 ? outerR * 0.68 : outerR;

          const tx = cx + Math.cos(a) * tipR;
          const ty = cy + Math.sin(a) * tipR;
          const lx = cx + Math.cos(aL) * innerR;
          const ly = cy + Math.sin(aL) * innerR;
          const rx = cx + Math.cos(aR) * innerR;
          const ry = cy + Math.sin(aR) * innerR;

          const colL = i % 2 === 0 ? ap.brassLight : ap.cream;
          const colR = i % 2 === 0 ? ap.brassShade : ap.slate;

          facets.push(`<polygon points="${f(cx)},${f(cy)} ${f(lx)},${f(ly)} ${f(tx)},${f(ty)}" fill="${colL}" stroke="${ap.ink}" stroke-width="0.95" stroke-linejoin="round" />`);
          facets.push(`<polygon points="${f(cx)},${f(cy)} ${f(tx)},${f(ty)} ${f(rx)},${f(ry)}" fill="${colR}" stroke="${ap.ink}" stroke-width="0.95" stroke-linejoin="round" />`);
        }

        const animAttr = animSpeed
          ? ` data-vpb-anim="gear" data-vpb-cx="${f(cx)}" data-vpb-cy="${f(cy)}" data-vpb-speed="${f(animSpeed)}"`
          : '';

        return `
          <g class="vpb-compass-star"${animAttr}>
            ${facets.join('')}
            <circle cx="${f(cx)}" cy="${f(cy)}" r="${f(Math.max(2.4, innerR * 0.42))}" fill="${ap.coral}" stroke="${ap.ink}" stroke-width="1.05" />
            <circle cx="${f(cx - 0.6)}" cy="${f(cy - 0.6)}" r="${f(Math.max(0.9, innerR * 0.14))}" fill="${ap.cream}" opacity="0.85" />
          </g>
        `;
      }

  static _drawGraduatedRing(cx, cy, outerR, innerR, tickCount, ap, animSpeed = 0.5) {
        const f = VintagePageBorder._fmt;
        const ticks = [];
        for (let i = 0; i < tickCount; i++) {
          const a = (i * Math.PI * 2) / tickCount;
          const major = i % 4 === 0;
          const r0 = innerR + (major ? 0.5 : (outerR - innerR) * 0.35);
          const r1 = outerR - 0.5;
          ticks.push(
            `<line x1="${f(cx + Math.cos(a) * r0)}" y1="${f(cy + Math.sin(a) * r0)}" x2="${f(cx + Math.cos(a) * r1)}" y2="${f(cy + Math.sin(a) * r1)}" stroke="${ap.ink}" stroke-width="${major ? '1.1' : '0.7'}" opacity="${major ? '0.85' : '0.55'}" />`
          );
        }

        const ringPath = `${VintagePageBorder._buildCircleSubpath(cx, cy, outerR)} ${VintagePageBorder._buildCircleSubpath(cx, cy, innerR)}`;
        const animAttr = animSpeed
          ? ` data-vpb-anim="gear" data-vpb-cx="${f(cx)}" data-vpb-cy="${f(cy)}" data-vpb-speed="${f(animSpeed)}"`
          : '';

        return `
          <g class="vpb-astrolabe-ring"${animAttr}>
            <path d="${ringPath}" fill="${ap.brass}" fill-rule="evenodd" stroke="${ap.ink}" stroke-width="1.25" />
            <circle cx="${f(cx)}" cy="${f(cy)}" r="${f((outerR + innerR) / 2)}" fill="none" stroke="${ap.brassLight}" stroke-width="1.1" opacity="0.6" />
            ${ticks.join('')}
          </g>
        `;
      }

  static _drawMoonPhase(cx, cy, r, phase, ap) {
        const f = VintagePageBorder._fmt;
        let litMarkup = '';
        let rays = '';

        if (phase === 'full') {
          const rayLines = [];
          for (let i = 0; i < 12; i++) {
            const a = (i * Math.PI * 2) / 12;
            const r0 = r + 3.0;
            const r1 = r + (i % 2 === 0 ? 7.6 : 5.0);
            rayLines.push(`<line x1="${f(cx + Math.cos(a) * r0)}" y1="${f(cy + Math.sin(a) * r0)}" x2="${f(cx + Math.cos(a) * r1)}" y2="${f(cy + Math.sin(a) * r1)}" stroke="${ap.lineGold}" stroke-width="${i % 2 === 0 ? '1.25' : '0.9'}" stroke-linecap="round" />`);
          }
          rays = `<g class="vpb-moon-rays">${rayLines.join('')}</g>`;
          litMarkup = `
            <circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${ap.brassLight}" stroke="${ap.ink}" stroke-width="1.35" />
            <circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.78)}" fill="none" stroke="${ap.brassShade}" stroke-width="0.7" opacity="0.45" />
            <circle cx="${f(cx - r * 0.28)}" cy="${f(cy - r * 0.22)}" r="${f(r * 0.16)}" fill="${ap.brass}" opacity="0.55" />
            <circle cx="${f(cx + r * 0.26)}" cy="${f(cy + r * 0.18)}" r="${f(r * 0.21)}" fill="${ap.brass}" opacity="0.48" />
            <circle cx="${f(cx + r * 0.16)}" cy="${f(cy - r * 0.34)}" r="${f(r * 0.10)}" fill="${ap.brass}" opacity="0.5" />
          `;
        } else {
          let litPath = '';
          if (phase === 'waxing-crescent') {
            litPath = `M ${f(cx)} ${f(cy - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(cx)} ${f(cy + r)} A ${f(r * 0.44)} ${f(r)} 0 0 0 ${f(cx)} ${f(cy - r)} Z`;
          } else if (phase === 'first-quarter') {
            litPath = `M ${f(cx)} ${f(cy - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(cx)} ${f(cy + r)} Z`;
          } else if (phase === 'last-quarter') {
            litPath = `M ${f(cx)} ${f(cy - r)} A ${f(r)} ${f(r)} 0 0 0 ${f(cx)} ${f(cy + r)} Z`;
          } else if (phase === 'waning-crescent') {
            litPath = `M ${f(cx)} ${f(cy - r)} A ${f(r)} ${f(r)} 0 0 0 ${f(cx)} ${f(cy + r)} A ${f(r * 0.44)} ${f(r)} 0 0 1 ${f(cx)} ${f(cy - r)} Z`;
          }
          litMarkup = `
            <circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${ap.slate}" stroke="${ap.ink}" stroke-width="1.25" />
            <path d="${litPath}" fill="${ap.brassLight}" stroke="${ap.ink}" stroke-width="1.05" stroke-linejoin="round" />
          `;
        }

        return `<g class="vpb-moon-phase">${rays}${litMarkup}</g>`;
      }

  static _drawCartographicRule(x1, y1, x2, y2, horizontal, ap) {
        const f = VintagePageBorder._fmt;
        const len = horizontal ? (x2 - x1) : (y2 - y1);
        if (len < 12) return '';

        const ticks = [];
        const spacing = 22;
        const count = Math.floor((len - 16) / spacing);
        const startOff = (len - count * spacing) * 0.5;

        for (let i = 0; i <= count; i++) {
          const d = startOff + i * spacing;
          const major = i % 3 === 0;
          if (horizontal) {
            const tx = x1 + d;
            ticks.push(`<line x1="${f(tx)}" y1="${f(y1 - (major ? 4.4 : 2.6))}" x2="${f(tx)}" y2="${f(y1 + (major ? 4.4 : 2.6))}" stroke="${ap.inkSoft}" stroke-width="${major ? '1.0' : '0.7'}" opacity="${major ? '0.72' : '0.45'}" />`);
            if (major && i > 0 && i < count) {
              ticks.push(`<circle cx="${f(tx)}" cy="${f(y1)}" r="1.7" fill="${ap.brassLight}" stroke="${ap.ink}" stroke-width="0.75" />`);
            }
          } else {
            const ty = y1 + d;
            ticks.push(`<line x1="${f(x1 - (major ? 4.4 : 2.6))}" y1="${f(ty)}" x2="${f(x1 + (major ? 4.4 : 2.6))}" y2="${f(ty)}" stroke="${ap.inkSoft}" stroke-width="${major ? '1.0' : '0.7'}" opacity="${major ? '0.72' : '0.45'}" />`);
            if (major && i > 0 && i < count) {
              ticks.push(`<circle cx="${f(x1)}" cy="${f(ty)}" r="1.7" fill="${ap.brassLight}" stroke="${ap.ink}" stroke-width="0.75" />`);
            }
          }
        }

        if (horizontal) {
          return `
            <g class="vpb-carto-rule-h">
              <line x1="${f(x1)}" y1="${f(y1 - 2.6)}" x2="${f(x2)}" y2="${f(y2 - 2.6)}" stroke="${ap.ink}" stroke-width="1.2" stroke-linecap="round" />
              <line x1="${f(x1)}" y1="${f(y1 + 2.6)}" x2="${f(x2)}" y2="${f(y2 + 2.6)}" stroke="${ap.lineGold}" stroke-width="1.1" stroke-linecap="round" />
              ${ticks.join('')}
            </g>
          `;
        }
        return `
          <g class="vpb-carto-rule-v">
            <line x1="${f(x1 - 2.6)}" y1="${f(y1)}" x2="${f(x2 - 2.6)}" y2="${f(y2)}" stroke="${ap.ink}" stroke-width="1.2" stroke-linecap="round" />
            <line x1="${f(x1 + 2.6)}" y1="${f(y1)}" x2="${f(x2 + 2.6)}" y2="${f(y2)}" stroke="${ap.lineGold}" stroke-width="1.1" stroke-linecap="round" />
            ${ticks.join('')}
          </g>
        `;
      }

  static _drawLunaMoth(cx, cy, rotDeg, scale, ap) {
        const f = VintagePageBorder._fmt;
        const halfWing = (flip) => {
          const sx = flip ? -1 : 1;
          return `
            <g transform="scale(${sx}, 1)">
              <!-- Forewing -->
              <path d="M 3 -6 C 11 -18, 28 -24, 37 -16 C 41 -11, 36 1, 25 6 C 17 9, 8 6, 3 2 Z"
                    fill="${ap.sage}" stroke="${ap.ink}" stroke-width="1.35" stroke-linejoin="round" />
              <path d="M 5 -6 C 14 -16, 28 -20, 34 -14 C 28 -11, 17 -7, 6 -3 Z"
                    fill="${ap.brassLight}" opacity="0.65" />
              <!-- Forewing veins -->
              <path d="M 5 -4 Q 18 -11, 31 -13 M 5 -1 Q 17 -3, 27 -2 M 5 1 Q 14 3, 21 5"
                    fill="none" stroke="${ap.ink}" stroke-width="0.7" opacity="0.45" stroke-linecap="round" />
              <!-- Forewing eye-spot (ocellus) -->
              <circle cx="20" cy="-7" r="4.8" fill="${ap.brassLight}" stroke="${ap.ink}" stroke-width="1.05" />
              <circle cx="20" cy="-7" r="2.7" fill="${ap.coral}" stroke="${ap.ink}" stroke-width="0.75" />
              <circle cx="19" cy="-8" r="0.9" fill="${ap.cream}" />

              <!-- Hindwing with graceful swallowtail -->
              <path d="M 3 3 C 14 4, 24 10, 22 19 C 20 25, 13 26, 11 33 C 10 38, 13 42, 10 44 C 7 45, 5 39, 6 33 C 7 27, 4 21, 2 15 Z"
                    fill="${ap.sageLight}" stroke="${ap.ink}" stroke-width="1.3" stroke-linejoin="round" />
              <path d="M 5 7 Q 13 13, 14 21 M 4 11 Q 9 18, 9 27"
                    fill="none" stroke="${ap.ink}" stroke-width="0.65" opacity="0.42" stroke-linecap="round" />
              <circle cx="13" cy="14" r="3.0" fill="${ap.brassLight}" stroke="${ap.ink}" stroke-width="0.9" />
              <circle cx="13" cy="14" r="1.4" fill="${ap.slate}" />
            </g>
          `;
        };

        return `
          <g class="vpb-luna-moth" transform="translate(${f(cx)}, ${f(cy)}) rotate(${f(rotDeg)}) scale(${f(scale)})">
            ${halfWing(false)}
            ${halfWing(true)}

            <!-- Feathered Antennae -->
            <path d="M -2.2 -10 C -5 -17, -10 -21, -14 -20" fill="none" stroke="${ap.ink}" stroke-width="1.2" stroke-linecap="round" />
            <path d="M -4 -14 L -7 -13 M -6.5 -16.8 L -9.5 -15.4 M -9.5 -19 L -12 -17.2" stroke="${ap.ink}" stroke-width="0.85" stroke-linecap="round" />
            <path d="M 2.2 -10 C 5 -17, 10 -21, 14 -20" fill="none" stroke="${ap.ink}" stroke-width="1.2" stroke-linecap="round" />
            <path d="M 4 -14 L 7 -13 M 6.5 -16.8 L 9.5 -15.4 M 9.5 -19 L 12 -17.2" stroke="${ap.ink}" stroke-width="0.85" stroke-linecap="round" />

            <!-- Plump Velvet Body -->
            <ellipse cx="0" cy="-8.5" rx="3.2" ry="3.2" fill="${ap.ink}" />
            <ellipse cx="0" cy="-2" rx="4.2" ry="6.2" fill="${ap.brass}" stroke="${ap.ink}" stroke-width="1.25" />
            <path d="M -3.5 3 C -3.8 11, -2.5 18, 0 20.5 C 2.5 18, 3.8 11, 3.5 3 Z"
                  fill="${ap.cream}" stroke="${ap.ink}" stroke-width="1.25" />
            <path d="M -2.8 8 L 2.8 8 M -2.4 12 L 2.4 12 M -1.8 16 L 1.8 16"
                  stroke="${ap.ink}" stroke-width="0.8" opacity="0.55" stroke-linecap="round" />
            <circle cx="-1.3" cy="-9.4" r="0.8" fill="${ap.cream}" />
            <circle cx="1.3" cy="-9.4" r="0.8" fill="${ap.cream}" />
          </g>
        `;
      }

  static _buildAstrolabeTopLeft(ap, pal) {
        const L = (x, y, a, len, w, bend = 0) => VintagePageBorder._drawLeaf(x, y, a, len, w, pal, bend);
        const S = (x, y, r, fill = ap.brassLight) => VintagePageBorder._drawSparkleStar(x, y, r, fill, ap.ink);

        return `
          <g class="vpb-astrolabe-tl">
            <!-- Graceful Art-Nouveau corner scrolls extending right and down -->
            <g data-vpb-anim="vine" data-vpb-px="56" data-vpb-py="56" data-vpb-seed="0.18">
              <path d="M 88 36 C 110 26, 132 25, 148 36 C 154 40, 152 48, 144 48 C 138 48, 137 42, 142 39"
                    fill="none" stroke="${ap.ink}" stroke-width="2.1" stroke-linecap="round" />
              <path d="M 94 42 C 114 48, 130 50, 142 44"
                    fill="none" stroke="${ap.lineGold}" stroke-width="1.35" stroke-linecap="round" />
              <path d="M 36 88 C 26 110, 25 132, 36 148 C 40 154, 48 152, 48 144 C 48 138, 42 137, 39 142"
                    fill="none" stroke="${ap.ink}" stroke-width="2.1" stroke-linecap="round" />
              <path d="M 42 94 C 48 114, 50 130, 44 142"
                    fill="none" stroke="${ap.lineGold}" stroke-width="1.35" stroke-linecap="round" />

              <!-- Delicate olive sprigs -->
              ${L(102, 31, -46, 15, 5.2, -1.5)}
              ${L(116, 44, 34, 14, 4.8, 1.4)}
              ${L(31, 102, 136, 15, 5.2, 1.5)}
              ${L(44, 116, 56, 14, 4.8, -1.4)}
            </g>

            <!-- Dotted orbital halo -->
            <circle cx="56" cy="56" r="37.5" fill="none" stroke="${ap.inkSoft}" stroke-width="1.05" stroke-dasharray="2.4 4.2" opacity="0.72" />

            <!-- Outer Graduated Brass Degree Ring (rotates slowly during animation) -->
            ${VintagePageBorder._drawGraduatedRing(56, 56, 33, 25.5, 24, ap, 0.5)}

            <!-- Inner Slate Celestial Disc -->
            <circle cx="56" cy="56" r="24" fill="${ap.slate}" stroke="${ap.ink}" stroke-width="1.25" />
            <circle cx="56" cy="56" r="19.5" fill="none" stroke="${ap.brassLight}" stroke-width="0.85" stroke-dasharray="2 3" opacity="0.65" />

            <!-- Tilted Brass Ecliptic Orbit Ring -->
            <ellipse cx="56" cy="56" rx="22" ry="10.5" transform="rotate(-32, 56, 56)" fill="none" stroke="${ap.brassLight}" stroke-width="1.3" opacity="0.85" />
            <circle cx="74" cy="45" r="2.7" fill="${ap.coral}" stroke="${ap.ink}" stroke-width="0.9" />

            <!-- Golden Crescent Moon nestled inside Astrolabe -->
            <path d="M 52 39 A 16 16 0 1 0 70 66 A 12.6 12.6 0 1 1 52 39 Z"
                  fill="${ap.brassLight}" stroke="${ap.ink}" stroke-width="1.2" stroke-linejoin="round" />

            <!-- Crisp Star inside Crescent -->
            ${S(62, 53, 6.2, ap.cream)}
            ${S(97, 56, 4.4, ap.brassLight)}
            ${S(56, 97, 4.4, ap.brassLight)}
            ${S(160, 36, 4.6, ap.brassLight)}
            ${S(36, 160, 4.6, ap.brassLight)}
          </g>
        `;
      }

  static _buildAstrolabeTopRight(ap, pal) {
        const L = (x, y, a, len, w, bend = 0) => VintagePageBorder._drawLeaf(x, y, a, len, w, pal, bend);
        const S = (x, y, r, fill = ap.brassLight) => VintagePageBorder._drawSparkleStar(x, y, r, fill, ap.ink);
        const cx = 840;
        const cy = 56;

        return `
          <g class="vpb-astrolabe-tr">
            <!-- Mirrored Art-Nouveau corner scrolls extending left and down -->
            <g data-vpb-anim="vine" data-vpb-px="${cx}" data-vpb-py="${cy}" data-vpb-seed="0.47">
              <path d="M 808 36 C 786 26, 764 25, 748 36 C 742 40, 744 48, 752 48 C 758 48, 759 42, 754 39"
                    fill="none" stroke="${ap.ink}" stroke-width="2.1" stroke-linecap="round" />
              <path d="M 802 42 C 782 48, 766 50, 754 44"
                    fill="none" stroke="${ap.lineGold}" stroke-width="1.35" stroke-linecap="round" />
              <path d="M 860 88 C 870 110, 871 132, 860 148 C 856 154, 848 152, 848 144 C 848 138, 854 137, 857 142"
                    fill="none" stroke="${ap.ink}" stroke-width="2.1" stroke-linecap="round" />
              <path d="M 854 94 C 848 114, 846 130, 852 142"
                    fill="none" stroke="${ap.lineGold}" stroke-width="1.35" stroke-linecap="round" />

              ${L(794, 31, -134, 15, 5.2, 1.5)}
              ${L(780, 44, 146, 14, 4.8, -1.4)}
              ${L(865, 102, 44, 15, 5.2, -1.5)}
              ${L(852, 116, 124, 14, 4.8, 1.4)}
            </g>

            <!-- Outer Orbit & Graduated Ring -->
            <circle cx="${cx}" cy="${cy}" r="37.5" fill="none" stroke="${ap.inkSoft}" stroke-width="1.05" stroke-dasharray="2.4 4.2" opacity="0.72" />
            ${VintagePageBorder._drawGraduatedRing(cx, cy, 33, 26.5, 16, ap, -0.5)}
            <circle cx="${cx}" cy="${cy}" r="25" fill="${ap.cream}" stroke="${ap.ink}" stroke-width="1.15" />

            <!-- Faceted 8-Point Cartographic Compass Rose -->
            ${VintagePageBorder._drawCompassStar(cx, cy, 25.5, 6.8, 8, ap, 0, 0.5)}

            <!-- Orbiting Planet Beads & Twinkling Stars -->
            <circle cx="803" cy="64" r="3.0" fill="${ap.sage}" stroke="${ap.ink}" stroke-width="1.0" />
            <circle cx="848" cy="93" r="3.0" fill="${ap.coral}" stroke="${ap.ink}" stroke-width="1.0" />
            ${S(736, 36, 4.6, ap.brassLight)}
            ${S(860, 160, 4.6, ap.brassLight)}
          </g>
        `;
      }

  static _buildAstrolabeBottomLeft(ap, pal, pageNumber) {
        const L = (x, y, a, len, w, bend = 0) => VintagePageBorder._drawLeaf(x, y, a, len, w, pal, bend);
        const S = (x, y, r, fill = ap.brassLight) => VintagePageBorder._drawSparkleStar(x, y, r, fill, ap.ink);
        const cx = 56;
        const cy = 1144;

        const safePageNum = pageNumber != null && String(pageNumber).trim() !== ''
          ? String(pageNumber).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
          : '';

        // 8-lobed scalloped Art-Nouveau medallion frame
        const lobes = [];
        for (let i = 0; i < 8; i++) {
          const a0 = (i * Math.PI * 2) / 8;
          const aMid = a0 + Math.PI / 8;
          const a1 = a0 + Math.PI / 4;
          const rIn = 27.5;
          const rOut = 34.5;
          const x0 = cx + Math.cos(a0) * rIn;
          const y0 = cy + Math.sin(a0) * rIn;
          const xm = cx + Math.cos(aMid) * rOut;
          const ym = cy + Math.sin(aMid) * rOut;
          const x1 = cx + Math.cos(a1) * rIn;
          const y1 = cy + Math.sin(a1) * rIn;
          if (i === 0) lobes.push(`M ${VintagePageBorder._fmt(x0)} ${VintagePageBorder._fmt(y0)}`);
          lobes.push(`Q ${VintagePageBorder._fmt(xm)} ${VintagePageBorder._fmt(ym)}, ${VintagePageBorder._fmt(x1)} ${VintagePageBorder._fmt(y1)}`);
        }
        lobes.push('Z');

        return `
          <g class="vpb-astrolabe-bl">
            <!-- Scrollwork radiating up and right -->
            <g data-vpb-anim="vine" data-vpb-px="${cx}" data-vpb-py="${cy}" data-vpb-seed="0.72">
              <path d="M 36 1112 C 26 1090, 25 1068, 36 1052 C 40 1046, 48 1048, 48 1056 C 48 1062, 42 1063, 39 1058"
                    fill="none" stroke="${ap.ink}" stroke-width="2.1" stroke-linecap="round" />
              <path d="M 42 1106 C 48 1086, 50 1070, 44 1058"
                    fill="none" stroke="${ap.lineGold}" stroke-width="1.35" stroke-linecap="round" />
              <path d="M 88 1164 C 110 1174, 132 1175, 148 1164 C 154 1160, 152 1152, 144 1152 C 138 1152, 137 1158, 142 1161"
                    fill="none" stroke="${ap.ink}" stroke-width="2.1" stroke-linecap="round" />
              <path d="M 94 1158 C 114 1152, 130 1150, 142 1156"
                    fill="none" stroke="${ap.lineGold}" stroke-width="1.35" stroke-linecap="round" />

              ${L(31, 1098, -136, 15, 5.2, -1.5)}
              ${L(44, 1084, -56, 14, 4.8, 1.4)}
              ${L(102, 1169, 46, 15, 5.2, 1.5)}
              ${L(116, 1156, -34, 14, 4.8, -1.4)}
            </g>

            <!-- Scalloped Brass & Cream Page-Number Medallion -->
            <path d="${lobes.join(' ')}" fill="${ap.brass}" stroke="${ap.ink}" stroke-width="1.35" stroke-linejoin="round" />
            <circle cx="${cx}" cy="${cy}" r="24.5" fill="${ap.cream}" stroke="${ap.ink}" stroke-width="1.25" />
            <circle cx="${cx}" cy="${cy}" r="21.0" fill="none" stroke="${ap.lineGold}" stroke-width="0.9" stroke-dasharray="2.5 2.5" />

            <!-- Cardinal Accent Dots -->
            <circle cx="${cx}" cy="${cy - 28.5}" r="2.1" fill="${ap.coral}" stroke="${ap.ink}" stroke-width="0.8" />
            <circle cx="${cx + 28.5}" cy="${cy}" r="2.1" fill="${ap.sage}" stroke="${ap.ink}" stroke-width="0.8" />
            <circle cx="${cx}" cy="${cy + 28.5}" r="2.1" fill="${ap.slate}" stroke="${ap.ink}" stroke-width="0.8" />
            <circle cx="${cx - 28.5}" cy="${cy}" r="2.1" fill="${ap.brassLight}" stroke="${ap.ink}" stroke-width="0.8" />

            <!-- Live-Swappable Page Number -->
            <text x="${cx}" y="${cy + 8}"
                  text-anchor="middle"
                  class="vpb-page-number"
                  data-vpb-role="page-number"
                  font-family="Georgia, 'Palatino Linotype', 'Book Antiqua', Times, serif"
                  font-size="24"
                  font-weight="600"
                  letter-spacing="0.4"
                  fill="${ap.ink}">${safePageNum}</text>

            ${S(36, 1040, 4.6, ap.brassLight)}
            ${S(160, 1164, 4.6, ap.brassLight)}
          </g>
        `;
      }

  static _buildAstrolabeBottomRight(ap, pal) {
        const L = (x, y, a, len, w, bend = 0) => VintagePageBorder._drawLeaf(x, y, a, len, w, pal, bend);
        const S = (x, y, r, fill = ap.brassLight) => VintagePageBorder._drawSparkleStar(x, y, r, fill, ap.ink);
        const cx = 838;
        const cy = 1142;

        return `
          <g class="vpb-astrolabe-br">
            <!-- Graceful corner scrolls extending up and left -->
            <g data-vpb-anim="vine" data-vpb-px="${cx}" data-vpb-py="${cy}" data-vpb-seed="0.89">
              <path d="M 860 1106 C 870 1086, 871 1066, 860 1052 C 856 1046, 848 1048, 848 1056 C 848 1062, 854 1063, 857 1058"
                    fill="none" stroke="${ap.ink}" stroke-width="2.1" stroke-linecap="round" />
              <path d="M 854 1100 C 848 1082, 846 1068, 852 1058"
                    fill="none" stroke="${ap.lineGold}" stroke-width="1.35" stroke-linecap="round" />
              <path d="M 804 1164 C 784 1174, 764 1175, 748 1164 C 742 1160, 744 1152, 752 1152 C 758 1152, 759 1158, 754 1161"
                    fill="none" stroke="${ap.ink}" stroke-width="2.1" stroke-linecap="round" />
              <path d="M 798 1158 C 780 1152, 766 1150, 754 1156"
                    fill="none" stroke="${ap.lineGold}" stroke-width="1.35" stroke-linecap="round" />

              ${L(865, 1094, -44, 15, 5.2, 1.5)}
              ${L(852, 1082, -124, 14, 4.8, -1.4)}
              ${L(794, 1169, 134, 15, 5.2, -1.5)}
              ${L(780, 1156, -146, 14, 4.8, 1.4)}
            </g>

            <!-- Subtle celestial halo arc behind the moth -->
            <circle cx="${cx}" cy="${cy}" r="34" fill="none" stroke="${ap.lineGold}" stroke-width="1.05" stroke-dasharray="2.4 4.0" opacity="0.65" />

            <!-- Perched Vintage Luna Moth facing inward toward the story -->
            <g data-vpb-anim="flower" data-vpb-cx="${cx}" data-vpb-cy="${cy}" data-vpb-seed="0.33" transform="translate(${cx}, ${cy})">
              ${VintagePageBorder._drawLunaMoth(0, 0, -45, 0.96, ap)}
            </g>

            <!-- Starlight sparkles around antennae -->
            ${S(806, 1110, 5.4, ap.brassLight)}
            ${S(794, 1124, 3.4, ap.cream)}
            ${S(822, 1098, 3.2, ap.coralLight)}
            ${S(860, 1040, 4.6, ap.brassLight)}
            ${S(736, 1164, 4.6, ap.brassLight)}
          </g>
        `;
      }

  static _buildAstrolabeSideMedallion(cx, cy, flipX, ap, pal) {
        const f = VintagePageBorder._fmt;
        const dir = flipX ? -1 : 1;
        const L = (x, y, a, len, w, bend = 0) => VintagePageBorder._drawLeaf(x, y, a, len, w, pal, bend);
        const S = (x, y, r, fill = ap.brassLight) => VintagePageBorder._drawSparkleStar(x, y, r, fill, ap.ink);

        return `
          <g class="vpb-astrolabe-side-medallion">
            <!-- Symmetrical botanical leaves flanking the vesica -->
            ${L(cx + dir * 4, cy - 28, flipX ? -128 : -52, 15, 5.0, dir * -1.4)}
            ${L(cx + dir * 4, cy + 28, flipX ? 128 : 52, 15, 5.0, dir * 1.4)}

            <!-- Pointed Vesica / Astrolabe Lozenge -->
            <path d="M ${f(cx)} ${f(cy - 36)} Q ${f(cx + 18)} ${f(cy)}, ${f(cx)} ${f(cy + 36)} Q ${f(cx - 18)} ${f(cy)}, ${f(cx)} ${f(cy - 36)} Z"
                  fill="${ap.slate}" stroke="${ap.ink}" stroke-width="1.35" stroke-linejoin="round" />
            <path d="M ${f(cx)} ${f(cy - 28)} Q ${f(cx + 12.5)} ${f(cy)}, ${f(cx)} ${f(cy + 28)} Q ${f(cx - 12.5)} ${f(cy)}, ${f(cx)} ${f(cy - 28)} Z"
                  fill="${ap.cream}" stroke="${ap.lineGold}" stroke-width="1.0" />

            <!-- Spinning 8-point miniature compass star -->
            ${VintagePageBorder._drawCompassStar(cx, cy, 10.5, 3.2, 8, ap, 0, flipX ? -1.0 : 1.0)}

            <!-- Opposing Top & Bottom Crescent Finials -->
            <path d="M ${f(cx - 6.5)} ${f(cy - 44)} A 7 7 0 0 0 ${f(cx + 6.5)} ${f(cy - 44)} A 5.5 5.5 0 0 1 ${f(cx - 6.5)} ${f(cy - 44)} Z"
                  fill="${ap.brassLight}" stroke="${ap.ink}" stroke-width="1.0" />
            <path d="M ${f(cx - 6.5)} ${f(cy + 44)} A 7 7 0 0 1 ${f(cx + 6.5)} ${f(cy + 44)} A 5.5 5.5 0 0 0 ${f(cx - 6.5)} ${f(cy + 44)} Z"
                  fill="${ap.brassLight}" stroke="${ap.ink}" stroke-width="1.0" />

            ${S(cx, cy - 53, 3.8, ap.brassLight)}
            ${S(cx, cy + 53, 3.8, ap.brassLight)}
          </g>
        `;
      }

  static _buildAstrolabeBorderGroup(effW, effH, pal, pageNumber, prefix) {
        const f = VintagePageBorder._fmt;
        const ap = VintagePageBorder._astrolabePalette();
        const dxRight = effW - VintagePageBorder.REF_WIDTH;
        const dyBottom = effH - VintagePageBorder.REF_HEIGHT;
        const midX = effW * 0.5;
        const midY = effH * 0.5;
        const L = (x, y, a, len, w, bend = 0) => VintagePageBorder._drawLeaf(x, y, a, len, w, pal, bend);
        const S = (x, y, r, fill = ap.brassLight) => VintagePageBorder._drawSparkleStar(x, y, r, fill, ap.ink);

        return `
          <g class="vpb-astrolabe-border">
            <!-- Top Edge: Double Cartographic Rails + Central 5-Stage Lunar Phase Sequence -->
            ${VintagePageBorder._drawCartographicRule(170, 36, midX - 102, 36, true, ap)}
            ${VintagePageBorder._drawCartographicRule(midX + 102, 36, effW - 170, 36, true, ap)}
            <g class="vpb-lunar-centerpiece">
              <path d="M ${f(midX - 92)} 36 Q ${f(midX)} 12, ${f(midX + 92)} 36" fill="none" stroke="${ap.inkSoft}" stroke-width="0.95" stroke-dasharray="2.4 3.8" opacity="0.65" />
              <path d="M ${f(midX - 92)} 36 Q ${f(midX)} 60, ${f(midX + 92)} 36" fill="none" stroke="${ap.inkSoft}" stroke-width="0.95" stroke-dasharray="2.4 3.8" opacity="0.65" />
              ${VintagePageBorder._drawMoonPhase(midX - 68, 36, 8.2, 'waxing-crescent', ap)}
              ${VintagePageBorder._drawMoonPhase(midX - 36, 36, 9.8, 'first-quarter', ap)}
              ${VintagePageBorder._drawMoonPhase(midX, 36, 13.0, 'full', ap)}
              ${VintagePageBorder._drawMoonPhase(midX + 36, 36, 9.8, 'last-quarter', ap)}
              ${VintagePageBorder._drawMoonPhase(midX + 68, 36, 8.2, 'waning-crescent', ap)}
              ${S(midX - 92, 36, 4.8, ap.brassLight)}
              ${S(midX + 92, 36, 4.8, ap.brassLight)}
            </g>

            <!-- Bottom Edge: Cartographic Surveyor Rails + Central Compass Lozenge -->
            ${VintagePageBorder._drawCartographicRule(170, effH - 36, midX - 56, effH - 36, true, ap)}
            ${VintagePageBorder._drawCartographicRule(midX + 56, effH - 36, effW - 170, effH - 36, true, ap)}
            <g class="vpb-bottom-centerpiece">
              ${L(midX - 34, effH - 36, -155, 16, 5.2, -1.6)}
              ${L(midX + 34, effH - 36, -25, 16, 5.2, 1.6)}
              <path d="M ${f(midX - 38)} ${f(effH - 36)} Q ${f(midX)} ${f(effH - 52)}, ${f(midX + 38)} ${f(effH - 36)} Q ${f(midX)} ${f(effH - 20)}, ${f(midX - 38)} ${f(effH - 36)} Z"
                    fill="${ap.slate}" stroke="${ap.ink}" stroke-width="1.35" stroke-linejoin="round" />
              <path d="M ${f(midX - 28)} ${f(effH - 36)} Q ${f(midX)} ${f(effH - 47)}, ${f(midX + 28)} ${f(effH - 36)} Q ${f(midX)} ${f(effH - 25)}, ${f(midX - 28)} ${f(effH - 36)} Z"
                    fill="${ap.cream}" stroke="${ap.lineGold}" stroke-width="0.95" />
              ${VintagePageBorder._drawCompassStar(midX, effH - 36, 11, 3.3, 8, ap, 0, -1.0)}
              ${S(midX - 48, effH - 36, 4.4, ap.brassLight)}
              ${S(midX + 48, effH - 36, 4.4, ap.brassLight)}
            </g>

            <!-- Left & Right Vertical Cartographic Rails + Midpoint Vesica Medallions -->
            ${VintagePageBorder._drawCartographicRule(36, 170, 36, midY - 62, false, ap)}
            ${VintagePageBorder._drawCartographicRule(36, midY + 62, 36, effH - 170, false, ap)}
            ${VintagePageBorder._buildAstrolabeSideMedallion(36, midY, false, ap, pal)}

            ${VintagePageBorder._drawCartographicRule(effW - 36, 170, effW - 36, midY - 62, false, ap)}
            ${VintagePageBorder._drawCartographicRule(effW - 36, midY + 62, effW - 36, effH - 170, false, ap)}
            ${VintagePageBorder._buildAstrolabeSideMedallion(effW - 36, midY, true, ap, pal)}

            <!-- Four Distinct Bespoke Corners -->
            ${VintagePageBorder._buildAstrolabeTopLeft(ap, pal)}
            <g transform="translate(${f(dxRight)}, 0)">
              ${VintagePageBorder._buildAstrolabeTopRight(ap, pal)}
            </g>
            <g transform="translate(0, ${f(dyBottom)})">
              ${VintagePageBorder._buildAstrolabeBottomLeft(ap, pal, pageNumber)}
            </g>
            <g transform="translate(${f(dxRight)}, ${f(dyBottom)})">
              ${VintagePageBorder._buildAstrolabeBottomRight(ap, pal)}
            </g>
          </g>
        `;
      }

  static _nauticalPalette() {
        return {
          ink: '#473728',
          inkSoft: '#6a533c',
          seaTeal: '#5d8387',
          seaLight: '#94b5b4',
          seaDeep: '#3d5e65',
          coral: '#d98566',
          coralLight: '#ebb197',
          brass: '#d5a04e',
          brassLight: '#f2d896',
          brassShade: '#a4722c',
          kelp: '#8fa377',
          kelpLight: '#bac99e',
          rope: '#cba46a',
          cream: '#fcf6e3'
        };
      }

  static _drawNauticalNeatline(x1, y1, x2, y2, horizontal, np, innerSide = 1) {
        const f = VintagePageBorder._fmt;
        const len = horizontal ? (x2 - x1) : (y2 - y1);
        if (len < 14) return '';

        const barW = 5.4;
        const half = barW / 2;
        const segCount = Math.max(2, Math.round(len / 28));
        const segLen = len / segCount;
        const segs = [];

        for (let i = 0; i < segCount; i++) {
          const fill = i % 2 === 0 ? np.seaTeal : np.cream;
          if (horizontal) {
            segs.push(`<rect x="${f(x1 + i * segLen)}" y="${f(y1 - half)}" width="${f(segLen)}" height="${f(barW)}" fill="${fill}" stroke="${np.ink}" stroke-width="0.95" />`);
          } else {
            segs.push(`<rect x="${f(x1 - half)}" y="${f(y1 + i * segLen)}" width="${f(barW)}" height="${f(segLen)}" fill="${fill}" stroke="${np.ink}" stroke-width="0.95" />`);
          }
        }

        const guideOffset = innerSide * (half + 4.4);
        const guideLine = horizontal
          ? `<line x1="${f(x1)}" y1="${f(y1 + guideOffset)}" x2="${f(x2)}" y2="${f(y2 + guideOffset)}" stroke="${np.brass}" stroke-width="1.05" opacity="0.78" stroke-linecap="round" />`
          : `<line x1="${f(x1 + guideOffset)}" y1="${f(y1)}" x2="${f(x2 + guideOffset)}" y2="${f(y2)}" stroke="${np.brass}" stroke-width="1.05" opacity="0.78" stroke-linecap="round" />`;

        return `
          <g class="vpb-nautical-neatline">
            ${segs.join('')}
            ${guideLine}
          </g>
        `;
      }

  static _drawNautilusShell(cx, cy, rotDeg, np) {
        const f = VintagePageBorder._fmt;
        const a = 2.05;
        const b = 0.215;
        const kInner = Math.exp(-2 * Math.PI * b);
        const tStart = 1.65 * Math.PI;
        const tEnd = 4.08 * Math.PI;
        const chambers = 16;
        const dt = (tEnd - tStart) / chambers;

        const pt = (r, t) => [Math.cos(t) * r, Math.sin(t) * r];
        const chamberShades = [
          '#c97759', '#cf8062', '#d58a6b', '#db9474',
          '#e09e7e', '#e4a988', '#e8b393', '#ecc09f',
          '#efd0ae', '#f2d9ba', '#f5e1c5', '#f7e7cf',
          '#f9ecd8', '#faf1df', '#fbf3e4', '#fcf6e8'
        ];

        const chamberPaths = [];
        for (let i = 0; i < chambers; i++) {
          const t0 = tStart + i * dt;
          const t1 = t0 + dt;
          const tMid = (t0 + t1) * 0.5;

          const r0 = a * Math.exp(b * t0);
          const r1 = a * Math.exp(b * t1);
          const rMid = a * Math.exp(b * tMid);
          const ri0 = r0 * kInner;
          const ri1 = r1 * kInner;

          const [ox0, oy0] = pt(r0, t0);
          const [oxM, oyM] = pt(rMid * 1.015, tMid);
          const [ox1, oy1] = pt(r1, t1);
          const [ix1, iy1] = pt(ri1, t1);
          const [ix0, iy0] = pt(ri0, t0);

          // Gently curved septum wall bowing back toward the inner whorl
          const rSep0 = (r0 + ri0) * 0.5;
          const rSep1 = (r1 + ri1) * 0.5;
          const [sx0, sy0] = pt(rSep0, t0 - dt * 0.38);
          const [sx1, sy1] = pt(rSep1, t1 - dt * 0.38);

          const fill = chamberShades[Math.min(chamberShades.length - 1, i)];
          const d = [
            `M ${f(ox0)} ${f(oy0)}`,
            `Q ${f(oxM)} ${f(oyM)}, ${f(ox1)} ${f(oy1)}`,
            `Q ${f(sx1)} ${f(sy1)}, ${f(ix1)} ${f(iy1)}`,
            `L ${f(ix0)} ${f(iy0)}`,
            `Q ${f(sx0)} ${f(sy0)}, ${f(ox0)} ${f(oy0)} Z`
          ].join(' ');

          chamberPaths.push(`<path d="${d}" fill="${fill}" stroke="${np.ink}" stroke-width="1.15" stroke-linejoin="round" />`);

          // Subtle pearlescent sheen stripe inside outer chambers
          if (i >= 6) {
            const [hx0, hy0] = pt(r0 * 0.84, t0 + dt * 0.16);
            const [hx1, hy1] = pt(r1 * 0.84, t1 - dt * 0.16);
            chamberPaths.push(`<line x1="${f(hx0)}" y1="${f(hy0)}" x2="${f(hx1)}" y2="${f(hy1)}" stroke="#ffffff" stroke-width="1.2" opacity="0.45" stroke-linecap="round" />`);
          }
        }

        // Inner logarithmic eye spiral
        const eyePts = [];
        for (let s = 0; s <= 28; s++) {
          const t = (s / 28) * tStart;
          const r = a * Math.exp(b * t);
          const [x, y] = pt(r, t);
          eyePts.push(`${s === 0 ? 'M' : 'L'} ${f(x)} ${f(y)}`);
        }

        return `
          <g class="vpb-nautilus-shell" transform="translate(${f(cx)}, ${f(cy)}) rotate(${f(rotDeg)})">
            <circle cx="0" cy="0" r="8.4" fill="${np.coral}" stroke="${np.ink}" stroke-width="1.15" />
            ${chamberPaths.join('')}
            <path d="${eyePts.join(' ')}" fill="none" stroke="${np.ink}" stroke-width="1.25" stroke-linecap="round" />
            <circle cx="0" cy="0" r="2.2" fill="${np.brassLight}" stroke="${np.ink}" stroke-width="0.9" />
          </g>
        `;
      }

  static _drawShipsWheel(cx, cy, np, animSpeed = 0.5) {
        const f = VintagePageBorder._fmt;
        const outerR = 25.5;
        const innerR = 19.6;
        const hubR = 7.6;
        const handleTipR = 35.2;
        const spokes = [];
        const rivets = [];

        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI * 2) / 8;
          const deg = (i * 360) / 8;
          // Turned baluster spoke & handle extending smoothly from hub past rim
          spokes.push(`
            <g transform="rotate(${f(deg)}, ${f(cx)}, ${f(cy)})">
              <path d="M ${f(cx - 2.1)} ${f(cy - hubR + 1)} L ${f(cx - 1.6)} ${f(cy - innerR - 0.5)} L ${f(cx + 1.6)} ${f(cy - innerR - 0.5)} L ${f(cx + 2.1)} ${f(cy - hubR + 1)} Z"
                    fill="${np.brassShade}" stroke="${np.ink}" stroke-width="1.05" stroke-linejoin="round" />
              <path d="M ${f(cx - 1.8)} ${f(cy - outerR + 0.5)}
                       C ${f(cx - 3.2)} ${f(cy - outerR - 3.0)}, ${f(cx - 3.1)} ${f(cy - outerR - 6.2)}, ${f(cx - 1.4)} ${f(cy - handleTipR + 2.2)}
                       Q ${f(cx)} ${f(cy - handleTipR - 0.8)}, ${f(cx + 1.4)} ${f(cy - handleTipR + 2.2)}
                       C ${f(cx + 3.1)} ${f(cy - outerR - 6.2)}, ${f(cx + 3.2)} ${f(cy - outerR - 3.0)}, ${f(cx + 1.8)} ${f(cy - outerR + 0.5)} Z"
                    fill="${np.brass}" stroke="${np.ink}" stroke-width="1.15" stroke-linejoin="round" />
              <line x1="${f(cx - 0.6)}" y1="${f(cy - outerR - 2)}" x2="${f(cx - 0.5)}" y2="${f(cy - handleTipR + 3.2)}" stroke="${np.brassLight}" stroke-width="0.9" opacity="0.75" stroke-linecap="round" />
            </g>
          `);
          const midR = (outerR + innerR) * 0.5;
          rivets.push(`<circle cx="${f(cx + Math.cos(a) * midR)}" cy="${f(cy + Math.sin(a) * midR)}" r="1.5" fill="${np.brassLight}" stroke="${np.ink}" stroke-width="0.75" />`);
        }

        const rimPath = `${VintagePageBorder._buildCircleSubpath(cx, cy, outerR)} ${VintagePageBorder._buildCircleSubpath(cx, cy, innerR)}`;

        return `
          <g class="vpb-ships-wheel" data-vpb-anim="gear" data-vpb-cx="${f(cx)}" data-vpb-cy="${f(cy)}" data-vpb-speed="${f(animSpeed)}">
            ${spokes.join('')}
            <path d="${rimPath}" fill="${np.brass}" fill-rule="evenodd" stroke="${np.ink}" stroke-width="1.35" />
            <circle cx="${f(cx)}" cy="${f(cy)}" r="${f((outerR + innerR) * 0.5)}" fill="none" stroke="${np.brassLight}" stroke-width="1.2" opacity="0.65" />
            ${rivets.join('')}
            <circle cx="${f(cx)}" cy="${f(cy)}" r="${f(hubR)}" fill="${np.brass}" stroke="${np.ink}" stroke-width="1.3" />
            <circle cx="${f(cx)}" cy="${f(cy)}" r="3.6" fill="${np.seaTeal}" stroke="${np.ink}" stroke-width="1.05" />
            <circle cx="${f(cx - 0.9)}" cy="${f(cy - 0.9)}" r="1.1" fill="${np.cream}" opacity="0.85" />
          </g>
        `;
      }

  static _drawScallopCrest(cx, cy, np) {
        const f = VintagePageBorder._fmt;
        const ribs = 9;
        const fanStart = -152;
        const fanEnd = -28;
        const step = (fanEnd - fanStart) / ribs;
        const ribPaths = [];

        for (let i = 0; i < ribs; i++) {
          const a0 = ((fanStart + i * step) * Math.PI) / 180;
          const a1 = ((fanStart + (i + 1) * step) * Math.PI) / 180;
          const aM = (a0 + a1) * 0.5;
          const r = 21.5 + Math.sin(((i + 0.5) / ribs) * Math.PI) * 5.2;
          const baseY = cy + 12;

          const x0 = cx + Math.cos(a0) * (r * 0.92);
          const y0 = baseY + Math.sin(a0) * (r * 0.92);
          const xm = cx + Math.cos(aM) * (r * 1.12);
          const ym = baseY + Math.sin(aM) * (r * 1.12);
          const x1 = cx + Math.cos(a1) * (r * 0.92);
          const y1 = baseY + Math.sin(a1) * (r * 0.92);

          const fill = i % 2 === 0 ? np.coralLight : np.cream;
          ribPaths.push(`<path d="M ${f(cx)} ${f(baseY)} L ${f(x0)} ${f(y0)} Q ${f(xm)} ${f(ym)}, ${f(x1)} ${f(y1)} Z" fill="${fill}" stroke="${np.ink}" stroke-width="1.1" stroke-linejoin="round" />`);
        }

        const wave = (flip) => {
          const sx = flip ? -1 : 1;
          return `
            <g transform="translate(${f(cx)}, ${f(cy)}) scale(${sx}, 1)">
              <path d="M 24 3 C 38 -11, 56 -12, 68 -2 C 74 3, 72 11, 64 11 C 59 11, 58 6, 62 3"
                    fill="none" stroke="${np.ink}" stroke-width="2.0" stroke-linecap="round" />
              <path d="M 24 3 C 38 -11, 56 -12, 68 -2 C 74 3, 72 11, 64 11 C 59 11, 58 6, 62 3"
                    fill="none" stroke="${np.seaLight}" stroke-width="0.9" stroke-linecap="round" />
              <path d="M 32 8 C 46 14, 62 14, 78 4 C 84 0, 82 -6, 77 -5"
                    fill="none" stroke="${np.seaTeal}" stroke-width="1.5" stroke-linecap="round" />
              <circle cx="48" cy="-11" r="2.2" fill="${np.cream}" stroke="${np.ink}" stroke-width="0.85" />
              <circle cx="84" cy="2" r="2.5" fill="${np.brassLight}" stroke="${np.ink}" stroke-width="0.9" />
            </g>
          `;
        };

        return `
          <g class="vpb-scallop-crest">
            ${wave(false)}
            ${wave(true)}
            <!-- Scallop hinge ears -->
            <path d="M ${f(cx - 12)} ${f(cy + 12)} L ${f(cx - 7)} ${f(cy + 17)} L ${f(cx + 7)} ${f(cy + 17)} L ${f(cx + 12)} ${f(cy + 12)} Z"
                  fill="${np.brass}" stroke="${np.ink}" stroke-width="1.15" stroke-linejoin="round" />
            ${ribPaths.join('')}
            <circle cx="${f(cx)}" cy="${f(cy + 11.5)}" r="3.4" fill="${np.cream}" stroke="${np.ink}" stroke-width="1.1" />
          </g>
        `;
      }

  static _drawSeahorse(cx, cy, scale, np) {
        const f = VintagePageBorder._fmt;
        return `
          <g class="vpb-seahorse" data-vpb-anim="flower" data-vpb-cx="${f(cx)}" data-vpb-cy="${f(cy)}" data-vpb-seed="0.41" transform="translate(${f(cx)}, ${f(cy)})">
            <g transform="scale(${f(scale)})">
              <!-- Delicate ribbed dorsal fin -->
              <path d="M 10 -6 C 21 -12, 29 -6, 28 4 C 27 12, 18 15, 9 11 Z"
                    fill="${np.seaLight}" stroke="${np.ink}" stroke-width="1.25" stroke-linejoin="round" />
              <path d="M 11 -3 L 25 -5 M 11 1 L 26 2 M 10 5 L 24 8 M 10 8 L 20 11"
                    stroke="${np.ink}" stroke-width="0.75" opacity="0.55" stroke-linecap="round" />

              <!-- Tiny ear/pectoral fin -->
              <path d="M 6 -20 C 12 -24, 16 -20, 14 -15 C 12 -13, 8 -14, 6 -16 Z"
                    fill="${np.seaLight}" stroke="${np.ink}" stroke-width="1.05" />

              <!-- Coronet ridge spikes along crest & back -->
              <path d="M -2 -32 L -4 -37 L 1 -33 L 5 -37 L 6 -31 L 11 -33 L 9 -26"
                    fill="${np.brass}" stroke="${np.ink}" stroke-width="1.1" stroke-linejoin="round" />

              <!-- Main graceful S-curved seahorse body & curled tail -->
              <path d="M -22 -22 C -17 -23, -12 -25, -8 -28 C -4 -32, 3 -33, 8 -28 C 12 -24, 11 -16, 7 -11
                       C 13 -5, 16 5, 12 15 C 9 22, 3 27, 4 33 C 5 39, 13 40, 17 35 C 20 31, 18 25, 13 26
                       C 10 27, 10 30, 12 31 C 14 31, 14 29, 13 28
                       C 17 26, 22 30, 20 37 C 17 44, 5 45, 0 38 C -4 32, 0 24, 1 18
                       C -6 14, -12 7, -11 -1 C -10 -7, -4 -10, -2 -14 C -1 -17, -4 -19, -8 -18
                       C -13 -17, -18 -17, -22 -18 C -25 -18.5, -25 -21.5, -22 -22 Z"
                    fill="${np.coral}" stroke="${np.ink}" stroke-width="1.45" stroke-linejoin="round" />

              <!-- Warm golden belly highlight -->
              <path d="M -3 -12 C -9 -6, -9 6, 1 15 C 3 9, 4 -4, -3 -12 Z"
                    fill="${np.brassLight}" opacity="0.62" />

              <!-- Armor ridge segments across belly & tail -->
              <path d="M -8 -6 Q 1 -5, 9 -7
                       M -10 0 Q 1 1, 12 -1
                       M -9 6 Q 1 7, 12 5
                       M -5 12 Q 2 13, 11 11
                       M 1 18 Q 5 19, 9 17
                       M 1 24 Q 4 25, 7 23
                       M 0 30 Q 3 30, 6 29"
                    fill="none" stroke="${np.ink}" stroke-width="0.9" opacity="0.62" stroke-linecap="round" />

              <!-- Expressive eye with catchlight -->
              <circle cx="-2" cy="-24" r="3.4" fill="${np.brassLight}" stroke="${np.ink}" stroke-width="1.05" />
              <circle cx="-2.4" cy="-24.1" r="1.7" fill="${np.ink}" />
              <circle cx="-3.0" cy="-24.8" r="0.65" fill="#ffffff" />

              <!-- Rising pearl bubbles from snout -->
              <circle cx="-29" cy="-26" r="2.2" fill="${np.cream}" stroke="${np.ink}" stroke-width="0.95" />
              <circle cx="-34" cy="-35" r="3.2" fill="${np.seaLight}" stroke="${np.ink}" stroke-width="0.95" opacity="0.85" />
              <circle cx="-35" cy="-36" r="0.9" fill="#ffffff" />
              <circle cx="-27" cy="-42" r="1.9" fill="${np.cream}" stroke="${np.ink}" stroke-width="0.85" />
            </g>
          </g>
        `;
      }

  static _buildNauticalSideLantern(cx, cy, flipX, np, pal) {
        const f = VintagePageBorder._fmt;
        const dir = flipX ? -1 : 1;
        const L = (x, y, a, len, w, bend = 0) => VintagePageBorder._drawLeaf(x, y, a, len, w, pal, bend);

        return `
          <g class="vpb-nautical-lantern">
            <!-- Swaying sea-kelp fronds above & below lantern -->
            ${L(cx + dir * 3, cy - 30, flipX ? -132 : -48, 16, 5.2, dir * -1.8)}
            ${L(cx + dir * 3, cy + 30, flipX ? 132 : 48, 16, 5.2, dir * 1.8)}

            <!-- Hanging ring & domed brass roof -->
            <circle cx="${f(cx)}" cy="${f(cy - 28)}" r="3.6" fill="none" stroke="${np.ink}" stroke-width="1.35" />
            <path d="M ${f(cx - 11)} ${f(cy - 16)} Q ${f(cx)} ${f(cy - 27)}, ${f(cx + 11)} ${f(cy - 16)} Z"
                  fill="${np.brass}" stroke="${np.ink}" stroke-width="1.25" stroke-linejoin="round" />
            <rect x="${f(cx - 12.5)}" y="${f(cy - 16.5)}" width="25" height="3.6" rx="1.4" fill="${np.brassLight}" stroke="${np.ink}" stroke-width="1.15" />

            <!-- Warm glowing glass chamber -->
            <path d="M ${f(cx - 10)} ${f(cy - 13)} L ${f(cx + 10)} ${f(cy - 13)} L ${f(cx + 8)} ${f(cy + 13)} L ${f(cx - 8)} ${f(cy + 13)} Z"
                  fill="${np.brassLight}" stroke="${np.ink}" stroke-width="1.25" stroke-linejoin="round" />
            <!-- Inner flame -->
            <path d="M ${f(cx)} ${f(cy - 7)} C ${f(cx + 4.5)} ${f(cy - 1)}, ${f(cx + 4.2)} ${f(cy + 6.5)}, ${f(cx)} ${f(cy + 7.5)} C ${f(cx - 4.2)} ${f(cy + 6.5)}, ${f(cx - 4.5)} ${f(cy - 1)}, ${f(cx)} ${f(cy - 7)} Z"
                  fill="${np.coral}" stroke="${np.ink}" stroke-width="0.9" />
            <path d="M ${f(cx)} ${f(cy - 3)} C ${f(cx + 2)} ${f(cy + 0.5)}, ${f(cx + 1.8)} ${f(cy + 5)}, ${f(cx)} ${f(cy + 5.5)} C ${f(cx - 1.8)} ${f(cy + 5)}, ${f(cx - 2)} ${f(cy + 0.5)}, ${f(cx)} ${f(cy - 3)} Z"
                  fill="${np.cream}" />
            <!-- Brass protective mullions -->
            <line x1="${f(cx - 4)}" y1="${f(cy - 13)}" x2="${f(cx - 3)}" y2="${f(cy + 13)}" stroke="${np.ink}" stroke-width="0.9" opacity="0.6" />
            <line x1="${f(cx + 4)}" y1="${f(cy - 13)}" x2="${f(cx + 3)}" y2="${f(cy + 13)}" stroke="${np.ink}" stroke-width="0.9" opacity="0.6" />

            <!-- Brass pedestal & finial -->
            <rect x="${f(cx - 10.5)}" y="${f(cy + 13)}" width="21" height="3.8" rx="1.4" fill="${np.brass}" stroke="${np.ink}" stroke-width="1.15" />
            <path d="M ${f(cx - 6)} ${f(cy + 16.8)} L ${f(cx + 6)} ${f(cy + 16.8)} L ${f(cx)} ${f(cy + 25)} Z"
                  fill="${np.brassShade}" stroke="${np.ink}" stroke-width="1.15" stroke-linejoin="round" />
            <circle cx="${f(cx)}" cy="${f(cy + 27.5)}" r="2.1" fill="${np.brassLight}" stroke="${np.ink}" stroke-width="0.95" />
          </g>
        `;
      }

  static _drawBottomAnchor(cx, cy, np, pal) {
        const f = VintagePageBorder._fmt;
        const L = (x, y, a, len, w, bend = 0) => VintagePageBorder._drawLeaf(x, y, a, len, w, pal, bend);

        return `
          <g class="vpb-nautical-anchor">
            <!-- Flanking kelp leaves & hemp rope loops -->
            ${L(cx - 32, cy + 1, -158, 16, 5.0, -1.6)}
            ${L(cx + 32, cy + 1, -22, 16, 5.0, 1.6)}
            <path d="M ${f(cx - 46)} ${f(cy)} C ${f(cx - 30)} ${f(cy - 14)}, ${f(cx - 12)} ${f(cy + 12)}, ${f(cx)} ${f(cy)} C ${f(cx + 12)} ${f(cy - 12)}, ${f(cx + 30)} ${f(cy + 14)}, ${f(cx + 46)} ${f(cy)}"
                  fill="none" stroke="${np.ink}" stroke-width="3.6" stroke-linecap="round" />
            <path d="M ${f(cx - 46)} ${f(cy)} C ${f(cx - 30)} ${f(cy - 14)}, ${f(cx - 12)} ${f(cy + 12)}, ${f(cx)} ${f(cy)} C ${f(cx + 12)} ${f(cy - 12)}, ${f(cx + 30)} ${f(cy + 14)}, ${f(cx + 46)} ${f(cy)}"
                  fill="none" stroke="${np.rope}" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="3.5 2.2" />

            <!-- Anchor Ring, Stock & Shank -->
            <circle cx="${f(cx)}" cy="${f(cy - 17)}" r="4.6" fill="none" stroke="${np.ink}" stroke-width="2.1" />
            <circle cx="${f(cx)}" cy="${f(cy - 17)}" r="4.6" fill="none" stroke="${np.brassLight}" stroke-width="0.85" />
            <rect x="${f(cx - 12.5)}" y="${f(cy - 11)}" width="25" height="3.8" rx="1.9" fill="${np.brass}" stroke="${np.ink}" stroke-width="1.15" />
            <circle cx="${f(cx - 13.5)}" cy="${f(cy - 9.1)}" r="2.6" fill="${np.brassLight}" stroke="${np.ink}" stroke-width="1.0" />
            <circle cx="${f(cx + 13.5)}" cy="${f(cy - 9.1)}" r="2.6" fill="${np.brassLight}" stroke="${np.ink}" stroke-width="1.0" />
            <rect x="${f(cx - 2.3)}" y="${f(cy - 12.5)}" width="4.6" height="27.5" rx="2.0" fill="${np.brass}" stroke="${np.ink}" stroke-width="1.2" />

            <!-- Curved Twin Flukes & Barbed Tips -->
            <path d="M ${f(cx - 17.5)} ${f(cy + 2.5)} C ${f(cx - 16)} ${f(cy + 16)}, ${f(cx + 16)} ${f(cy + 16)}, ${f(cx + 17.5)} ${f(cy + 2.5)}"
                  fill="none" stroke="${np.ink}" stroke-width="4.4" stroke-linecap="round" />
            <path d="M ${f(cx - 17.5)} ${f(cy + 2.5)} C ${f(cx - 16)} ${f(cy + 16)}, ${f(cx + 16)} ${f(cy + 16)}, ${f(cx + 17.5)} ${f(cy + 2.5)}"
                  fill="none" stroke="${np.brass}" stroke-width="2.2" stroke-linecap="round" />
            <polygon points="${f(cx - 17.5)},${f(cy - 2)} ${f(cx - 22.5)},${f(cy + 5.5)} ${f(cx - 13)},${f(cy + 5)}" fill="${np.brassLight}" stroke="${np.ink}" stroke-width="1.1" stroke-linejoin="round" />
            <polygon points="${f(cx + 17.5)},${f(cy - 2)} ${f(cx + 22.5)},${f(cy + 5.5)} ${f(cx + 13)},${f(cy + 5)}" fill="${np.brassLight}" stroke="${np.ink}" stroke-width="1.1" stroke-linejoin="round" />
            <circle cx="${f(cx)}" cy="${f(cy + 14.5)}" r="3.0" fill="${np.seaTeal}" stroke="${np.ink}" stroke-width="1.0" />
          </g>
        `;
      }

  static _buildNauticalBottomLeft(np, pal, pageNumber) {
        const f = VintagePageBorder._fmt;
        const L = (x, y, a, len, w, bend = 0) => VintagePageBorder._drawLeaf(x, y, a, len, w, pal, bend);
        const cx = 56;
        const cy = 1144;

        const safePageNum = pageNumber != null && String(pageNumber).trim() !== ''
          ? String(pageNumber).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
          : '';

        // 8 brass porthole rivets & twisted rope beads around bezel
        const rivets = [];
        const ropeLinks = [];
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI * 2) / 8 + Math.PI / 8;
          rivets.push(`<circle cx="${f(cx + Math.cos(a) * 25.4)}" cy="${f(cy + Math.sin(a) * 25.4)}" r="1.75" fill="${np.brassLight}" stroke="${np.ink}" stroke-width="0.85" />`);
        }
        for (let i = 0; i < 20; i++) {
          const a = (i * Math.PI * 2) / 20;
          const deg = (a * 180) / Math.PI + 32;
          const rx = cx + Math.cos(a) * 32.5;
          const ry = cy + Math.sin(a) * 32.5;
          ropeLinks.push(`<ellipse cx="${f(rx)}" cy="${f(ry)}" rx="3.4" ry="2.2" transform="rotate(${f(deg)}, ${f(rx)}, ${f(ry)})" fill="${np.rope}" stroke="${np.ink}" stroke-width="0.95" />`);
        }

        const bezelPath = `${VintagePageBorder._buildCircleSubpath(cx, cy, 29.2)} ${VintagePageBorder._buildCircleSubpath(cx, cy, 21.8)}`;

        return `
          <g class="vpb-nautical-bl">
            <!-- Swaying sea-kelp & wave curls radiating up and right -->
            <g data-vpb-anim="vine" data-vpb-px="${cx}" data-vpb-py="${cy}" data-vpb-seed="0.68">
              <path d="M 34 1110 C 24 1090, 26 1070, 36 1054 C 41 1046, 48 1049, 47 1056"
                    fill="none" stroke="${np.ink}" stroke-width="2.1" stroke-linecap="round" />
              <path d="M 34 1110 C 24 1090, 26 1070, 36 1054"
                    fill="none" stroke="${np.kelp}" stroke-width="1.0" stroke-linecap="round" />
              <path d="M 90 1166 C 110 1176, 130 1174, 146 1164 C 154 1159, 151 1152, 144 1153"
                    fill="none" stroke="${np.ink}" stroke-width="2.1" stroke-linecap="round" />
              <path d="M 90 1166 C 110 1176, 130 1174, 146 1164"
                    fill="none" stroke="${np.kelp}" stroke-width="1.0" stroke-linecap="round" />

              ${L(30, 1096, -135, 16, 5.4, -1.6)}
              ${L(41, 1080, -52, 14, 4.8, 1.5)}
              ${L(104, 1170, 45, 16, 5.4, 1.6)}
              ${L(120, 1159, -38, 14, 4.8, -1.5)}
            </g>

            <!-- Twisted Hemp Rope Wreath -->
            <g class="vpb-porthole-rope">${ropeLinks.join('')}</g>

            <!-- Riveted Brass Porthole Frame & Glass -->
            <circle cx="${cx}" cy="${cy}" r="21.8" fill="${np.cream}" stroke="${np.ink}" stroke-width="1.15" />
            <path d="M 41 1134 Q 48 1128, 56 1127" fill="none" stroke="${np.seaLight}" stroke-width="2.2" opacity="0.5" stroke-linecap="round" />
            <path d="${bezelPath}" fill="${np.brass}" fill-rule="evenodd" stroke="${np.ink}" stroke-width="1.35" />
            ${rivets.join('')}

            <!-- Live-Swappable Page Number inside Porthole -->
            <text x="${cx}" y="${cy + 8.5}"
                  text-anchor="middle"
                  class="vpb-page-number"
                  data-vpb-role="page-number"
                  font-family="Georgia, 'Palatino Linotype', 'Book Antiqua', Times, serif"
                  font-size="24"
                  font-weight="600"
                  letter-spacing="0.4"
                  fill="${np.ink}">${safePageNum}</text>

            <circle cx="34" cy="1044" r="2.6" fill="${np.cream}" stroke="${np.ink}" stroke-width="0.9" />
            <circle cx="156" cy="1166" r="2.6" fill="${np.cream}" stroke="${np.ink}" stroke-width="0.9" />
          </g>
        `;
      }

  static _buildNauticalBorderGroup(effW, effH, pal, pageNumber, prefix) {
        const f = VintagePageBorder._fmt;
        const np = VintagePageBorder._nauticalPalette();
        const dxRight = effW - VintagePageBorder.REF_WIDTH;
        const dyBottom = effH - VintagePageBorder.REF_HEIGHT;
        const midX = effW * 0.5;
        const midY = effH * 0.5;
        const L = (x, y, a, len, w, bend = 0) => VintagePageBorder._drawLeaf(x, y, a, len, w, pal, bend);

        return `
          <g class="vpb-nautical-border">
            <!-- Antique Sea-Chart Neatline Rails (all 4 sides) -->
            ${VintagePageBorder._drawNauticalNeatline(162, 34, midX - 94, 34, true, np, 1)}
            ${VintagePageBorder._drawNauticalNeatline(midX + 94, 34, effW - 162, 34, true, np, 1)}

            ${VintagePageBorder._drawNauticalNeatline(162, effH - 34, midX - 58, effH - 34, true, np, -1)}
            ${VintagePageBorder._drawNauticalNeatline(midX + 58, effH - 34, effW - 162, effH - 34, true, np, -1)}

            ${VintagePageBorder._drawNauticalNeatline(34, 162, 34, midY - 48, false, np, 1)}
            ${VintagePageBorder._drawNauticalNeatline(34, midY + 48, 34, effH - 162, false, np, 1)}

            ${VintagePageBorder._drawNauticalNeatline(effW - 34, 162, effW - 34, midY - 48, false, np, -1)}
            ${VintagePageBorder._drawNauticalNeatline(effW - 34, midY + 48, effW - 34, effH - 162, false, np, -1)}

            <!-- Top-Center Fluted Scallop Crest & Curled Waves -->
            ${VintagePageBorder._drawScallopCrest(midX, 34, np)}

            <!-- Bottom-Center Fouled Brass Anchor & Hemp Rope -->
            ${VintagePageBorder._drawBottomAnchor(midX, effH - 35, np, pal)}

            <!-- Left & Right Midpoint Glowing Ship's Lanterns -->
            ${VintagePageBorder._buildNauticalSideLantern(34, midY, false, np, pal)}
            ${VintagePageBorder._buildNauticalSideLantern(effW - 34, midY, true, np, pal)}

            <!-- Top-Left Corner: Logarithmic Chambered Nautilus & Wave Scrolls -->
            <g class="vpb-nautical-tl">
              <g data-vpb-anim="vine" data-vpb-px="56" data-vpb-py="56" data-vpb-seed="0.21">
                <path d="M 88 34 C 108 23, 130 24, 146 34 C 152 38, 150 46, 143 46 C 138 46, 137 41, 141 38"
                      fill="none" stroke="${np.ink}" stroke-width="2.1" stroke-linecap="round" />
                <path d="M 92 41 C 110 47, 128 48, 142 42"
                      fill="none" stroke="${np.seaTeal}" stroke-width="1.35" stroke-linecap="round" />
                <path d="M 34 88 C 23 108, 24 130, 34 146 C 38 152, 46 150, 46 143 C 46 138, 41 137, 38 141"
                      fill="none" stroke="${np.ink}" stroke-width="2.1" stroke-linecap="round" />
                <path d="M 41 92 C 47 110, 48 128, 42 142"
                      fill="none" stroke="${np.seaTeal}" stroke-width="1.35" stroke-linecap="round" />
                ${L(104, 30, -42, 15, 5.0, -1.4)}
                ${L(30, 104, 132, 15, 5.0, 1.4)}
              </g>
              ${VintagePageBorder._drawNautilusShell(57, 57, -15, np)}
              <circle cx="94" cy="54" r="3.0" fill="${np.cream}" stroke="${np.ink}" stroke-width="0.95" />
              <circle cx="54" cy="94" r="2.6" fill="${np.seaLight}" stroke="${np.ink}" stroke-width="0.95" />
              <circle cx="155" cy="34" r="2.6" fill="${np.brassLight}" stroke="${np.ink}" stroke-width="0.9" />
              <circle cx="34" cy="155" r="2.6" fill="${np.brassLight}" stroke="${np.ink}" stroke-width="0.9" />
            </g>

            <!-- Top-Right Corner: Turned Brass Ship's Wheel & Sea-Kelp -->
            <g class="vpb-nautical-tr" transform="translate(${f(dxRight)}, 0)">
              <g data-vpb-anim="vine" data-vpb-px="840" data-vpb-py="56" data-vpb-seed="0.54">
                <path d="M 808 34 C 788 23, 766 24, 750 34 C 744 38, 746 46, 753 46 C 758 46, 759 41, 755 38"
                      fill="none" stroke="${np.ink}" stroke-width="2.1" stroke-linecap="round" />
                <path d="M 804 41 C 786 47, 768 48, 754 42"
                      fill="none" stroke="${np.seaTeal}" stroke-width="1.35" stroke-linecap="round" />
                <path d="M 862 88 C 873 108, 872 130, 862 146 C 858 152, 850 150, 850 143 C 850 138, 855 137, 858 141"
                      fill="none" stroke="${np.ink}" stroke-width="2.1" stroke-linecap="round" />
                <path d="M 855 92 C 849 110, 848 128, 854 142"
                      fill="none" stroke="${np.seaTeal}" stroke-width="1.35" stroke-linecap="round" />
                ${L(792, 30, -138, 15, 5.0, 1.4)}
                ${L(778, 43, 146, 14, 4.8, -1.4)}
                ${L(866, 104, 48, 15, 5.0, -1.4)}
                ${L(853, 118, 124, 14, 4.8, 1.4)}
              </g>
              ${VintagePageBorder._drawShipsWheel(840, 56, np, 0.5)}
              <circle cx="741" cy="34" r="2.6" fill="${np.brassLight}" stroke="${np.ink}" stroke-width="0.9" />
              <circle cx="862" cy="155" r="2.6" fill="${np.brassLight}" stroke="${np.ink}" stroke-width="0.9" />
            </g>

            <!-- Bottom-Left Corner: Riveted Brass Porthole & Page Number -->
            <g transform="translate(0, ${f(dyBottom)})">
              ${VintagePageBorder._buildNauticalBottomLeft(np, pal, pageNumber)}
            </g>

            <!-- Bottom-Right Corner: Enchanted Storybook Seahorse & Kelp -->
            <g class="vpb-nautical-br" transform="translate(${f(dxRight)}, ${f(dyBottom)})">
              <g data-vpb-anim="vine" data-vpb-px="842" data-vpb-py="1142" data-vpb-seed="0.83">
                <path d="M 862 1106 C 872 1088, 870 1068, 860 1054 C 856 1047, 848 1050, 849 1057"
                      fill="none" stroke="${np.ink}" stroke-width="2.1" stroke-linecap="round" />
                <path d="M 862 1106 C 872 1088, 870 1068, 860 1054"
                      fill="none" stroke="${np.kelp}" stroke-width="1.0" stroke-linecap="round" />
                <path d="M 804 1166 C 786 1176, 766 1174, 750 1164 C 742 1159, 745 1152, 752 1153"
                      fill="none" stroke="${np.ink}" stroke-width="2.1" stroke-linecap="round" />
                <path d="M 804 1166 C 786 1176, 766 1174, 750 1164"
                      fill="none" stroke="${np.kelp}" stroke-width="1.0" stroke-linecap="round" />

                ${L(866, 1094, -45, 16, 5.4, 1.6)}
                ${L(855, 1078, -128, 14, 4.8, -1.5)}
                ${L(792, 1170, 135, 16, 5.4, -1.6)}
                ${L(776, 1159, -142, 14, 4.8, 1.5)}
              </g>

              <!-- Curved kelp sprig tucked under seahorse's curled tail -->
              <path d="M 852 1170 C 846 1156, 848 1142, 856 1130" fill="none" stroke="${np.ink}" stroke-width="1.7" stroke-linecap="round" />
              ${L(850, 1152, -142, 13, 4.4, -1.4)}
              ${L(853, 1138, -28, 12, 4.2, 1.2)}

              ${VintagePageBorder._drawSeahorse(834, 1134, 0.92, np)}

              <circle cx="862" cy="1044" r="2.6" fill="${np.cream}" stroke="${np.ink}" stroke-width="0.9" />
              <circle cx="740" cy="1166" r="2.6" fill="${np.cream}" stroke="${np.ink}" stroke-width="0.9" />
            </g>
          </g>
        `;
      }
}

globalThis.VintagePageBorder = VintagePageBorder;
if (typeof window !== 'undefined') window.VintagePageBorder = VintagePageBorder;
if (typeof module !== 'undefined' && module.exports) module.exports = VintagePageBorder;