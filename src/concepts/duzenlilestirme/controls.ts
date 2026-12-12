import type { StepPlayer } from '../../core/player';
import { ALPHA_N, alphaText, clampIndex, FEATURE_N, nonzeroCount, yol, type DzParams, type Method } from './scenario';

let uid = 0;

const METHODS: readonly { value: Method; label: string }[] = [
  { value: 'ridge', label: 'Ridge' },
  { value: 'lasso', label: 'Lasso' },
];

/**
 * Lab controls: method choice (ridge / lasso), the α slider over the log-spaced grid and the count of
 * non-zero coefficients at that α. Every input writes through `player.setParam`; `sync` only writes a value back
 * when it differs, so a slider being dragged is left alone.
 */
export function mountDzParams(host: HTMLElement, player: StepPlayer<DzParams>): void {
  const doc = host.ownerDocument;
  const prefix = `dz-params-${++uid}`;
  const wrap = doc.createElement('div');
  wrap.className = 'knn-params dz-params';

  const group = doc.createElement('div');
  group.className = 'ctl dz-method';
  group.setAttribute('role', 'radiogroup');
  group.setAttribute('aria-label', 'Yöntem');
  const radios = METHODS.map((m) => {
    const label = doc.createElement('label');
    label.className = 'dz-radio';
    const input = doc.createElement('input');
    input.type = 'radio';
    input.name = `${prefix}-method`;
    input.value = m.value;
    input.dataset.param = 'method';
    input.addEventListener('change', () => {
      if (input.checked) player.setParam('method', m.value);
    });
    label.append(input, doc.createTextNode(` ${m.label}`));
    group.append(label);
    return input;
  });

  const range = doc.createElement('div');
  range.className = 'ctl range';
  const slider = doc.createElement('input');
  slider.type = 'range';
  slider.id = `${prefix}-ai`;
  slider.dataset.param = 'ai';
  slider.min = '0';
  slider.max = String(ALPHA_N - 1);
  slider.step = '1';
  const title = doc.createElement('label');
  title.className = 'ctl-label';
  title.htmlFor = slider.id;
  title.textContent = 'Ceza katsayısı α';
  const out = doc.createElement('output');
  out.htmlFor = slider.id;
  out.className = 'dz-alpha';
  range.append(title, out, slider);
  slider.addEventListener('input', () => player.setParam('ai', clampIndex(Number(slider.value))));

  const count = doc.createElement('p');
  count.className = 'dz-count';
  count.setAttribute('aria-live', 'polite');

  wrap.append(group, range, count);
  host.append(wrap);

  const sync = (): void => {
    const { method, ai } = player.state.params;
    const i = clampIndex(ai);
    for (const r of radios) r.checked = r.value === method;
    if (slider.value !== String(i)) slider.value = String(i);
    const a = alphaText(yol.alfalar[i]);
    out.textContent = `α = ${a}`;
    slider.setAttribute('aria-valuetext', `α = ${a}`);
    const n = nonzeroCount(method, i);
    count.dataset.nonzero = String(n);
    count.textContent = `Sıfır olmayan katsayı: ${n} / ${FEATURE_N}`;
  };
  sync();
  player.subscribe(sync);
}
