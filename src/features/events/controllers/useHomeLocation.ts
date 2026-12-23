import { useCallback, useEffect, useRef, useState } from 'react';
import type { Coordinates } from '@/features/events/models/event';
import { geocodeAddress } from '@/features/events/services/geocoding';
import { usePersistentState } from '@/shared/hooks/usePersistentState';

/** `coordinates: null` significa que a pessoa removeu o endereço de propósito. */
interface StoredHome {
  address: string;
  coordinates: Coordinates | null;
}

/** Endereço inicial opcional, definido em `.env.local` (fora do git). */
const DEFAULT_ADDRESS = (import.meta.env.VITE_HOME_ADDRESS ?? '').trim();

/**
 * Guarda o endereço de casa e suas coordenadas, usadas como origem
 * para calcular a distância até cada loja.
 */
export function useHomeLocation() {
  const [home, setHome] = usePersistentState<StoredHome | null>('pokemon-agenda.home', null);
  const [isLocating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const latestRequest = useRef(0);
  const didAutoLocate = useRef(false);

  const saveAddress = useCallback(
    async (address: string) => {
      const text = address.trim();
      if (!text) return;

      const request = ++latestRequest.current;
      setLocating(true);
      setError(null);
      try {
        const coordinates = await geocodeAddress(text);
        if (request !== latestRequest.current) return;
        if (coordinates) setHome({ address: text, coordinates });
        else setError('Endereço não encontrado. Tente escrever rua, número, cidade e estado.');
      } catch {
        if (request === latestRequest.current) setError('Não foi possível localizar o endereço agora. Tente de novo.');
      } finally {
        if (request === latestRequest.current) setLocating(false);
      }
    },
    [setHome],
  );

  const clear = useCallback(() => {
    latestRequest.current += 1;
    setLocating(false);
    setError(null);
    setHome({ address: '', coordinates: null });
  }, [setHome]);

  // Primeira visita: localiza o endereço padrão uma única vez.
  useEffect(() => {
    if (home !== null || !DEFAULT_ADDRESS || didAutoLocate.current) return;
    didAutoLocate.current = true;
    void saveAddress(DEFAULT_ADDRESS);
  }, [home, saveAddress]);

  return {
    address: home ? home.address : DEFAULT_ADDRESS,
    coordinates: home?.coordinates ?? null,
    isLocating,
    error,
    saveAddress,
    clear,
  };
}

export type HomeLocation = ReturnType<typeof useHomeLocation>;
