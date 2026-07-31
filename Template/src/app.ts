import { Card } from "./components/card";
import { Component } from "./components/component";
import { TagBuilder } from "./core/builder";
import { TagFactory } from "./core/factory";
import { AppConfig } from "./core/singleton";
import { FieldValidator, MinLengthValidation, RequiredValidation } from "./forms/validation";
import { HttpClient } from "./http/http-client";
import { Router } from "./router/router";
import type { Todo } from "./store/todo-store";
import { TodoStore } from "./store/todo-store";

/** Page d'accueil de l'application. */
class HomePage extends Component {
  public render(): HTMLElement {
    return new TagBuilder("main").withClass("page")
      .withChild(TagFactory.create("heading", { text: "Mon gestionnaire de taches", level: 1 }).toHtml())
      .withChild(TagFactory.create("paragraph", { text: "Une application simple realisee avec les Design Patterns du cours.", className: "intro" }).toHtml())
      .withChild(new Card([
        TagFactory.create("heading", { text: "Fonctionnalites", level: 2 }).toHtml(),
        TagFactory.create("paragraph", { text: "Ajoutez, terminez et supprimez vos taches. Elles restent enregistrees dans le navigateur." }).toHtml(),
        new TagBuilder("a").withAttribute("href", "/taches").withAttribute("data-link", "").withClass("primary link-button").withText("Voir mes taches").build(),
      ]).render()).build();
  }
}

/** Page CRUD : creation, lecture, modification et suppression. */
class TodosPage extends Component {
  private readonly store = new TodoStore();
  private readonly http = new HttpClient();
  private readonly titleValidator = new FieldValidator([new RequiredValidation(), new MinLengthValidation(3)]);
  private list: HTMLElement | undefined;
  private titleInput: HTMLInputElement | undefined;
  private descriptionInput: HTMLInputElement | undefined;
  private error: HTMLElement | undefined;
  private unsubscribe: (() => void) | undefined;

  public render(): HTMLElement {
    this.titleInput = new TagBuilder("input").withAttribute("name", "title").withAttribute("placeholder", "Titre de la tache").build() as HTMLInputElement;
    this.descriptionInput = new TagBuilder("input").withAttribute("name", "description").withAttribute("placeholder", "Description (facultative)").build() as HTMLInputElement;
    this.error = new TagBuilder("p").withClass("form-error").build();
    this.list = new TagBuilder("div").withClass("todo-list").build();

    const form = new TagBuilder("form").withClass("todo-form")
      .withChild(this.titleInput).withChild(this.descriptionInput).withChild(this.error)
      .withChild(new TagBuilder("button").withAttribute("type", "submit").withClass("primary").withText("Ajouter").build())
      .withEvent("submit", (event) => { void this.addTodo(event); }).build();

    const sampleButton = new TagBuilder("button").withClass("secondary").withText("Ajouter un exemple via HTTP")
      .withEvent("click", () => { void this.addSampleFromHttp(); }).build();

    return new TagBuilder("main").withClass("page")
      .withChild(TagFactory.create("heading", { text: "Mes taches", level: 1 }).toHtml())
      .withChild(new Card([form, sampleButton]).render()).withChild(this.list).build();
  }

  public override onMount(): void {
    this.unsubscribe = this.store.subscribe((todos) => this.showTodos(todos));
    void this.store.load();
  }

  public override onDestroy(): void { this.unsubscribe?.(); }

  private async addTodo(event: Event): Promise<void> {
    event.preventDefault();
    const title = this.titleInput?.value ?? "";
    const validationError = this.titleValidator.validate(title);
    if (this.error !== undefined) this.error.textContent = validationError ?? "";
    if (validationError !== undefined) return;

    await this.store.dispatch({ type: "ADD", todo: { id: Date.now(), title: title.trim(), description: this.descriptionInput?.value.trim() ?? "", done: false } });
    if (this.titleInput !== undefined) this.titleInput.value = "";
    if (this.descriptionInput !== undefined) this.descriptionInput.value = "";
  }

