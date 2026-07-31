import { TagBuilder } from "../core/builder";
import { Store } from "../store/store";
import { Component } from "./component";
 
export class StoreDemoComponent extends Component {
  private readonly store = Store.getInstance();
  private unsubscribe: (() => void) | undefined;
 
  private themeLabel: HTMLElement | undefined;
  private counterLabel: HTMLElement | undefined;
 
  public render(): HTMLElement {
    this.themeLabel = new TagBuilder("strong").build();
    this.counterLabel = new TagBuilder("strong").build();
 
    const toggleThemeButton = new TagBuilder("button")
      .withClass("primary")
      .withText("Changer le thème")
      .withEvent("click", () => {
        this.store.dispatch({ type: "TOGGLE_THEME" });
      })
      .build();
 
    const incrementButton = new TagBuilder("button")
      .withText("+1 (Store global)")
      .withEvent("click", () => {
        this.store.dispatch({ type: "INCREMENT" });
      })
      .build();
 
    const resetButton = new TagBuilder("button")
      .withText("Reset")
      .withEvent("click", () => {
        this.store.dispatch({ type: "RESET_COUNTER" });
      })
      .build();
 
    return new TagBuilder("section")
      .withClass("counter-card")
      .withChild(
        new TagBuilder("p")
          .withText("Thème : ")
          .withChild(this.themeLabel)
          .build(),
      )
      .withChild(
        new TagBuilder("p")
          .withText("Compteur global : ")
          .withChild(this.counterLabel)
          .build(),
      )
      .withChild(toggleThemeButton)
      .withChild(incrementButton)
      .withChild(resetButton)
      .build();
  }
 
  public override onMount(): void {

    this.unsubscribe = this.store.subscribe((state) => {
      if (this.themeLabel !== undefined) {
        this.themeLabel.textContent = state.theme;
      }
      if (this.counterLabel !== undefined) {
        this.counterLabel.textContent = String(state.counter);
      }
    });
  }
 
  public override onDestroy(): void {
    this.unsubscribe?.();
  }
}