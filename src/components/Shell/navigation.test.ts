import { expect, test } from '@jest/globals';
import { getNavSection, getParentPath, isTabRoot, resolveRouteAlias, toolGroups } from './navigation';

test('the menus, aliases and trailing slashes share the same section', () => {
  for (const path of ['/review/', '/daily', '/study-plan/', '/study-quiz', '/mock-exam/']) {
    expect(getNavSection(path)).toBe('review');
  }
  for (const group of toolGroups) {
    for (const item of group.items) expect(getNavSection(item.path + '/')).toBe('tools');
  }
  expect(resolveRouteAlias('/tools/')).toBe('/guides');
  expect(getNavSection('/atlas/')).toBe('atlas');
  expect(getNavSection('/lab-run/sputum')).toBe('lab-run');
  expect(getNavSection('/about')).toBeNull();
  expect(getNavSection('/')).toBe('home');
});

test('phone roots and direct-entry fallback paths respect the displayed sections', () => {
  for (const path of ['/review', '/atlas/', '/lab-run/', '/login/', '/search']) expect(isTabRoot(path)).toBe(true);
  expect(isTabRoot('/study-plan')).toBe(false);
  expect(getParentPath('/study-plan/')).toBe('/practice');
  expect(getParentPath('/daily')).toBe('/practice');
  expect(getParentPath('/lab-run/sputum')).toBe('/lab-run');
});
