import { AppStore } from "../core/singleton";
import { LocalStorageAdapter } from "../core/strategy";

/** Une tache de l'application. */
export interface Todo { id: number; title: string; description: string; done: boolean; }
/** Forme fortement typee de l'etat global. */
export interface TodoState extends Record<string, unknown> { todos: Todo[]; }
/** Actions autorisees pour modifier l'etat. */
export type TodoAction = { type: "ADD"; todo: Todo } | { type: "UPDATE"; todo: Todo } | { type: "DELETE"; id: number };

/** Store specialise utilisant le Singleton AppStore et Observer. */
export class TodoStore {
  private readonly store = AppStore.getInstance<TodoState>();
  public constructor() { this.store.setStrategy(new LocalStorageAdapter()); }
  /** Charge les taches persistees. */
  public async load(): Promise<void> {
    const todos = await this.store.getState<Todo[]>("todos");
    await this.store.setState("todos", todos ?? []);
  }
  /** Lit les taches actuelles. */
  public async getTodos(): Promise<Todo[]> { return (await this.store.getState<Todo[]>("todos")) ?? []; }
  /** Centralise les modifications de l'etat. */
  public async dispatch(action: TodoAction): Promise<void> {
    const todos = await this.getTodos();
    if (action.type === "ADD") await this.store.setState("todos", [...todos, action.todo]);
    else if (action.type === "UPDATE") await this.store.setState("todos", todos.map((todo) => todo.id === action.todo.id ? action.todo : todo));
    else await this.store.setState("todos", todos.filter((todo) => todo.id !== action.id));
  }
  /** Abonne un composant aux changements. */
  public subscribe(callback: (todos: Todo[]) => void): () => void {
    return this.store.changes.subscribe((state) => callback(state.todos ?? []));
  }
}
