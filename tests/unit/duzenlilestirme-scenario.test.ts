// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { StepPlayer } from '../../src/core/player';
import { formatNumber as f } from '../../src/core/plot/format';
import {
  alphaIndex,
  alphaText,
  coefAt,
  cvOf,
  duzenlilestirmeScenario as sc,
  nonzeroCount,
  yol,
  zeroNames,
  zeroOrder,
} from '../../src/concepts/duzenlilestirme/scenario';
import { mountDzParams } from '../../src/concepts/duzenlilestirme/controls';
import { mountDzScene } from '../../src/concepts/duzenlilestirme/scene';
import { labTextTests } from './lab-text';

const clean: (() => void)[] = [];
afterEach(() => {
  clean.splice(0).forEach((fn) => fn());
  document.body.replaceChildren();
});

function setup(mode: 'ders' | 'lab' = 'lab', w = 1100, h = 620) {
  const host = document.createElement('div');
  const el = document.createElement('div');
  document.body.append(host, el);
  const player = new StepPlayer(sc);
  mountDzParams(host, player);
  const scene = mountDzScene(el, player, mode);
  scene.resize(w, h);
  clean.push(() => {
    scene.destroy();
    player.destroy();
  });
  return { host, el, player };
}

const step = (id: string) => sc.steps.findIndex((s) => s.id === id);

describe('yol.json (Task 3 data)', () => {
  it('has one row per alpha and per feature in every table', () => {
    const n = yol.alfalar.length;
    expect(yol.ozellikler.length).toBe(8);
    for (const rows of [yol.ridge.katsayilar, yol.lasso.katsayilar]) {
      expect(rows.length).toBe(n);
      for (const r of rows) expect(r.length).toBe(8);
    }
    for (const a of [yol.lasso.cv_ortalama, yol.lasso.cv_se, yol.ridge_cv.cv_ortalama, yol.ridge_cv.cv_se]) expect(a.length).toBe(n);
  });

  it('the stored alpha_min and alpha_1se are grid points; alphaIndex rejects an alpha off the grid', () => {
    expect(yol.alfalar[alphaIndex(yol.lasso.alfa_min)]).toBe(yol.lasso.alfa_min);
    expect(yol.alfalar[alphaIndex(yol.lasso.alfa_1se)]).toBe(yol.lasso.alfa_1se);
    expect(() => alphaIndex(0.123456)).toThrow(/ızgarada yok|grid/i);
  });

  it('cvOf reads the stored alpha_min / alpha_1se, never the argmin of the rounded curve', () => {
    const c = cvOf('lasso');
    expect(c.alfaMin).toBe(yol.lasso.alfa_min);
    expect(c.alfa1se).toBe(yol.lasso.alfa_1se);
    expect(c.minIndex).toBe(alphaIndex(yol.lasso.alfa_min));
    expect(c.seIndex).toBe(alphaIndex(yol.lasso.alfa_1se));
    // the rounded curve's argmin is the first grid point, which is NOT the stored alpha_min
    const argmin = c.mean.indexOf(Math.min(...c.mean));
    expect(argmin).not.toBe(c.minIndex);
    const r = cvOf('ridge');
    expect(r.alfaMin).toBe(yol.ridge_cv.alfa_min);
    expect(r.alfa1se).toBe(yol.ridge_cv.alfa_1se);
  });

  it('the 1-SE alpha is the largest alpha whose CV error stays within one SE of the minimum', () => {
    for (const m of ['lasso', 'ridge'] as const) {
      const c = cvOf(m);
      expect(c.threshold).toBeCloseTo(c.mean[c.minIndex] + c.se[c.minIndex], 9);
      expect(c.mean[c.seIndex]).toBeLessThanOrEqual(c.threshold);
      expect(c.seIndex).toBeGreaterThan(c.minIndex);
    }
  });
});

describe('alphaText', () => {
  it('writes three significant digits with a decimal comma and no trailing zeros', () => {
    expect(alphaText(0.01)).toBe('0,01');
    expect(alphaText(0.016936)).toBe('0,0169');
    expect(alphaText(1.6288)).toBe('1,63');
    expect(alphaText(76.095)).toBe('76,1');
    expect(alphaText(10000)).toBe('10.000');
  });
});

