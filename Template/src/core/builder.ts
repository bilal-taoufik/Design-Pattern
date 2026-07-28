/**
 * Construit progressivement un élément HTML.
 * Chaque méthode retourne `this` pour permettre l'écriture en chaîne.
 */
export class TagBuilder {
  private readonly element: HTMLElement;
  private readonly events = new Map<string, EventListener>();

  public constructor(tagName: keyof HTMLElementTagNameMap) {
    this.element = document.createElement(tagName);
  }

  public withText(text: string): this {
    this.element.textContent = text;
    return this;
  }

  public withClass(className: string): this {
    this.element.classList.add(...className.split(" "));
    return this;
  }

  public withoutClass(className: string): this {
    this.element.classList.remove(...className.split(" "));
    return this;
  }

  public withStyle(property: string, value: string): this {
    this.element.style.setProperty(property, value);
    return this;
  }

  public withAttribute(name: string, value: string): this {
    this.element.setAttribute(name, value);
    return this;
  }

  public withEvent(eventName: string, handler: EventListener): this {
    this.withoutEvent(eventName);
    this.events.set(eventName, handler);
    this.element.addEventListener(eventName, handler);
    return this;
  }

  public withoutEvent(eventName: string): this {
    const handler = this.events.get(eventName);

    if (handler !== undefined) {
      this.element.removeEventListener(eventName, handler);
      this.events.delete(eventName);
    }

    return this;
  }

  public withChild(child: HTMLElement): this {
    this.element.appendChild(child);
    return this;
  }

  public build(): HTMLElement {
    return this.element;
  }
}
