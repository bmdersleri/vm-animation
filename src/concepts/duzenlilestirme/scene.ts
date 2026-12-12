import { scaleLinear } from 'd3-scale';
import { select, type Selection } from 'd3-selection';
import type { PlayerState, StepPlayer } from '../../core/player';
import { stepIndex } from '../../core/player';
import type { Mode } from '../../core/mode';
import type { SceneHandle } from '../../core/shell';
import { LineChartLayer, type LineChartSpec, type LineSeries } from '../../core/plot/line-chart';
import { formatNumber, tickFormat } from '../../core/plot/format';
import { logAxis } from '../../core/plot/log-axis';
import { CLUSTER, r1 } from '../../core/plot/marks';
import { TextMeasure } from '../../core/plot/text-measure';
import { fitViewport, type Rect } from '../../core/plot/viewport';
import {
  alphaText, clampIndex, coefAt, coefText, cvOf, duzenlilestirmeScenario, FEATURE_N, yol, type DzParams, type Method,
} from './scenario';

const NS = 'http://www.w3.org/2000/svg';
type G = Selection<SVGGElement, unknown, null, undefined>;

const STEP_CV = stepIndex(duzenlilestirmeScenario, 'cv');
const STEP_SE = stepIndex(duzenlilestirmeScenario, 'bir-se');

/** Share of the plot height the coefficient panel takes; the CV panel gets the rest. */
const TOP_SHARE = 0.6;
const PAD = 6;

const logA = yol.alfalar.map((a) => Math.log10(a));
const X_DOMAIN: [number, number] = [logA[0], logA[logA.length - 1]];
const X_TICKS_ALL = Array.from({ length: Math.round(X_DOMAIN[1] - X_DOMAIN[0]) + 1 }, (_, k) => X_DOMAIN[0] + k);
const xFormat = (v: number): string => formatNumber(10 ** v, Math.max(0, -Math.round(v)));

/** One polyline per feature and method, built once: [log10 α, coefficient]. */
const PATHS: Record<Method, [number, number][][]> = {
  ridge: yol.ozellikler.map((_, j) => yol.alfalar.map((__, i): [number, number] => [logA[i], yol.ridge.katsayilar[i][j]])),
  lasso: yol.ozellikler.map((_, j) => yol.alfalar.map((__, i): [number, number] => [logA[i], yol.lasso.katsayilar[i][j]])),
};

/** Coefficient axis: the same for both methods, rounded out to 10 so switching the method never rescales it. */
const COEF_ALL = [...yol.ridge.katsayilar.flat(), ...yol.lasso.katsayilar.flat()];
const Y_COEF: [number, number] = [Math.floor(Math.min(...COEF_ALL) / 10) * 10, Math.ceil(Math.max(...COEF_ALL) / 10) * 10];

/** y ticks of the coefficient panel without the one on the axis floor, which would sit on the first x tick label. */
const Y_COEF_TICKS = scaleLinear().domain(Y_COEF).ticks(5).filter((t) => t > Y_COEF[0]);

/** CV axis (log10 of the error): the same for both methods. */
const CV_BAND = (['ridge', 'lasso'] as const).map((m) => {
  const c = cvOf(m);
  return { lo: Math.min(...c.mean.map((v, i) => v - c.se[i])), hi: Math.max(...c.mean.map((v, i) => v + c.se[i])) };
});
const CV_AXIS = logAxis(Math.min(...CV_BAND.map((b) => b.lo)) * 0.8, Math.max(...CV_BAND.map((b) => b.hi)) * 1.25);

