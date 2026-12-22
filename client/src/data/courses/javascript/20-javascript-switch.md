---
title: JavaScript Switch
---

# JavaScript Switch

`switch` chooses among many discrete values. It is most useful when you'd otherwise write a long `if / else if` chain comparing the same expression against several constants.

## Basic form

```javascript
const day = new Date().getDay();

switch (day) {
  case 0:
    console.log("Sunday");
    break;
  case 1:
    console.log("Monday");
    break;
  case 6:
    console.log("Saturday");
    break;
  default:
    console.log("a weekday");
}
```

The expression after `switch` is compared with each `case` using **`===`** (strict equality, no coercion). The first matching `case` runs; execution then "falls through" to the next case **unless you `break`**.

## Why `break` matters

Forgetting `break` is the #1 `switch` bug:

```javascript
switch (level) {
  case "warn":
    console.warn("warning!");
  // no break — falls through!
  case "error":
    console.error("error!");
    break;
}

// level === "warn"  → prints BOTH warning and error
// level === "error" → prints just error
```

ESLint's `no-fallthrough` rule catches this.

## Intentional fall-through

When you genuinely want multiple cases to share a body, omit `break` and add a comment:

```javascript
switch (status) {
  case "pending":
  case "processing":
    showSpinner();
    break;
  case "done":
  case "shipped":
    showCheckmark();
    break;
  default:
    showQuestionMark();
}
```

A modern equivalent uses an array:

```javascript
if (["pending", "processing"].includes(status)) showSpinner();
```

## Block scope inside `case`

`case` clauses share the `switch` block. Declaring a `let` or `const` in one case can collide with another:

```javascript
switch (x) {
  case 1:
    let result = compute();
    break;
  case 2:
    let result = other(); // ❌ SyntaxError — duplicate declaration
    break;
}
```

Wrap each `case` body in `{ }` to give it its own scope:

```javascript
switch (x) {
  case 1: {
    const result = compute();
    break;
  }
  case 2: {
    const result = other();
    break;
  }
}
```

## `return` instead of `break`

Inside a function, `return` ends the switch and the function in one shot — no `break` needed:

```javascript
function colorFor(level) {
  switch (level) {
    case "info":
      return "blue";
    case "warn":
      return "yellow";
    case "error":
      return "red";
    default:
      return "gray";
  }
}
```

## `default` placement

`default` doesn't have to be last, but it's almost always written there for readability. If `default` appears in the middle, fall-through still applies — another reason to keep it at the bottom.

## Strict comparison gotcha

Because `switch` uses `===`, type matters:

```javascript
const code = "1";
switch (code) {
  case 1: // never matches "1"
    console.log("one");
    break;
  default:
    console.log("not one"); // ← runs
}
```

Coerce up front:

```javascript
switch (Number(code)) {
  case 1:
    console.log("one");
    break;
}
```

## When `switch` is the wrong tool

For many lookups, an object map is shorter and faster:

```javascript
const COLORS = {
  info: "blue",
  warn: "yellow",
  error: "red",
};

function colorFor(level) {
  return COLORS[level] ?? "gray";
}
```

Use a `switch` when each case has logic, not just a value to return.

## A "true" switch trick

You can dispatch on conditions by switching on `true`:

```javascript
switch (true) {
  case score >= 90:
    grade = "A";
    break;
  case score >= 80:
    grade = "B";
    break;
  case score >= 70:
    grade = "C";
    break;
  default:
    grade = "F";
}
```

Some teams find this elegant; others find it confusing. A regular `if/else if` chain is usually clearer for ranges.

## Modern alternative: pattern-style dispatch

JavaScript doesn't yet have pattern matching like Rust or Python. There's a proposal for it, but it's still at stage 1 of 4. The idiomatic alternatives are:

```javascript
// Lookup table
const handlers = {
  click: handleClick,
  hover: handleHover,
  focus: handleFocus,
};
(handlers[event.type] ?? handleUnknown)(event);

// If/else for complex predicates
// Switch for ~3+ discrete value cases with logic
```

## A complete example: a tiny calculator

```javascript
function calc(op, a, b) {
  switch (op) {
    case "+":
      return a + b;
    case "-":
      return a - b;
    case "*":
      return a * b;
    case "/":
      if (b === 0) throw new Error("Divide by zero");
      return a / b;
    default:
      throw new Error(`Unknown operator: ${op}`);
  }
}

calc("+", 2, 3); // 5
calc("/", 10, 0); // throws
```

## Next step

`if` and `switch` decide _whether_ to run code. Loops decide _how many times_.
