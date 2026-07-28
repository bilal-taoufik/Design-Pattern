export interface Option<Value> {
  map<NewValue>(update: (value: Value) => NewValue): Option<NewValue>
  withDefault(value: Value): Value
}

class Some<Value> implements Option<Value> {
  // TODO: implémenter la classe
}

class None implements Option<never> {
  // TODO: implémenter la classe
}

export interface Result<Value, Reason> {
  map<NewValue>(update: (value: Value) => NewValue): Result<NewValue, Reason>
  next<NewValue, NewReason>(update: (value: Value) => Result<NewValue, NewReason>): Result<NewValue, NewReason>
  withDefault(value: Value): Value
}

class Success<Value> implements Result<Value, never> {

}

class Failure<Reason> implements Result<never, Reason> {

}

// Utilisation

class DivisionByZeroError extends Error {
  public override readonly name = "DivisionByZeroError";
}

function divide(numerator: number, denominator: number): Result<number, DivisionByZeroError> {
  return new Success<number>(0);
}

function multiply(first: number, second: number): Option<number> {
  return new Some(0);
}

const multiplication =
  multiply(5, 0)
    .map(value => value * 2)
    .withDefault(-1);

const division =
  divide(15, 0)
    .map(value => value * 3)
    .next(value => divide(value, 2))
    .withDefault(0);

console.log(`Multiplication result is ${multiplication}.`);
console.log(`Division result is ${division}.`);