/**
 * Autenticação DEMONSTRATIVA, apenas no navegador. Não substitui um backend:
 * serve para apresentar o fluxo. A senha é guardada somente como hash.
 */
import { load, save } from './storage';

interface Account {
  name: string;
  email: string;
  salt: string;
  hash: string;
}

export interface User {
  name: string;
  email: string;
}

async function digest(password: string, salt: string) {
  if (!globalThis.crypto?.subtle) throw new Error('O cadastro exige uma conexão segura (https ou localhost).');
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function register(name: string, email: string, password: string): Promise<User> {
  const accounts = load<Account[]>('accounts', []);
  const key = email.trim().toLowerCase();
  if (accounts.some((a) => a.email === key)) throw new Error('Já existe uma conta com este e-mail neste navegador.');
  const salt = Math.random().toString(36).slice(2);
  save('accounts', [...accounts, { name: name.trim(), email: key, salt, hash: await digest(password, salt) }]);
  return { name: name.trim(), email: key };
}

export async function login(email: string, password: string): Promise<User> {
  const account = load<Account[]>('accounts', []).find((a) => a.email === email.trim().toLowerCase());
  if (!account || account.hash !== (await digest(password, account.salt))) throw new Error('E-mail ou senha não conferem.');
  return { name: account.name, email: account.email };
}
