import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { studyStorage } from '../utils/studyStorage';

// Bind writes to the identity at render time, including delayed callbacks.
export function useStudyStorage() {
  const accountId = useAuth().user?.id;
  return useMemo(() => studyStorage(accountId), [accountId]);
}