function el<K extends keyof HTMLElementTagNameMap>(doc: Document, tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const e = doc.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

const setText = (e: Element, text: string): void => {
  if (e.textContent !== text) e.textContent = text;
};

/**
 * Scene of the regularization page: the coefficient path over log α (top), the CV error curve with its ± 1 SE
 * band and the two chosen alphas (bottom), and a legend that lists every feature with its coefficient at the
 * selected α. A zeroed feature's line is dashed and its legend row says "sıfır".
 */
export function mountDzScene(host: HTMLElement, player: StepPlayer<DzParams>, initialMode: Mode): SceneHandle {
  const doc = host.ownerDocument;
  let mode = initialMode;
  const root = el(doc, 'div', 'dz-scene');
  const plotHost = el(doc, 'div', 'dz-plot-host');
  const svgEl = doc.createElementNS(NS, 'svg');
  plotHost.append(svgEl);
  const legend = el(doc, 'aside', 'dz-legend');
  legend.setAttribute('aria-label', 'Katsayılar');
  const nonzero = el(doc, 'p', 'dz-nonzero');
  nonzero.setAttribute('aria-live', 'polite');
  const list = el(doc, 'ul', 'dz-features');
  legend.append(nonzero, list);
  root.append(plotHost, legend);
  host.append(root);

  const rows = yol.ozellikler.map((name, j) => {
    const li = el(doc, 'li', 'dz-feature');
    li.dataset.feature = name;
    li.dataset.zero = '0';
    const chip = el(doc, 'span', 'dz-chip');
    chip.style.setProperty('--chip', CLUSTER[j % CLUSTER.length]);
    const badge = el(doc, 'span', 'dz-badge', 'sıfır');
    const value = el(doc, 'strong', 'dz-coef');
    li.append(chip, el(doc, 'span', 'dz-name', name.replace(/_/g, '_\u200b')), value, badge);
    list.append(li);
    return { li, value };
  });

  const svg = select(svgEl)
    .attr('class', 'dz-plot')
    .attr('role', 'img')
    .attr('aria-label', 'Ridge ve lasso katsayı yolu ile çapraz doğrulama hata eğrisi');
  const probe = svg.append('text').attr('class', 'probe').attr('visibility', 'hidden').attr('aria-hidden', 'true');
  const measure = new TextMeasure(probe.node()!);
  const bandG: G = svg.append('g').attr('class', 'dz-band-layer');
  const topG: G = svg.append('g').attr('class', 'dz-top');
  const botG: G = svg.append('g').attr('class', 'dz-bottom');
  const topChart = new LineChartLayer(topG.append('g').attr('class', 'dz-top-chart'), measure);
  const topOver: G = topG.append('g').attr('class', 'dz-top-over');
  const botChart = new LineChartLayer(botG.append('g').attr('class', 'dz-bottom-chart'), measure);
  const botOver: G = botG.append('g').attr('class', 'dz-bottom-over');

  let size: { w: number; h: number } | null = null;
  let destroyed = false;

  /** Pixel box of the plot: its own layout when there is one, else an estimate from the stage size. */
  function plotBox(): { w: number; h: number } {
    const r = plotHost.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return { w: Math.floor(r.width), h: Math.floor(r.height) };
    const s = size ?? { w: 900, h: 600 };
    return { w: Math.max(200, s.w - 260), h: Math.max(200, s.h - 8) };
  }

  function draw(s: PlayerState<DzParams>): void {
    const { method } = s.params;
    const ai = clampIndex(s.params.ai);
    const box = plotBox();
    svg.attr('width', box.w).attr('height', box.h);
    const tick = measure.fonts(mode).tick;
    const topH = Math.round(box.h * TOP_SHARE);
    const botH = box.h - topH;
    botG.attr('transform', `translate(0,${topH})`);
    const coefs = coefAt(method, ai);
    const zero = coefs.map((c) => c === 0);
    const aNow = logA[ai];
    const narrow = box.w < 520;
    const xTicks = narrow ? X_TICKS_ALL.filter((_, k) => k % 2 === 0) : X_TICKS_ALL;

    // ---- coefficient panel ----
    const series: LineSeries[] = PATHS[method].map((pts, j) => ({
      id: `f${j}`,
      cls: `dz-line dz-line${j}`,
      pts,
      dash: zero[j] ? '5 4' : undefined,
    }));
    const topSpec: LineChartSpec = {
      x: X_DOMAIN, y: Y_COEF, xTitle: 'ceza katsayısı α (log ölçek)', yTitle: 'katsayı', series, xTicks, xFormat, yTicks: Y_COEF_TICKS, yFormat: tickFormat(Y_COEF_TICKS),
    };
    const cv = cvOf(method);
    const showMin = s.index >= STEP_CV;
    const showSe = s.index >= STEP_SE;
    const pins: NonNullable<LineChartSpec['pins']> = [];
    if (showMin) pins.push({ x: logA[cv.minIndex], y: Math.log10(cv.mean[cv.minIndex]), label: narrow ? 'en küçük' : `en küçük CV · α = ${alphaText(cv.alfaMin)}`, cls: 'dz-pin-min' });
    if (showSe) pins.push({ x: logA[cv.seIndex], y: Math.log10(cv.mean[cv.seIndex]), label: narrow ? '1-SE' : `1-SE · α = ${alphaText(cv.alfa1se)}`, cls: 'dz-pin-se' });
    const botSpec: LineChartSpec = {
      x: X_DOMAIN,
      y: CV_AXIS.y,
      xTitle: 'ceza katsayısı α (log ölçek)',
      yTitle: 'CV hatası (log)',
      series: [{ id: 'cv', cls: 'dz-cv', pts: cv.mean.map((m, i): [number, number] => [logA[i], Math.log10(m)]) }],
      refs: showSe ? [{ y: Math.log10(cv.threshold), label: narrow ? 'eşik' : 'eşik: en küçük hata + 1 SE', cls: 'dz-thr' }] : [],
      pins,
      xTicks,
      xFormat,
      yTicks: CV_AXIS.ticks,
      yFormat: CV_AXIS.format,
    };

    // both panels share one left edge and width, so the α cursor lines up
    const a = topChart.plotRect(box.w, topH, topSpec);
    const b = botChart.plotRect(box.w, botH, botSpec);
    const left = Math.max(a.left, b.left);
    const right = Math.min(a.left + a.width, b.left + b.width);
    const topPlot: Rect = { ...a, left, width: Math.max(40, right - left) };
    const botPlot: Rect = { ...b, left, width: Math.max(40, right - left) };
    topChart.draw(topSpec, topPlot, 0);
    botChart.draw(botSpec, botPlot, 0);
    topG.selectAll<SVGPathElement, LineSeries>('path.dz-line').attr('stroke', (d) => CLUSTER[Number(d.id.slice(1)) % CLUSTER.length]);

    const sx = fitViewport({ x: topSpec.x, y: topSpec.y }, topPlot, false);
    const sb = fitViewport({ x: botSpec.x, y: botSpec.y }, botPlot, false);
    const cx = r1(sx.x(aNow));
    const dotR = Math.max(4, tick * 0.3);

    // zero line, cursor, one dot per non-zero coefficient and one ring for the zeroed ones
    topOver
      .selectAll<SVGLineElement, number>('line.dz-zero-line')
      .data([0])
      .join('line')
      .attr('class', 'dz-zero-line')
      .attr('x1', topPlot.left)
      .attr('x2', topPlot.left + topPlot.width)
      .attr('y1', r1(sx.y(0)))
      .attr('y2', r1(sx.y(0)));
    topOver
      .selectAll<SVGLineElement, number>('line.dz-cursor')
      .data([cx])
      .join('line')
      .attr('class', 'dz-cursor')
      .attr('x1', cx)
      .attr('x2', cx)
      .attr('y1', topPlot.top)
      .attr('y2', topPlot.top + topPlot.height);
    topOver
      .selectAll<SVGCircleElement, { j: number; v: number }>('circle.dz-dot')
      .data(coefs.flatMap((v, j) => (v === 0 ? [] : [{ j, v }])), (d) => d.j)
      .join('circle')
      .attr('class', 'dz-dot')
      .attr('r', dotR)
      .attr('cx', cx)
      .attr('cy', (d) => r1(sx.y(d.v)))
      .attr('fill', (d) => CLUSTER[d.j % CLUSTER.length]);
    topOver
      .selectAll<SVGCircleElement, number>('circle.dz-zero-ring')
      .data(zero.some(Boolean) ? [0] : [])
      .join('circle')
      .attr('class', 'dz-zero-ring')
      .attr('r', dotR * 1.7)
      .attr('cx', cx)
      .attr('cy', r1(sx.y(0)));
    const zeroCount = zero.filter(Boolean).length;
    const label = `α = ${alphaText(yol.alfalar[ai])}${zeroCount && !narrow ? ` · ${zeroCount} katsayı sıfır` : ''}`;
    const labelW = measure.width(label, 'tick', tick);
    // beside the cursor line: right of it when it fits, else left of it, else pinned to the plot's right edge
    const plotRight = topPlot.left + topPlot.width;
    const side = cx + 6 + labelW <= plotRight ? 'right' : cx - 6 - labelW >= topPlot.left ? 'left' : 'edge';
    topOver
      .selectAll<SVGTextElement, string>('text.dz-cursor-label')
      .data([label])
      .join('text')
      .attr('class', 'dz-cursor-label')
      .attr('text-anchor', side === 'right' ? 'start' : 'end')
      .attr('x', r1(side === 'right' ? cx + 6 : side === 'left' ? cx - 6 : plotRight))
      .attr('y', r1(topPlot.top + tick * 1.1))
      .text((d) => d);

    // ---- CV panel: ± 1 SE band, cursor and the dot on the curve ----
    const upper = cv.mean.map((m, i) => `${r1(sb.x(logA[i]))},${r1(sb.y(Math.log10(m + cv.se[i])))}`);
    const lower = cv.mean.map((m, i) => `${r1(sb.x(logA[i]))},${r1(sb.y(Math.log10(m - cv.se[i])))}`).reverse();
    bandG.attr('transform', `translate(0,${topH})`);
    bandG
      .selectAll<SVGPathElement, string>('path.dz-band')
      .data([`M${upper.join('L')}L${lower.join('L')}Z`])
      .join('path')
      .attr('class', 'dz-band')
      .attr('d', (d) => d);
    botOver
      .selectAll<SVGLineElement, number>('line.dz-cursor')
      .data([cx])
      .join('line')
      .attr('class', 'dz-cursor')
      .attr('x1', cx)
      .attr('x2', cx)
      .attr('y1', botPlot.top)
      .attr('y2', botPlot.top + botPlot.height);
    botOver
      .selectAll<SVGCircleElement, number>('circle.dz-cv-dot')
      .data([cv.mean[ai]])
      .join('circle')
      .attr('class', 'dz-cv-dot')
      .attr('r', dotR)
      .attr('cx', cx)
      .attr('cy', (d) => r1(sb.y(Math.log10(d))));

    // ---- legend ----
    root.dataset.step = s.step.id;
    root.dataset.method = method;
    const count = FEATURE_N - zeroCount;
    nonzero.dataset.count = String(count);
    setText(nonzero, `Sıfır olmayan katsayı: ${count} / ${FEATURE_N}`);
    rows.forEach((r, j) => {
      r.li.dataset.zero = zero[j] ? '1' : '0';
      setText(r.value, coefText(coefs[j]));
    });
  }

  const render = (s: PlayerState<DzParams>): void => {
    if (!destroyed) draw(s);
  };
  const unsubscribe = player.subscribe((s) => render(s));
  render(player.state);

  return {
    resize(w: number, h: number): void {
      size = { w, h };
      render(player.state);
    },
    setMode(m: Mode): void {
      mode = m;
      render(player.state);
    },
    destroy(): void {
      destroyed = true;
      unsubscribe();
      root.remove();
    },
  };
}
