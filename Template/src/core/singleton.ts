import type { StorageStrategy } from "./strategy";
import { VolatileStorage } from "./strategy";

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
export class AppStore {
  private static instance: AppStore | undefined;
  private strategy: StorageStrategy = new VolatileStorage();

  private constructor() {}

  public static getInstance(): AppStore {
    if (AppStore.instance === undefined) {
      AppStore.instance = new AppStore();
    }

    return AppStore.instance;
  }

  public setStrategy(strategy: StorageStrategy): void {
    this.strategy = strategy;
  }

  public getState<T>(key: string): Promise<T | undefined> {
    return this.strategy.get<T>(key);
  }

  public setState<T>(key: string, value: T): Promise<void> {
    return this.strategy.set(key, value);
  }

  public removeState(key: string): Promise<void> {
    return this.strategy.remove(key);
  }

  public clear(): Promise<void> {
    return this.strategy.clear();
  }
}
