/**
 * Classe de base d'un composant avec un cycle de vie simple.
 */
export abstract class Component {
  private element: HTMLElement | undefined;

  public abstract render(): HTMLElement;

  public mount(parent: HTMLElement): void {
    this.element = this.render();
    parent.replaceChildren(this.element);
    this.onMount();
  }

  public update(): void {
    if (this.element === undefined) {
      return;
    }

    const newElement = this.render();
    this.element.replaceWith(newElement);
    this.element = newElement;
    this.onUpdate();
  }

  public destroy(): void {
    this.onDestroy();
    this.element?.remove();
    this.element = undefined;
  }

  public onMount(): void {}

  public onUpdate(): void {}

  public onDestroy(): void {}
}
