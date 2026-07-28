/** Types d'éléments simples disponibles dans la Factory. */
export type ElementType =
  | "button"
  | "div"
  | "image"
  | "horizontalRule"
  | "input"
  | "heading"
  | "span"
  | "paragraph";

export interface TagOptions {
  text?: string;
  className?: string;
  src?: string;
  alt?: string;
  level?: 1 | 2 | 3;
  onClick?: EventListener;
}

/** Contrat commun à tous les produits créés par la Factory. */
export interface Tag {
  toHtml(): HTMLElement;
}

class HtmlTag implements Tag {
  public constructor(
    private readonly tagName: keyof HTMLElementTagNameMap,
    private readonly options: TagOptions,
  ) {}

  public toHtml(): HTMLElement {
    const element = document.createElement(this.tagName);

    if (this.options.text !== undefined) {
      element.textContent = this.options.text;
    }

    if (this.options.className !== undefined) {
      element.className = this.options.className;
    }

    if (element instanceof HTMLImageElement) {
      element.src = this.options.src ?? "";
      element.alt = this.options.alt ?? "";
    }

    if (this.options.onClick !== undefined) {
      element.addEventListener("click", this.options.onClick);
    }

    return element;
  }
}

type TagCreator = (options: TagOptions) => Tag;

// Le Record remplace un long if/switch, comme demandé dans le sujet.
const creators: Record<ElementType, TagCreator> = {
  button: (options) => new HtmlTag("button", options),
  div: (options) => new HtmlTag("div", options),
  image: (options) => new HtmlTag("img", options),
  horizontalRule: (options) => new HtmlTag("hr", options),
  input: (options) => new HtmlTag("input", options),
  heading: (options) =>
    new HtmlTag(`h${options.level ?? 2}` as "h1" | "h2" | "h3", options),
  span: (options) => new HtmlTag("span", options),
  paragraph: (options) => new HtmlTag("p", options),
};

/** Crée rapidement un élément HTML simple. */
export class TagFactory {
  public static create(type: ElementType, options: TagOptions = {}): Tag {
    return creators[type](options);
  }
}
