/** A API devolve os estados brasileiros sem acento; aqui fica a grafia correta para exibir. */
const ACCENTED_STATE_NAMES: Record<string, string> = {
  Amapa: 'Amapá',
  Ceara: 'Ceará',
  'Espirito Santo': 'Espírito Santo',
  Goias: 'Goiás',
  Maranhao: 'Maranhão',
  Para: 'Pará',
  Paraiba: 'Paraíba',
  Parana: 'Paraná',
  Piaui: 'Piauí',
  Rondonia: 'Rondônia',
  'Sao Paulo': 'São Paulo',
};

export function stateLabel(state: string): string {
  return ACCENTED_STATE_NAMES[state] ?? state;
}