describe('scenario', () => {
  it('has the five lesson steps in order with Turkish titles', () => {
    expect(sc.steps.map((s) => s.id)).toEqual(['ekk', 'ridge', 'lasso', 'cv', 'bir-se']);
    for (const s of sc.steps) {
      expect(s.title.length).toBeGreaterThan(3);
      expect(s.text).not.toMatch(/NaN|undefined|Infinity|\d\.\d{1,2}(?!\d)/);
    }
  });

  it('step 1 (EKK): smallest alpha, the OLS coefficients from yol.json, nothing zero', () => {
    const s = sc.steps[step('ekk')];
    expect(s.params).toMatchObject({ ai: 0 });
    expect(nonzeroCount('ridge', 0)).toBe(8);
    expect(nonzeroCount('lasso', 0)).toBe(8);
    expect(s.text).toContain(alphaText(yol.alfalar[0]));
    // the book's OLS column (final.md L893), not the ridge/lasso value at the smallest alpha
    expect(yol.ekk.map((v) => f(v, 2))).toContain('−43,39');
    expect(s.text).toContain('DataUsageGB 101,77');
    expect(s.text).toContain('Contract_Two year −43,39');
    expect(s.text).not.toContain('−43,38');
    expect(s.text).not.toMatch(/aynı katsayıları/);
    expect(s.text).toMatch(/\(EKK\) çözümüne çok yakın/);
  });

  it('step 2 (ridge): coefficients shrink with alpha, but none is ever zero', () => {
    const s = sc.steps[step('ridge')];
    expect(s.params).toMatchObject({ method: 'ridge', ai: yol.alfalar.length - 1 });
    for (let i = 0; i < yol.alfalar.length; i++) expect(nonzeroCount('ridge', i)).toBe(8);
    const first = coefAt('ridge', 0);
    const last = coefAt('ridge', yol.alfalar.length - 1);
    expect(Math.abs(last[0])).toBeLessThan(Math.abs(first[0]));
    const smallest = Math.min(...last.map(Math.abs));
    expect(smallest).toBeGreaterThan(0);
    expect(s.text).toContain(f(smallest, 2));
    expect(s.sweep?.key).toBe('ai');
    expect(s.sweep?.values[s.sweep.values.length - 1]).toBe(yol.alfalar.length - 1);
  });

  it('step 3 (lasso): coefficients reach zero one by one, in the order yol.json gives', () => {
    const s = sc.steps[step('lasso')];
    expect(s.params).toMatchObject({ method: 'lasso', ai: yol.alfalar.length - 1 });
    const order = zeroOrder();
    expect(order.length).toBe(8);
    expect(order.map((o) => o.alpha)).toEqual([...order.map((o) => o.alpha)].sort((a, b) => a - b));
    expect(nonzeroCount('lasso', yol.alfalar.length - 1)).toBe(0);
    let text = s.text;
    for (const o of order) {
      const at = text.indexOf(o.feature);
      expect(at, o.feature).toBeGreaterThanOrEqual(0);
      text = text.slice(at);
    }
    // the book's own elimination order and alphas (final.md "Lasso eleme sırası", 200-point grid)
    const book: [string, string][] = [
      ['NumServices', '0,71'], ['InternetService_No', '1,34'], ['tenure', '2,25'], ['Contract_One year', '3,07'],
      ['CallMinutes', '4,66'], ['Contract_Two year', '6,37'], ['InternetService_Fiber optic', '13,20'], ['DataUsageGB', '105,96'],
    ];
    expect(yol.lasso.eleme.map((e) => [e.ozellik, f(e.alfa, 2)])).toEqual(book);
    for (const [name, a] of book) expect(s.text, name).toContain(`${name} (${a === '0,71' ? 'α = ' : ''}${a})`);
    // the count of zeros never goes down as alpha grows
    let prev = 8;
    for (let i = 0; i < yol.alfalar.length; i++) {
      const n = nonzeroCount('lasso', i);
      expect(n).toBeLessThanOrEqual(prev);
      prev = n;
    }
  });

  it('step 4 (CV): the cursor sits on the stored alpha_min and the text carries its CV error and SE', () => {
    const s = sc.steps[step('cv')];
    const c = cvOf('lasso');
    expect(s.params).toMatchObject({ method: 'lasso', ai: c.minIndex });
    expect(s.text).toContain(alphaText(c.alfaMin));
    expect(s.text).toContain(f(c.mean[c.minIndex], 1));
    expect(s.text).toContain(f(c.se[c.minIndex], 1));
    expect(nonzeroCount('lasso', c.minIndex)).toBe(8);
  });

  it('step 5 (1-SE rule): the cursor sits on the stored alpha_1se, a simpler model with exactly two zeroed features', () => {
    const s = sc.steps[step('bir-se')];
    const c = cvOf('lasso');
    expect(s.params).toMatchObject({ method: 'lasso', ai: c.seIndex });
    const zeros = zeroNames('lasso', c.seIndex);
    expect(zeros.length).toBe(2);
    expect(nonzeroCount('lasso', c.seIndex)).toBe(6);
    for (const z of zeros) expect(s.text).toContain(z);
    expect(s.text).toContain(alphaText(c.alfa1se));
    expect(s.text).toContain(f(c.threshold, 1));
  });

  it('every step has a lab text without lesson numbers', () => {
    expect(sc.steps.every((s) => typeof s.labText === 'string' && s.labText.length > 10)).toBe(true);
  });
  labTextTests(sc.steps, [1, 2, 3, 4, 5]);
});

