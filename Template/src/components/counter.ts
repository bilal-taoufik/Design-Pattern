import { TagBuilder } from "../core/builder";
import { Observable } from "../core/observer";
import { Component } from "./component";

/** Petit composant qui démontre la liaison Observable vers le DOM. */
export class CounterComponent extends Component {
  private readonly count = new Observable(0);
  private valueElement: HTMLElement | undefined;
  private unsubscribe: (() => void) | undefined;

  public render(): HTMLElement {
    this.valueElement = new TagBuilder("strong")
      .withClass("counter-value")
      .withText("0")
      .build();

    const button = new TagBuilder("button")
      .withClass("primary")
      .withText("Ajouter 1")
      .withEvent("click", () => {
        this.count.next(this.count.getValue() + 1);
      })
      .build();

    return new TagBuilder("section")
      .withClass("counter-card")
      .withChild(
        new TagBuilder("p")
          .withText("Une action modifie l'Observable, puis le DOM se met à jour.")
          .build(),
      )
      .withChild(this.valueElement)
      .withChild(button)
      .build();
  }

  public override onMount(): void {
    this.unsubscribe = this.count.subscribe((value) => {
      if (this.valueElement !== undefined) {
        this.valueElement.textContent = String(value);
      }
    });
  }

  public override onDestroy(): void {
    this.unsubscribe?.();
  }
}
