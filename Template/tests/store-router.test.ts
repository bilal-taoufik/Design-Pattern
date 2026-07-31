import { beforeEach, describe, expect, it, vi } from "vitest";
import { Component } from "../src/components/component";
import { AppStore } from "../src/core/singleton";
import { Router } from "../src/router/router";
import type { TodoState } from "../src/store/todo-store";
import { TodoStore } from "../src/store/todo-store";

class EmptyPage extends Component {
  public render(): HTMLElement { return document.createElement("main"); }
}

describe("Store global", () => {
  beforeEach(async () => {
    localStorage.clear();
    await AppStore.getInstance<TodoState>().clear();
  });

  it("execute les actions CRUD et notifie les composants", async () => {
    const store = new TodoStore();
    const subscriber = vi.fn();
    const unsubscribe = store.subscribe(subscriber);
    await store.load();
    const todo = { id: 1, title: "Tester", description: "Le store", done: false };
    await store.dispatch({ type: "ADD", todo });
    expect(await store.getTodos()).toEqual([todo]);
    await store.dispatch({ type: "UPDATE", todo: { ...todo, done: true } });
    expect((await store.getTodos())[0]?.done).toBe(true);
    await store.dispatch({ type: "DELETE", id: 1 });
    expect(await store.getTodos()).toEqual([]);
    expect(subscriber).toHaveBeenCalled();
    unsubscribe();
  });
});

describe("Router", () => {
  it("navigue et emet la nouvelle route", () => {
    window.history.replaceState({}, "", "/");
    const router = new Router([{ path: "/", createComponent: () => new EmptyPage() }, { path: "/taches", createComponent: () => new EmptyPage() }]);
    const paths: string[] = [];
    const unsubscribe = router.currentRoute.subscribe((route) => paths.push(route.path));
    router.start();
    router.navigate("/taches");
    expect(paths.at(-1)).toBe("/taches");
    expect(router.currentRoute.getValue().component).toBeInstanceOf(EmptyPage);
    unsubscribe();
    router.stop();
  });
});
