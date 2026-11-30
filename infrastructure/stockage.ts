import type { User } from "../domaine/utilisateur.ts";

export interface StoragePort {
  set<T>(key: string, value: T): void;
  get<T>(key: string): T | null;
  remove(key: string): void;
}

type KeyValueStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export class JsonStorageAdapter implements StoragePort {
  private readonly storage: KeyValueStorage;

  constructor(storage: KeyValueStorage) {
    this.storage = storage;
  }

  get<T>(key: string): T | null {
    const raw = this.storage.getItem(key);
    return raw === null ? null : JSON.parse(raw) as T;
  }

  set<T>(key: string, value: T): void {
    const raw = JSON.stringify(value);
    if (raw === undefined) throw new TypeError("Valeur non sérialisable en JSON.");
    this.storage.setItem(key, raw);
  }

  remove(key: string): void {
    this.storage.removeItem(key);
  }
}

export function creerStockageMemoire(): StoragePort {
  const values = new Map<string, string>();
  return new JsonStorageAdapter({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => { values.set(key, value); },
    removeItem: (key) => { values.delete(key); },
  });
}

export function saveUser(storage: StoragePort, user: User): void {
  storage.set(`user:${user.id}`, user);
}
