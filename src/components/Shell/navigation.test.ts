import { expect, test } from '@jest/globals';
import { getNavSection, getParentPath, getPassLinks, isTabRoot, resolveRouteAlias, toolGroups } from './navigation';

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
  expect(getNavSection('/pro/')).toBe('exam-pass');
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

test('header sign-in and Exam Pass links keep the selected term and lesson through signup', () => {
  const path = '/pro?episode=streptococcus-pyogenes&days=180';
  const query = '?redirectTo=' + encodeURIComponent(path);
  const expected = { plans: path, signIn: '/login' + query };
  expect(getPassLinks('/pro', path.slice(4))).toEqual(expected);
  expect(getPassLinks('/register', query)).toEqual(expected);
  expect(getPassLinks('/login', query)).toEqual(expected);
  expect(getPassLinks('/lab-run/streptococcus-pyogenes', '')).toEqual({
    plans: '/pro?episode=streptococcus-pyogenes',
    signIn: '/login?redirectTo=' + encodeURIComponent('/lab-run/streptococcus-pyogenes')
  });
  expect(getPassLinks('/lab-run', '')).toEqual({ plans: '/pro', signIn: '/login' });
  for (const url of ['/profile', '//example.com/pro', '/pro/../elsewhere', '/practice']) {
    expect(getPassLinks('/register', '?redirectTo=' + encodeURIComponent(url)))
      .toEqual({ plans: '/pro', signIn: '/login' });
  }
});
