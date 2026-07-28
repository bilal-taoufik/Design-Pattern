export type Subscriber<T> = (value: T) => void;

/**
 * Transporte une valeur et prévient ses abonnés lorsqu'elle change.
 */
export class Observable<T> {
  private readonly subscribers = new Set<Subscriber<T>>();

  public constructor(private value: T) {}

  public getValue(): T {
    return this.value;
  }

  public subscribe(callback: Subscriber<T>): () => void {
    this.subscribers.add(callback);
    callback(this.value);

    // La fonction retournée permet de se désabonner et évite les fuites mémoire.
    return () => {
      this.subscribers.delete(callback);
    };
  }

  public next(value: T): void {
    this.value = value;
    this.subscribers.forEach((callback) => {
      callback(value);
    });
  }
}