  private async addSampleFromHttp(): Promise<void> {
    const json = encodeURIComponent(JSON.stringify({ id: Date.now(), title: "Decouvrir le client HTTP", description: "Donnees chargees avec fetch.", done: false }));
    const todo = await this.http.get<Todo>(`data:application/json,${json}`);
    await this.store.dispatch({ type: "ADD", todo });
  }

  private showTodos(todos: Todo[]): void {
    if (this.list === undefined) return;
    if (todos.length === 0) {
      this.list.replaceChildren(TagFactory.create("paragraph", { text: "Aucune tache pour le moment.", className: "empty" }).toHtml());
      return;
    }

    const elements = todos.map((todo) => {
      const checkbox = new TagBuilder("input").withAttribute("type", "checkbox").build() as HTMLInputElement;
      checkbox.checked = todo.done;
      checkbox.addEventListener("change", () => { void this.store.dispatch({ type: "UPDATE", todo: { ...todo, done: checkbox.checked } }); });
      const text = new TagBuilder("div").withClass(todo.done ? "todo-text done" : "todo-text")
        .withChild(TagFactory.create("heading", { text: todo.title, level: 2 }).toHtml())
        .withChild(TagFactory.create("paragraph", { text: todo.description || "Sans description" }).toHtml()).build();
      const remove = new TagBuilder("button").withClass("danger").withText("Supprimer")
        .withEvent("click", () => { void this.store.dispatch({ type: "DELETE", id: todo.id }); }).build();
      return new Card([checkbox, text, remove]).render();
    });
    this.list.replaceChildren(...elements);
  }
}

/** Troisieme vue : rappelle les patterns mis en pratique. */
class AboutPage extends Component {
  public render(): HTMLElement {
    const names = ["Builder et Factory pour le DOM", "Singleton et Observer pour le Store", "Strategy pour le stockage et la validation", "History API pour le Router", "fetch pour le client HTTP", "Slots pour les cartes reutilisables"];
    const list = new TagBuilder("ul");
    names.forEach((name) => list.withChild(new TagBuilder("li").withText(name).build()));
    return new TagBuilder("main").withClass("page").withChild(TagFactory.create("heading", { text: "A propos", level: 1 }).toHtml()).withChild(new Card([list.build()]).render()).build();
  }
}

/** Page affichee lorsqu'aucune route ne correspond. */
class NotFoundPage extends Component {
  public render(): HTMLElement { return new TagBuilder("main").withClass("page").withChild(TagFactory.create("heading", { text: "Page introuvable", level: 1 }).toHtml()).build(); }
}

/** Assemble les pages et gere leur cycle de vie. */
export class App {
  private currentPage: Component | undefined;
  private unsubscribe: (() => void) | undefined;
  private readonly router = new Router([
    { path: "/", createComponent: () => new HomePage() },
    { path: "/taches", createComponent: () => new TodosPage() },
    { path: "/a-propos", createComponent: () => new AboutPage() },
  ]);

  public constructor(private readonly root: HTMLElement) {}
  public start(): void {
    AppConfig.getInstance().set("appName", "Todo Patterns");
    const outlet = new TagBuilder("div").withAttribute("id", "outlet").build();
    const navigation = new TagBuilder("nav")
      .withChild(this.createLink("/", "Accueil")).withChild(this.createLink("/taches", "Taches")).withChild(this.createLink("/a-propos", "A propos")).build();
    this.root.replaceChildren(navigation, outlet);
    this.unsubscribe = this.router.currentRoute.subscribe((route) => {
      this.currentPage?.destroy();
      this.currentPage = route.component ?? new NotFoundPage();
      this.currentPage.mount(outlet);
    });
    this.router.start();
  }
  public stop(): void { this.unsubscribe?.(); this.currentPage?.destroy(); this.router.stop(); }
  private createLink(path: string, label: string): HTMLElement {
    return new TagBuilder("a").withAttribute("href", path).withAttribute("data-link", "").withText(label).build();
  }
}
