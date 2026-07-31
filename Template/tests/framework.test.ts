import { describe, expect, it, vi } from "vitest";
import { Card } from "../src/components/card";
import { Component } from "../src/components/component";
import { FieldValidator, MinLengthValidation, RequiredValidation } from "../src/forms/validation";

class TestComponent extends Component {
  public text = "premier";
  public readonly mounted = vi.fn();
  public readonly updated = vi.fn();
  public readonly destroyed = vi.fn();
  public render(): HTMLElement { const element = document.createElement("p"); element.textContent = this.text; return element; }
  public override onMount(): void { this.mounted(); }
  public override onUpdate(): void { this.updated(); }
  public override onDestroy(): void { this.destroyed(); }
}

describe("Validation Strategy", () => {
  it("valide un champ obligatoire et sa longueur", () => {
    const validator = new FieldValidator([new RequiredValidation(), new MinLengthValidation(3)]);
    expect(validator.validate("")).toBe("Ce champ est obligatoire.");
    expect(validator.validate("ab")).toBe("Minimum 3 caracteres.");
    expect(validator.validate("abc")).toBeUndefined();
  });
});

describe("Composants", () => {
  it("execute le cycle de vie complet", () => {
    const parent = document.createElement("div");
    const component = new TestComponent();
    component.mount(parent);
    expect(parent.textContent).toBe("premier");
    expect(component.mounted).toHaveBeenCalledOnce();
    component.text = "nouveau";
    component.update();
    expect(parent.textContent).toBe("nouveau");
    expect(component.updated).toHaveBeenCalledOnce();
    component.destroy();
    expect(parent.children).toHaveLength(0);
    expect(component.destroyed).toHaveBeenCalledOnce();
  });

  it("compose une Card avec un slot", () => {
    const child = document.createElement("strong");
    child.textContent = "Contenu enfant";
    const card = new Card([child]).render();
    expect(card.className).toBe("card");
    expect(card.firstChild).toBe(child);
  });
});
