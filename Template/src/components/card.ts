import { TagBuilder } from "../core/builder";
/** Carte reutilisable dont le contenu constitue le slot. */
export class Card {
  public constructor(private readonly children: HTMLElement[]) {}
  public render(): HTMLElement {
    const card = new TagBuilder("article").withClass("card");
    this.children.forEach((child) => card.withChild(child));
    return card.build();
  }
}
