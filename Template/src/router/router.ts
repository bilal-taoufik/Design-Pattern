import type { Component } from "../components/component";
import { Observable } from "../core/observer";

export interface Route {
  path: string;
  createComponent: () => Component;
}

export interface RouteState {
  path: string;
  component: Component | undefined;
}

/** Routeur client basé sur History API et Observer. */
export class Router {
  public readonly currentRoute: Observable<RouteState>;

  public constructor(private readonly routes: Route[]) {
    this.currentRoute = new Observable(this.resolve(window.location.pathname));
  }

  public start(): void {
    window.addEventListener("popstate", this.handlePopState);
    document.addEventListener("click", this.handleClick);

    // replaceState initialise proprement la première entrée de l'historique.
    window.history.replaceState({}, "", window.location.href);
    this.emitCurrentRoute();
  }

  public stop(): void {
    window.removeEventListener("popstate", this.handlePopState);
    document.removeEventListener("click", this.handleClick);
  }

  public navigate(path: string): void {
    window.history.pushState({}, "", path);
    this.emitCurrentRoute();
  }

  private readonly handlePopState = (): void => {
    this.emitCurrentRoute();
  };

  private readonly handleClick = (event: MouseEvent): void => {
    const target = event.target;

    if (!(target instanceof Element)) {
      return;
    }

    const link = target.closest<HTMLAnchorElement>("a[data-link]");

    if (link === null) {
      return;
    }

    event.preventDefault();
    this.navigate(link.pathname);
  };

  private emitCurrentRoute(): void {
    this.currentRoute.next(this.resolve(window.location.pathname));
  }

  private resolve(path: string): RouteState {
    const route = this.routes.find((item) => item.path === path);

    return {
      path,
      component: route?.createComponent(),
    };
  }
}