describe('Lab controls', () => {
  it('the alpha slider and the method radios write through setParam', () => {
    const { host, player } = setup();
    const slider = host.querySelector<HTMLInputElement>('input[data-param="ai"]')!;
    expect(slider.max).toBe(String(yol.alfalar.length - 1));
    slider.value = '60';
    slider.dispatchEvent(new Event('input'));
    expect(player.state.params.ai).toBe(60);
    const radio = host.querySelector<HTMLInputElement>('input[data-param="method"][value="lasso"]')!;
    radio.checked = true;
    radio.dispatchEvent(new Event('change', { bubbles: true }));
    expect(player.state.params.method).toBe('lasso');
    player.goto(step('ridge'));
    expect(host.querySelector<HTMLInputElement>('input[data-param="method"][value="ridge"]')!.checked).toBe(true);
  });

  it('shows alpha with a decimal comma and the non-zero count for the chosen method', () => {
    const { host, player } = setup();
    player.setParams({ method: 'lasso', ai: alphaIndex(yol.lasso.alfa_1se) });
    expect(host.querySelector('output.dz-alpha')!.textContent).toBe(`α = ${alphaText(yol.lasso.alfa_1se)}`);
    expect(host.querySelector('[data-nonzero]')!.getAttribute('data-nonzero')).toBe('6');
    player.setParams({ method: 'ridge' });
    expect(host.querySelector('[data-nonzero]')!.getAttribute('data-nonzero')).toBe('8');
  });
});

describe('scene', () => {
  it('draws one coefficient line per feature, a legend row per feature and the step id', () => {
    const { el, player } = setup();
    expect(el.querySelectorAll('svg.dz-plot path.lc-series').length).toBe(9); // 8 coefficient lines + the CV curve
    expect(el.querySelectorAll('.dz-legend li[data-feature]').length).toBe(8);
    expect(el.querySelector('.dz-scene')!.getAttribute('data-step')).toBe('ekk');
    player.goto(step('bir-se'));
    expect(el.querySelector('.dz-scene')!.getAttribute('data-step')).toBe('bir-se');
  });

  it('moving alpha changes the zero count and flags the zeroed legend rows (lasso only)', () => {
    const { el, player } = setup();
    player.setParams({ method: 'lasso', ai: 0 });
    expect(el.querySelector('.dz-nonzero')!.getAttribute('data-count')).toBe('8');
    expect(el.querySelectorAll('.dz-legend li[data-zero="1"]').length).toBe(0);
    player.setParams({ ai: alphaIndex(yol.lasso.alfa_1se) });
    expect(el.querySelector('.dz-nonzero')!.getAttribute('data-count')).toBe('6');
    const zeroRows = [...el.querySelectorAll('.dz-legend li[data-zero="1"]')].map((li) => li.getAttribute('data-feature'));
    expect(zeroRows.sort()).toEqual(zeroNames('lasso', alphaIndex(yol.lasso.alfa_1se)).sort());
    player.setParams({ method: 'ridge', ai: yol.alfalar.length - 1 });
    expect(el.querySelector('.dz-nonzero')!.getAttribute('data-count')).toBe('8');
    expect(el.querySelectorAll('.dz-legend li[data-zero="1"]').length).toBe(0);
  });

  it('the CV markers appear on the CV and 1-SE steps only, at the stored alphas', () => {
    const { el, player } = setup();
    expect(el.querySelectorAll('svg.dz-plot circle.lc-pin').length).toBe(0);
    player.goto(step('cv'));
    expect(el.querySelectorAll('svg.dz-plot circle.lc-pin').length).toBe(1);
    player.goto(step('bir-se'));
    expect(el.querySelectorAll('svg.dz-plot circle.lc-pin').length).toBe(2);
    expect(el.querySelectorAll('svg.dz-plot line.lc-ref').length).toBe(1);
  });

  it('prints coefficients with a decimal comma and a true minus sign, never NaN', () => {
    const { el } = setup();
    const text = el.textContent ?? '';
    expect(text).toContain('101,77');
    expect(text).toContain('−43,38'); // the scene shows the ridge value at the smallest alpha
    expect(text).not.toMatch(/NaN|undefined|Infinity/);
  });

  it('survives resize, mode switch and destroy without leaving nodes behind', () => {
    const host = document.createElement('div');
    document.body.append(host);
    const player = new StepPlayer(sc);
    const scene = mountDzScene(host, player, 'ders');
    scene.resize(500, 400);
    scene.setMode('lab');
    scene.resize(1200, 700);
    scene.destroy();
    expect(host.children.length).toBe(0);
    player.destroy();
  });
});
