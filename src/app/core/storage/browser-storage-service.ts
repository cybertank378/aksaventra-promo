/**
 * SSR-safe singleton service encapsulating browser localStorage and cookie access.
 */
export class BrowserStorageService {
  private static instance: BrowserStorageService | null = null;

  private constructor() {}

  public static getInstance(): BrowserStorageService {
    if (!BrowserStorageService.instance) {
      BrowserStorageService.instance = new BrowserStorageService();
    }
    return BrowserStorageService.instance;
  }

  private getLocalStorage(): Storage | null {
    if (typeof window === "undefined") {
      return null;
    }
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  }

  public isAvailable(): boolean {
    return this.getLocalStorage() !== null;
  }

  public getItem(key: string): string | null {
    const storage = this.getLocalStorage();
    if (!storage) {
      return null;
    }
    try {
      return storage.getItem(key);
    } catch {
      return null;
    }
  }

  public setItem(key: string, value: string): boolean {
    const storage = this.getLocalStorage();
    if (!storage) {
      return false;
    }
    try {
      storage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  public removeItem(key: string): void {
    const storage = this.getLocalStorage();
    if (!storage) {
      return;
    }
    try {
      storage.removeItem(key);
    } catch {
      // Ignore storage access errors gracefully
    }
  }

  public getJson<T>(key: string, guard?: (value: unknown) => value is T): T | null {
    const raw = this.getItem(key);
    if (!raw) {
      return null;
    }
    try {
      const parsed: unknown = JSON.parse(raw);
      if (guard && !guard(parsed)) {
        return null;
      }
      return parsed as T;
    } catch {
      return null;
    }
  }

  public setJson<T>(key: string, value: T): boolean {
    try {
      return this.setItem(key, JSON.stringify(value));
    } catch {
      return false;
    }
  }

  public getCookie(name: string): string | null {
    if (typeof document === "undefined") {
      return null;
    }
    const prefix = `${name}=`;
    for (const part of document.cookie.split(";")) {
      const trimmed = part.trim();
      if (trimmed.startsWith(prefix)) {
        return decodeURIComponent(trimmed.slice(prefix.length));
      }
    }
    return null;
  }
}

export function getBrowserStorageService(): BrowserStorageService {
  return BrowserStorageService.getInstance();
}
