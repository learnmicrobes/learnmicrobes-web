import { expect, test, jest } from '@jest/globals';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import MembershipPreview from './MembershipPreview';

let mockSignedIn = false;
let mockStatus = 'free';
jest.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ user: mockSignedIn ? {id:'test-user'} : null, isAuthReady:true })
}));
jest.mock('../../hooks/useExamPass', () => ({
  useExamPass: () => ({
    activeUntil:mockStatus === 'active' ? new Date(2030,1,1) : null,
    isLoading:mockStatus === 'loading', failed:mockStatus === 'failed'
  })
}));
jest.mock('../../data/caseCatalog.generated', () => ({
  catalog:[{id:'free'}, {id:'locked', title:'Selected example', stages:[{},{}]}], freeIds:['free'], casePassEnabled:true
}));
jest.mock('../../config/examPass', () => ({
  EXAM_PASS_PRICE:'TEST PRICE', EXAM_PASS_ON_SALE:true, formatPassDate:()=>'later', foundingPrice:()=>({nextPrice:'NEXT PRICE', lastDay:'LAST DAY'}),
  buildExamPassCheckoutUrl:()=> 'https://example.invalid/checkout'
}));
function render(signedIn: boolean, status: string) {
  mockSignedIn = signedIn;
  mockStatus = status;
  return renderToStaticMarkup(<StaticRouter location="/pro?case=locked"><MembershipPreview /></StaticRouter>);
}
test('guests see the price and retain the selected case through authentication', () => {
  const page = render(false, 'free');
  expect(page).toContain('TEST PRICE');
  expect(page).toContain('Goes to NEXT PRICE after LAST DAY');
  expect(page).toContain('Selected example');
  expect(page).toContain('/login?redirectTo=%2Fpro%3Fcase%3Dlocked');
  expect(page).toContain('/case-study-simulator?tier=free');
  expect(page).not.toContain('example.invalid/checkout');
});
test('checkout is limited to verified free accounts', () => {
  expect(render(true,'free')).toContain('example.invalid/checkout');
  for (const status of ['failed','loading','active']) {
    expect(render(true,status)).not.toContain('example.invalid/checkout');
  }
  expect(render(true,'active')).toContain('/case-study-simulator?start=locked');
});
test('Back returns to the page the visitor came from, with the case library as the fallback', () => {
  window.history.replaceState(null, '');
  expect(render(false,'free')).toContain('← Case library');
  window.history.replaceState({idx:2}, '');
  const page = render(false,'free');
  expect(page).toContain('← Back');
  expect(page).not.toContain('← Case library');
  window.history.replaceState(null, '');
});
