import { useCallback, useState } from 'react';
import type { Coordinates } from '@/features/events/models/event';

type GeolocationStatus = 'idle' | 'locating' | 'error';

const ERROR_MESSAGES: Record<number, string> = {
  1: 'Permissão de localização negada. Libere no navegador ou informe as coordenadas.',
  2: 'Não foi possível descobrir sua localização agora.',
  3: 'A localização demorou demais para responder. Tente de novo.',
};

/** Pede a localização do navegador e entrega as coordenadas a `onLocated`. */
export function useGeolocation(onLocated: (coordinates: Coordinates) => void) {
  const [status, setStatus] = useState<GeolocationStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const locate = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setStatus('error');
      setError('Este navegador não oferece localização. Informe as coordenadas.');
      return;
    }

    setStatus('locating');
    setError(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setStatus('idle');
        onLocated({
          latitude: Number(coords.latitude.toFixed(4)),
          longitude: Number(coords.longitude.toFixed(4)),
        });
      },
      (failure) => {
        setStatus('error');
        setError(ERROR_MESSAGES[failure.code] ?? ERROR_MESSAGES[2]);
      },
      { timeout: 10_000, maximumAge: 600_000 },
    );
  }, [onLocated]);

  return { isLocating: status === 'locating', error, locate };
}
