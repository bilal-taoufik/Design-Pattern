/** Contrat commun aux trois moyens de stockage. */
export interface StorageStrategy {
  get<T>(key: string): Promise<T | undefined>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  clear(): Promise<void>;
}

/** Stockage temporaire en mémoire. */
export class VolatileStorage implements StorageStrategy {
  private readonly data = new Map<string, unknown>();

  public async get<T>(key: string): Promise<T | undefined> {
    return this.data.get(key) as T | undefined;
  }

  public async set<T>(key: string, value: T): Promise<void> {
    this.data.set(key, value);
  }

  public async remove(key: string): Promise<void> {
    this.data.delete(key);
  }

  public async clear(): Promise<void> {
    this.data.clear();
  }
}

/** Adaptateur simple autour du localStorage du navigateur. */
export class LocalStorageAdapter implements StorageStrategy {
  public async get<T>(key: string): Promise<T | undefined> {
    const value = localStorage.getItem(key);
    return value === null ? undefined : (JSON.parse(value) as T);
  }

  public async set<T>(key: string, value: T): Promise<void> {
    localStorage.setItem(key, JSON.stringify(value));
  }

  public async remove(key: string): Promise<void> {
    localStorage.removeItem(key);
  }

  public async clear(): Promise<void> {
    localStorage.clear();
  }
}

/** Stockage IndexedDB avec la même API asynchrone que les autres stratégies. */
export class IndexedDBStorage implements StorageStrategy {
  private readonly databaseName = "mini-framework";
  private readonly storeName = "state";

  private openDatabase(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.databaseName, 1);

      request.onupgradeneeded = () => {
        request.result.createObjectStore(this.storeName);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  private async request<T>(
    mode: IDBTransactionMode,
    action: (store: IDBObjectStore) => IDBRequest<T>,
  ): Promise<T> {
    const database = await this.openDatabase();

    return new Promise((resolve, reject) => {
      const transaction = database.transaction(this.storeName, mode);
      const request = action(transaction.objectStore(this.storeName));

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      transaction.oncomplete = () => database.close();
    });
  }

  public async get<T>(key: string): Promise<T | undefined> {
    return this.request("readonly", (store) => store.get(key));
  }

  public async set<T>(key: string, value: T): Promise<void> {
    await this.request("readwrite", (store) => store.put(value, key));
  }

  public async remove(key: string): Promise<void> {
    await this.request("readwrite", (store) => store.delete(key));
  }

  public async clear(): Promise<void> {
    await this.request("readwrite", (store) => store.clear());
  }
}
