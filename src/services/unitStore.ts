import { UNITS } from '@/constants/hospital';

const KEY = 'hospitalsys_unit';

/** Guarda a unidade ativa no navegador para que ela não volte ao padrão ao recarregar a página. */
export const unitStore = {
  get: (): number => {
    try {
      const value = Number(localStorage.getItem(KEY));
      return Number.isInteger(value) && value >= 0 && value < UNITS.length ? value : 0;
    } catch {
      return 0;
    }
  },
  set: (index: number): void => {
    try {
      localStorage.setItem(KEY, String(index));
    } catch {
      /* armazenamento bloqueado: vale só até recarregar */
    }
  },
};
