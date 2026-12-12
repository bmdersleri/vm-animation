import { describe, it, expect } from 'vitest';
import yol from '../../src/concepts/duzenlilestirme/data/yol.json';

const n = yol.alfalar.length;
const at = (a: number) => yol.alfalar.findIndex((x) => Math.abs(x - a) < 1e-9);

describe('duzenlilestirme yol.json (book Figure 7.4)', () => {
  it('has consistent shapes', () => {
    expect(n).toBeGreaterThan(50);
    expect(yol.ozellikler).toHaveLength(8);
    for (const m of [yol.ridge.katsayilar, yol.lasso.katsayilar]) {
      expect(m).toHaveLength(n);
      for (const row of m) expect(row).toHaveLength(yol.ozellikler.length);
    }
    for (const v of [yol.lasso.cv_ortalama, yol.lasso.cv_se, yol.ridge_cv.cv_ortalama, yol.ridge_cv.cv_se])
      expect(v).toHaveLength(n);
    expect([...yol.alfalar].sort((a, b) => a - b)).toEqual(yol.alfalar);
  });
  it('lasso CV-min alpha ~0.02 zeroes nothing', () => {
    expect(yol.lasso.alfa_min).toBeCloseTo(0.02, 2);
    const i = at(yol.lasso.alfa_min);
    expect(i).toBeGreaterThanOrEqual(0);
    expect(yol.lasso.katsayilar[i].filter((c) => c === 0)).toHaveLength(0);
  });
  it('lasso 1-SE alpha ~1.63 zeroes exactly NumServices and InternetService_No', () => {
    expect(yol.lasso.alfa_1se).toBeCloseTo(1.63, 2);
    const i = at(yol.lasso.alfa_1se);
    expect(i).toBeGreaterThanOrEqual(0);
    const zero = yol.ozellikler.filter((_, j) => yol.lasso.katsayilar[i][j] === 0);
    expect(zero.sort()).toEqual(['InternetService_No', 'NumServices']);
  });
  it('ridge never hits exact zero; MSE-criterion alphas match the book', () => {
    expect(yol.ridge.katsayilar.flat().filter((c) => c === 0)).toHaveLength(0);
    expect(yol.ridge_cv.alfa_min).toBeCloseTo(1.54, 2);
    expect(yol.ridge_cv.alfa_1se).toBeCloseTo(76.09, 2);
  });
});
