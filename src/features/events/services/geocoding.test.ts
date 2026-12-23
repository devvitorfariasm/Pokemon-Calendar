import { afterEach, describe, expect, it, vi } from 'vitest';
import { addressQueries, geocodeAddress } from '@/features/events/services/geocoding';

const ADDRESS = 'Av. Paulista, 1578 - Bela Vista, São Paulo - SP, 01310-200';

const jsonResponse = (body: unknown) => ({ ok: true, status: 200, json: async () => body }) as Response;

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('addressQueries', () => {
  it('tenta o endereço como veio, depois sem CEP e por fim só rua e cidade', () => {
    expect(addressQueries(ADDRESS)).toEqual([
      ADDRESS,
      'Avenida Paulista, 1578, Bela Vista, São Paulo, SP',
      'Avenida Paulista, São Paulo, SP',
    ]);
  });

  it('expande "R." para "Rua"', () => {
    expect(addressQueries('R. Augusta, 100 - São Paulo - SP')[1]).toBe('Rua Augusta, 100, São Paulo, SP');
  });

  it('não repete consultas iguais nem aceita texto vazio', () => {
    expect(addressQueries('São Paulo')).toEqual(['São Paulo']);
    expect(addressQueries('   ')).toEqual([]);
  });
});

describe('geocodeAddress', () => {
  it('devolve as coordenadas do primeiro resultado', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([{ lat: '-23.5614984', lon: '-46.6559642' }]));
    vi.stubGlobal('fetch', fetchMock);

    await expect(geocodeAddress(ADDRESS)).resolves.toEqual({ latitude: -23.5615, longitude: -46.65596 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(new URL(fetchMock.mock.calls[0][0]).searchParams.get('q')).toBe(ADDRESS);
  });

  it('tenta as formas mais genéricas quando a primeira não acha nada', async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse([]))
      .mockResolvedValueOnce(jsonResponse([{ lat: '-23.56', lon: '-46.65' }]));
    vi.stubGlobal('fetch', fetchMock);

    const result = geocodeAddress(ADDRESS);
    await vi.runAllTimersAsync();

    await expect(result).resolves.toEqual({ latitude: -23.56, longitude: -46.65 });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('devolve null quando nenhuma forma é encontrada', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse([])));

    const result = geocodeAddress(ADDRESS);
    await vi.runAllTimersAsync();

    await expect(result).resolves.toBeNull();
  });

  it('propaga falha do serviço', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503 } as Response));
    await expect(geocodeAddress(ADDRESS)).rejects.toThrow('503');
  });
});
