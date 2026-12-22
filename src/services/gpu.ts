/**
 * Proteção contra travamentos do 3D.
 *
 * Antes de iniciar o primeiro renderizador gravamos "pending". Se a aba for
 * encerrada pelo sistema (GPU sobrecarregada, falta de memória), a marca
 * continua lá e, na próxima visita, o site abre com fotografias em vez de
 * repetir o travamento. O 3D só volta quando a pessoa toca em "Ativar 3D".
 */
const KEY = 'lel:3d';

const read = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
const write = (value: string) => {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    /* sem armazenamento: a proteção fica só nesta visita */
  }
};

const previous = read();
if (previous === 'pending') write('off');
let blocked = previous === 'pending' || previous === 'off';
const listeners = new Set<() => void>();

export const gpuBlocked = () => blocked;

export function onGpuChange(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** A pessoa pediu o 3D: tenta de novo, ainda sob vigilância. */
export function allowGpu() {
  blocked = false;
  write('pending');
  listeners.forEach((fn) => fn());
}

export const probeStart = () => write('pending');
export const probeDone = () => write('ok');
export function probeFail() {
  blocked = true;
  write('off');
  listeners.forEach((fn) => fn());
}

/** Celulares, tablets e aparelhos modestos usam a versão leve do 3D. */
export function lightTier() {
  try {
    const nav = navigator as Navigator & { deviceMemory?: number };
    const touch = window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(hover: none)').matches;
    const small = Math.min(window.screen.width, window.screen.height) < 700;
    const weak = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 3;
    return touch || small || weak;
  } catch {
    return true;
  }
}
