import { expect, jest, test } from '@jest/globals';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import AccountPage from './AccountPage';

const mockRead = jest.fn(async () => ({ data: { display_name: 'Original' }, error: null }));
let mockUser = { id: 'one', email: 'one@example.invalid' };
let mockRecovering = true;

jest.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    isAuthReady: true, user: mockUser, recovering: mockRecovering,
    finishRecovery: () => { mockRecovering = false; }
  })
}));
jest.mock('../../lib/supabaseClient', () => ({
  supabase: {
    auth: {
      updateUser: async () => {
        mockUser = { ...mockUser };
        return { error: null };
      }
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: mockRead }) }) })
  }
}));
jest.mock('../../hooks/useBookmarks', () => ({ useBookmarks: () => ({ bookmarks: [] }) }));
jest.mock('../../hooks/useLearnProgress', () => ({ useLearnProgress: () => ({ progressRows: [] }) }));
jest.mock('../../hooks/useQuizHistory', () => ({ useQuizHistory: () => ({ quizAttempts: [], weakestAreas: [] }) }));
jest.mock('../../hooks/useExamPass', () => ({ useExamPass: () => ({ activeUntil: null }) }));
jest.mock('../MicrobeAvatar', () => ({ MicrobeAvatar: () => null }));

test('password update keeps feedback and draft edits when the SDK replaces the same user', async () => {
  const env = globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean };
  const previous = env.IS_REACT_ACT_ENVIRONMENT;
  env.IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.createElement('div');
  const root = createRoot(host);
  const frame = jest.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
  const render = () => root.render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AccountPage />
    </MemoryRouter>
  );
  mockRead.mockResolvedValue({data: { display_name: 'Original' }, error: null});
  const type = (input: HTMLInputElement, value: string) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  try {
    await act(async () => { render(); });
    const name = host.querySelector<HTMLInputElement>('.account-form input')!;
    const form = host.querySelector<HTMLFormElement>('.account-password-form')!;
    act(() => {
      type(name, 'Unsaved edit');
      form.querySelectorAll('input').forEach(input => type(input, 'Synthetic-Study1!'));
    });
    await act(async () => { form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });
    expect(host.querySelector('.account-password-form')).toBeNull();
    expect(host.querySelector('.account-feedback')?.textContent).toContain('Password updated');
    expect(name.value).toBe('Unsaved edit');
    expect(mockRead).toHaveBeenCalledTimes(1);
    mockUser = { id: 'two', email: 'two@example.invalid' };
    await act(async () => { render(); });
    expect(mockRead).toHaveBeenCalledTimes(2);
    expect(host.querySelector('.account-feedback')?.textContent).toBe('');
  } finally {
    act(() => root.unmount());
    frame.mockRestore();
    env.IS_REACT_ACT_ENVIRONMENT = previous;
  }
});
