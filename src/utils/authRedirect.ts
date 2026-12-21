export const hasPasswordRecoveryUrl = () => {
  if (typeof window === 'undefined') return false;
  const { hash, search } = window.location;
  return new URLSearchParams(hash.slice(1)).get('type') === 'recovery' ||
    new URLSearchParams(search).get('type') === 'recovery';
};

export const getSafeAuthRedirectPath = (value: string | null) => {
  if (!value || !value.startsWith('/') || value.startsWith('//') || /[\\\r\n\t]/.test(value)) {
    return null;
  }

  const normalizedValue = new URL(value, 'https://local.invalid').pathname.toLowerCase();

  if (
    normalizedValue.startsWith('//') ||
    normalizedValue.startsWith('/login') ||
    normalizedValue.startsWith('/auth') ||
    normalizedValue.startsWith('/register')
  ) {
    return null;
  }

  return value;
};

export const buildAuthRedirectPath = (authPath: '/login' | '/register', redirectTo?: string | null) => {
  const safeRedirect = getSafeAuthRedirectPath(redirectTo ?? null);

  if (!safeRedirect) {
    return authPath;
  }

  return `${authPath}?redirectTo=${encodeURIComponent(safeRedirect)}`;
};
