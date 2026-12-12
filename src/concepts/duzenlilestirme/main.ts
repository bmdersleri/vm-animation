import '../../core/theme.css';
import './duzenlilestirme.css';
import { mountConceptPage, type ConceptPage } from '../../core/shell';
import { duzenlilestirmeScenario, type DzParams } from './scenario';
import { mountDzParams } from './controls';
import { mountDzScene } from './scene';

export const duzenlilestirmePage: ConceptPage<DzParams> = {
  title: 'Düzenlileştirme: ridge ve lasso katsayı yolu',
  chapter: 'Bölüm 7 · Regresyon Analizi',
  scenario: duzenlilestirmeScenario,
  mountScene: mountDzScene,
  mountParams: mountDzParams,
};

const app = document.querySelector<HTMLElement>('#app');
if (app) mountConceptPage(app, duzenlilestirmePage);
