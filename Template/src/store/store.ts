import { Observable } from "../core/observer";
 
export interface AppState {
  theme: "light" | "dark";
  counter: number;
}
 
export const initialState: AppState = {
  theme: "light",
  counter: 0,
};
 
export type AppAction =
  | { type: "TOGGLE_THEME" }
  | { type: "INCREMENT" }
  | { type: "RESET_COUNTER" };
 
function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "TOGGLE_THEME":
      return { ...state, theme: state.theme === "light" ? "dark" : "light" };
 
    case "INCREMENT":
      return { ...state, counter: state.counter + 1 };
 
    case "RESET_COUNTER":
      return { ...state, counter: 0 };
 
    default:
      return state;
  }
}
 
export class Store {
  private static instance: Store | undefined;
 
  // l'etat est stocker dans un observable
  private readonly state$: Observable<AppState>;
 
  private constructor() {
    this.state$ = new Observable(initialState);
  }
 
  public static getInstance(): Store {
    if (Store.instance === undefined) {
      Store.instance = new Store();
    }
 
    return Store.instance;
  }
 
  /** lis l'etat actuel a un instant donner */
  public getState(): AppState {
    return this.state$.getValue();
  }
 
  public subscribe(callback: (state: AppState) => void): () => void {
    return this.state$.subscribe(callback);
  }
 
  /** modifier l'état : on envoie une action */
  public dispatch(action: AppAction): void {
    const newState = reducer(this.getState(), action);
    this.state$.next(newState);
  }
}
