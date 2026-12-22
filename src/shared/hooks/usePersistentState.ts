import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { readStored, writeStored } from '@/shared/lib/storage';

/** useState que lembra o valor entre visitas. */
export function usePersistentState<T>(key: string, initialValue: T): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => readStored(key, initialValue));

  useEffect(() => {
    writeStored(key, value);
  }, [key, value]);

  return [value, setValue];
}
