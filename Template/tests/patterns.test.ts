import { describe, expect, it, vi } from "vitest";
import { TagBuilder } from "../src/core/builder";
import { TagFactory } from "../src/core/factory";
import { Observable } from "../src/core/observer";
import { AppConfig, AppStore } from "../src/core/singleton";
import { VolatileStorage } from "../src/core/strategy";

describe("Builder", () => {
  it("construit puis modifie un element DOM", () => {
    const click = vi.fn();
    const child = document.createElement("span");
    const builder = new TagBuilder("button").withText("Valider").withClass("primary active")
      .withStyle("color", "red").withAttribute("type", "button").withChild(child).withEvent("click", click);
    const button = builder.build();

    button.click();
    expect(button.textContent).toContain("Valider");
    expect(button.classList.contains("primary")).toBe(true);
    expect(button.style.color).toBe("red");
    expect(button.getAttribute("type")).toBe("button");
    expect(button.contains(child)).toBe(true);
    expect(click).toHaveBeenCalledOnce();

    builder.withoutClass("active").withoutEvent("click");
    button.click();
    expect(button.classList.contains("active")).toBe(false);
    expect(click).toHaveBeenCalledOnce();
  });
});

describe("Factory", () => {
  it("cree un element simple avec ses options", () => {
    const heading = TagFactory.create("heading", { text: "Titre", level: 1, className: "title" }).toHtml();
    expect(heading.tagName).toBe("H1");
    expect(heading.textContent).toBe("Titre");
    expect(heading.className).toBe("title");
  });
});

describe("Observer", () => {
  it("notifie puis desabonne un subscriber", () => {
    const observable = new Observable(0);
    const subscriber = vi.fn();
    const unsubscribe = observable.subscribe(subscriber);
    observable.next(1);
    unsubscribe();
    observable.next(2);
    expect(observable.getValue()).toBe(2);
    expect(subscriber).toHaveBeenCalledTimes(2);
    expect(subscriber).toHaveBeenLastCalledWith(1);
  });
});

describe("Singleton", () => {
  it("retourne toujours la meme configuration", () => {
    const first = AppConfig.getInstance();
    const second = AppConfig.getInstance();
    first.set("apiUrl", "/api");
    expect(second).toBe(first);
    expect(second.get("apiUrl")).toBe("/api");
  });

  it("partage egalement une seule instance du store", () => {
    expect(AppStore.getInstance()).toBe(AppStore.getInstance());
  });
});

describe("Strategy", () => {
  it("stocke, retire et vide les valeurs en memoire", async () => {
    const storage = new VolatileStorage();
    await storage.set("theme", "dark");
    expect(await storage.get("theme")).toBe("dark");
    await storage.remove("theme");
    expect(await storage.get("theme")).toBeUndefined();
    await storage.set("one", 1);
    await storage.clear();
    expect(await storage.get("one")).toBeUndefined();
  });
});
