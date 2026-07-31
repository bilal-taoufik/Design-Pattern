/** Contrat commun a toutes les regles de validation. */
export interface ValidationStrategy { validate(value: string): string | undefined; }

/** Verifie qu'un champ n'est pas vide. */
export class RequiredValidation implements ValidationStrategy {
  public validate(value: string): string | undefined { return value.trim() === "" ? "Ce champ est obligatoire." : undefined; }
}

/** Verifie la longueur minimale d'un champ. */
export class MinLengthValidation implements ValidationStrategy {
  public constructor(private readonly length: number) {}
  public validate(value: string): string | undefined { return value.length < this.length ? `Minimum ${this.length} caracteres.` : undefined; }
}

/** Applique plusieurs Strategy a une valeur. */
export class FieldValidator {
  public constructor(private readonly strategies: ValidationStrategy[]) {}
  public validate(value: string): string | undefined {
    for (const strategy of this.strategies) {
      const error = strategy.validate(value);
      if (error !== undefined) return error;
    }
    return undefined;
  }
}
