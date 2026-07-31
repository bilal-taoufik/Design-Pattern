import type { StorageStrategy } from "./strategy";
import { VolatileStorage } from "./strategy";
import { Observable } from "./observer";

/** Configuration unique et partagée dans toute l'application. */
export class AppConfig {
  private static instance: AppConfig | undefined;
  private readonly config = new Map<string, string>();

  private constructor() {}

  public static getInstance(): AppConfig {
    if (AppConfig.instance === undefined) {
      AppConfig.instance = new AppConfig();
    }

    return AppConfig.instance;
  }

  public set(key: string, value: string): void {
    this.config.set(key, value);
  }

  public get(key: string): string | undefined {
    return this.config.get(key);
  }
}

/** Store global unique qui délègue le stockage à une Strategy. */
export class AppStore<State extends Record<string, unknown> = Record<string, unknown>> {
  private static instance: AppStore | undefined;
  private strategy: StorageStrategy = new VolatileStorage();
  private state = {} as State;
  public readonly changes = new Observable<State>(this.state);

  private constructor() {}

  public static getInstance<State extends Record<string, unknown> = Record<string, unknown>>(): AppStore<State> {
    if (AppStore.instance === undefined) {
      AppStore.instance = new AppStore();
    }

    return AppStore.instance as AppStore<State>;
  }

  public setStrategy(strategy: StorageStrategy): void {
    this.strategy = strategy;
  }

  public getState<T>(key: string): Promise<T | undefined> {
    const value = this.state[key] as T | undefined;
    return value === undefined ? this.strategy.get<T>(key) : Promise.resolve(value);
  }

  public async setState<Key extends keyof State>(key: Key, value: State[Key]): Promise<void> {
    this.state = { ...this.state, [key]: value };
    this.changes.next(this.state);
    await this.strategy.set(String(key), value);
  }

  public async removeState(key: keyof State): Promise<void> {
    const state = { ...this.state };
    delete state[key];
    this.state = state;
    this.changes.next(this.state);
    await this.strategy.remove(String(key));
  }

  public async clear(): Promise<void> {
    this.state = {} as State;
    this.changes.next(this.state);
    await this.strategy.clear();
  }
}
