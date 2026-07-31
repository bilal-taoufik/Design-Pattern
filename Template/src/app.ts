import { Component } from "./components/component";
import { CounterComponent } from "./components/counter";
import { StoreDemoComponent } from "./components/store-demo";
import { TagBuilder } from "./core/builder";
import { TagFactory } from "./core/factory";
import { AppConfig } from "./core/singleton";
import { Router } from "./router/router";
 
class HomePage extends Component {
  private readonly counter = new CounterComponent();
  private readonly storeDemo = new StoreDemoComponent();
  private counterContainer: HTMLElement | undefined;
  private storeDemoContainer: HTMLElement | undefined;
 
  public render(): HTMLElement {
    this.counterContainer = new TagBuilder("div").build();
    this.storeDemoContainer = new TagBuilder("div").build();
 
    return new TagBuilder("main")
      .withClass("page")
      .withChild(
        TagFactory.create("heading", {
          text: "Mini-framework TypeScript",
          level: 1,
        }).toHtml(),
      )
      .withChild(
        TagFactory.create("paragraph", {
          text: "Une démonstration simple des patterns demandés dans le sujet.",
          className: "intro",
        }).toHtml(),
      )
      .withChild(this.counterContainer)
      .withChild(
        TagFactory.create("heading", {
          text: "Store global",
          level: 2,
        }).toHtml(),
      )
      .withChild(this.storeDemoContainer)
      .build();
  }
 
  public override onMount(): void {
    if (this.counterContainer !== undefined) {
      this.counter.mount(this.counterContainer);
    }
    if (this.storeDemoContainer !== undefined) {
      this.storeDemo.mount(this.storeDemoContainer);
    }
  }
 
  public override onDestroy(): void {
    this.counter.destroy();
    this.storeDemo.destroy();
  }
}
 
class PatternsPage extends Component {
  public render(): HTMLElement {
    const list = new TagBuilder("div").withClass("grid");
    const patterns = [
      ["Builder", "Construit des éléments DOM complexes étape par étape."],
      ["Factory", "Crée rapidement des éléments DOM simples."],
      ["Singleton", "Partage une configuration et un store uniques."],
      ["Strategy", "Permet de changer de moyen de stockage."],
      ["Observer", "Notifie le DOM lorsqu'une valeur change."],
    ];
 
    patterns.forEach(([name, description]) => {
      const card = new TagBuilder("article")
        .withClass("card")
        .withChild(
          TagFactory.create("heading", {
            text: name,
            level: 2,
          }).toHtml(),
        )
        .withChild(
          TagFactory.create("paragraph", {
            text: description,
          }).toHtml(),
        )
        .build();
 
      list.withChild(card);
    });
 
    return new TagBuilder("main")
      .withClass("page")
      .withChild(
        TagFactory.create("heading", {
          text: "Les patterns",
          level: 1,
        }).toHtml(),
      )
      .withChild(list.build())
      .build();
  }
}
 
class RouterPage extends Component {
  public render(): HTMLElement {
    return new TagBuilder("main")
      .withClass("page")
      .withChild(
        TagFactory.create("heading", {
          text: "Routage client",
          level: 1,
        }).toHtml(),
      )
      .withChild(
        TagFactory.create("paragraph", {
          text: "Cette page est affichée sans rechargement grâce à History API et Observer.",
          className: "intro",
        }).toHtml(),
      )
      .build();
  }
}
 
class NotFoundPage extends Component {
  public render(): HTMLElement {
    return new TagBuilder("main")
      .withClass("page")
      .withChild(
        TagFactory.create("heading", {
          text: "Page introuvable",
          level: 1,
        }).toHtml(),
      )
      .build();
  }
}
 
/** Assemble les pages et gère leur cycle de vie lors de la navigation. */
export class App {
  private currentPage: Component | undefined;
  private unsubscribe: (() => void) | undefined;
 
  private readonly router = new Router([
    { path: "/", createComponent: () => new HomePage() },
    { path: "/patterns", createComponent: () => new PatternsPage() },
    { path: "/routeur", createComponent: () => new RouterPage() },
  ]);
 
  public constructor(private readonly root: HTMLElement) {}
 
  public start(): void {
    AppConfig.getInstance().set("appName", "Pattern Lab");
 
    const outlet = new TagBuilder("div")
      .withAttribute("id", "outlet")
      .build();
 
    const navigation = new TagBuilder("nav")
      .withChild(this.createLink("/", "Accueil"))
      .withChild(this.createLink("/patterns", "Patterns"))
      .withChild(this.createLink("/routeur", "Routeur"))
      .build();
 
    this.root.replaceChildren(navigation, outlet);
 
    this.unsubscribe = this.router.currentRoute.subscribe((route) => {
      this.currentPage?.destroy();
      this.currentPage = route.component ?? new NotFoundPage();
      this.currentPage.mount(outlet);
    });
 
    this.router.start();
  }
 
  public stop(): void {
    this.unsubscribe?.();
    this.currentPage?.destroy();
    this.router.stop();
  }
 
  private createLink(path: string, label: string): HTMLElement {
    return new TagBuilder("a")
      .withAttribute("href", path)
      .withAttribute("data-link", "")
      .withText(label)
      .build();
  }
}