// ===== EXERCICES : OBSERVER PATTERN =====

// Exercice 1 : Implémenter la classe Observable
// Créez une classe générique Observable qui gère l'abonnement et la notification des subscribers.

type Subscriber<Value> = (value: Value) => void

interface ObservableInterface<Value> {
  notify(value: Value): void
  subscribe(subscriber: Subscriber<Value>): void
}

interface MessageInterface {
  next(message: string): void
}

// TODO: La classe Observable doit :
// - Stocker une liste de subscribers
// - Permettre l'abonnement de nouveaux subscribers via subscribe()
// - Notifier tous les subscribers lorsqu'une valeur change via notify()
// - Être générique pour fonctionner avec tout type de valeur

abstract class Observable<Value> implements ObservableInterface<Value> {
  public constructor(
    private readonly subscribers: Array<Subscriber<Value>> = []
  ) { }

  public notify(value: Value): void {
    this.subscribers.forEach(subscriber => {
      subscriber(value);
    });
  }

  public subscribe(subscriber: Subscriber<Value>): void {
    this.subscribers.push(subscriber);
  }
}

// Exercice 2 : Implémenter un éditeur de messages
// Créez une classe MessagePublisher qui étend Observable et implémente MessageInterface.

// TODO: La classe MessagePublisher doit :
// - Hériter de la classe Observable avec le type string
// - Implémenter l'interface MessageInterface
// - Déclencher la notification des subscribers lors de l'appel à publish()

class MessagePublisher extends Observable<string> implements MessageInterface {
  public next(message: string): void {
    this.notify(message);
  }
}

const messagePublisher = new MessagePublisher();

messagePublisher.subscribe(message => {
  console.log(`Nouveau message : ${message}.`);
});

messagePublisher.next("Hello, world!");
messagePublisher.next("¡Hola, mundo!");
messagePublisher.next("Bonjour, le monde !");