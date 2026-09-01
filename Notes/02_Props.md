# React Props — Complete Guide (Beginner to Advanced)

## Table of Contents
1. [What Are Props?](#1-what-are-props)
2. [Basic Usage](#2-basic-usage)
3. [Passing Different Data Types](#3-passing-different-data-types)
4. [Props are Read-Only (Immutable)](#4-props-are-read-only-immutable)
5. [Default Props](#5-default-props)
6. [Destructuring Props](#6-destructuring-props)
7. [The `children` Prop](#7-the-children-prop)
8. [Spread Operator with Props](#8-spread-operator-with-props)
9. [PropTypes & Type Checking](#9-proptypes--type-checking)
10. [Props with TypeScript](#10-props-with-typescript)
11. [Conditional Rendering with Props](#11-conditional-rendering-with-props)
12. [Passing Functions as Props (Callback Props)](#12-passing-functions-as-props-callback-props)
13. [Props vs State](#13-props-vs-state)
14. [Prop Drilling & How to Avoid It](#14-prop-drilling--how-to-avoid-it)
15. [Render Props Pattern](#15-render-props-pattern)
16. [Component Composition with `props.children`](#16-component-composition-with-propschildren)
17. [Key Prop (Special Prop)](#17-key-prop-special-prop)
18. [Performance: Props and Re-renders](#18-performance-props-and-re-renders)
19. [Common Mistakes](#19-common-mistakes)
20. [Best Practices](#20-best-practices)
21. [Quick Reference Cheat Sheet](#21-quick-reference-cheat-sheet)

---

## 1. What Are Props?

**Props** (short for "properties") are a mechanism for passing data from a **parent component** to a **child component** in React. They work similarly to function arguments — a component receives props and uses them to render output.

- Props flow **one-way**: parent → child (this is called "unidirectional data flow").
- Props are **read-only** — a child component cannot modify the props it receives.
- Props can be **any JavaScript value**: strings, numbers, booleans, arrays, objects, functions, or even other React components (via `children`).

Think of a component like a function, and props like the arguments passed to it:

```jsx
function greet(name) {
  return `Hello, ${name}`;
}

// is conceptually similar to:
function Greet(props) {
  return <h1>Hello, {props.name}</h1>;
}
```

---

## 2. Basic Usage

**Passing a prop:**

```jsx
function App() {
  return <Welcome name="Aditi" />;
}
```

**Receiving a prop (function component):**

```jsx
function Welcome(props) {
  return <h1>Hello, {props.name}!</h1>;
}
```

Output: `Hello, Aditi!`

**Multiple props:**

```jsx
function App() {
  return <UserCard name="Ravi" age={28} isOnline={true} />;
}

function UserCard(props) {
  return (
    <div>
      <p>{props.name}</p>
      <p>{props.age} years old</p>
      <p>{props.isOnline ? "Online" : "Offline"}</p>
    </div>
  );
}
```

---

## 3. Passing Different Data Types

```jsx
<Component
  text="Hello"                    // string
  count={42}                      // number
  isActive={true}                 // boolean
  items={["a", "b", "c"]}         // array
  user={{ name: "Sam", age: 30 }} // object
  onClick={() => console.log("clicked")} // function
  icon={<Star />}                 // JSX/React element
/>
```

> **Note:** Use `{ }` (curly braces) to pass anything that isn't a plain string literal.

```jsx
<Greeting name="Sam" />      // string — quotes work directly
<Counter count={5} />        // number — needs curly braces
```

---

## 4. Props are Read-Only (Immutable)

React enforces a strict rule: **a component must never modify its own props.**

```jsx
function Bad(props) {
  props.name = "Changed"; // ❌ Never do this — throws errors / breaks React's model
  return <h1>{props.name}</h1>;
}
```

If you need to change a value over time, that value should live in **state**, not props. The parent owns the data; the child only reads it.

```jsx
// ✅ Correct approach: lift the changeable value into state in the parent
function Parent() {
  const [name, setName] = useState("Sam");
  return <Child name={name} onRename={() => setName("Alex")} />;
}
```

---

## 5. Default Props

You can provide fallback values in case a prop isn't passed.

**Modern approach (default parameters in destructuring) — recommended:**

```jsx
function Button({ label = "Click Me", color = "blue" }) {
  return <button style={{ color }}>{label}</button>;
}
```

**Older approach (`defaultProps` static property):**

```jsx
function Button(props) {
  return <button style={{ color: props.color }}>{props.label}</button>;
}

Button.defaultProps = {
  label: "Click Me",
  color: "blue",
};
```

> `defaultProps` on function components is **deprecated** in newer React versions (18+) in favor of default parameter values. Prefer the destructuring approach for new code.

---

## 6. Destructuring Props

Instead of writing `props.name`, `props.age`, etc., destructure directly in the function signature — this is the standard, idiomatic style in modern React.

```jsx
// Without destructuring
function Profile(props) {
  return <h2>{props.name} - {props.role}</h2>;
}

// With destructuring (preferred)
function Profile({ name, role }) {
  return <h2>{name} - {role}</h2>;
}
```

**Destructuring with defaults and rest:**

```jsx
function Profile({ name, role = "Member", ...rest }) {
  console.log(rest); // any other props passed in
  return <h2>{name} - {role}</h2>;
}
```

---

## 7. The `children` Prop

`children` is a special, built-in prop that contains whatever is nested **between** a component's opening and closing tags.

```jsx
function Card(props) {
  return <div className="card">{props.children}</div>;
}

function App() {
  return (
    <Card>
      <h2>Title</h2>
      <p>Some content inside the card.</p>
    </Card>
  );
}
```

Here, `props.children` equals the `<h2>` and `<p>` elements. This pattern is the foundation of **component composition** — building flexible, reusable "wrapper" components like modals, layouts, and cards.

```jsx
function Modal({ children, title }) {
  return (
    <div className="modal">
      <h3>{title}</h3>
      <div className="modal-body">{children}</div>
    </div>
  );
}
```

---

## 8. Spread Operator with Props

The spread operator (`...`) lets you pass an entire object as individual props, or forward received props to another component.

```jsx
const userInfo = { name: "Meera", age: 25, city: "Ahmedabad" };

// Instead of writing name={userInfo.name} age={userInfo.age} city={userInfo.city}
<UserCard {...userInfo} />
```

**Forwarding props (common in wrapper/HOC components):**

```jsx
function FancyButton(props) {
  return <button className="fancy" {...props} />;
}

// All props (onClick, disabled, etc.) are automatically forwarded
<FancyButton onClick={() => alert("Hi")} disabled={false}>
  Click Me
</FancyButton>;
```

> Be cautious with spreading — it can pass unintended props (like unwanted DOM attributes) and makes it harder to trace where a prop came from. Use deliberately.

---

## 9. PropTypes & Type Checking

`prop-types` is a library for runtime type checking of props in plain JavaScript (non-TypeScript) projects.

```bash
npm install prop-types
```

```jsx
import PropTypes from "prop-types";

function UserCard({ name, age, isOnline }) {
  return (
    <div>
      <p>{name} ({age})</p>
      <p>{isOnline ? "Online" : "Offline"}</p>
    </div>
  );
}

UserCard.propTypes = {
  name: PropTypes.string.isRequired,
  age: PropTypes.number,
  isOnline: PropTypes.bool,
  onClick: PropTypes.func,
  items: PropTypes.arrayOf(PropTypes.string),
  user: PropTypes.shape({
    id: PropTypes.number,
    email: PropTypes.string,
  }),
};
```

If a required prop is missing or the wrong type is passed, React logs a **console warning** in development (not a hard error).

---

## 10. Props with TypeScript

In TypeScript projects, props are typed using an `interface` or `type` — this is the modern standard for type-safe React apps and largely replaces `prop-types`.

```tsx
interface UserCardProps {
  name: string;
  age: number;
  isOnline?: boolean;        // optional prop
  onClick?: () => void;      // optional function prop
  children?: React.ReactNode; // for components that accept children
}

function UserCard({ name, age, isOnline = false, onClick, children }: UserCardProps) {
  return (
    <div onClick={onClick}>
      <p>{name} ({age})</p>
      <p>{isOnline ? "Online" : "Offline"}</p>
      {children}
    </div>
  );
}
```

Typing generic/reusable components:

```tsx
interface ListProps<T> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
}

function List<T>({ items, renderItem }: ListProps<T>) {
  return <ul>{items.map((item, i) => <li key={i}>{renderItem(item)}</li>)}</ul>;
}
```

---

## 11. Conditional Rendering with Props

Props are commonly used to control what gets rendered.

```jsx
function Status({ isLoggedIn }) {
  return isLoggedIn ? <Dashboard /> : <LoginForm />;
}

function Badge({ count }) {
  return count > 0 && <span className="badge">{count}</span>;
}

function Message({ type, text }) {
  return (
    <p className={type === "error" ? "text-red" : "text-green"}>
      {text}
    </p>
  );
}
```

---

## 12. Passing Functions as Props (Callback Props)

A very common pattern: the parent passes a function down as a prop so the child can "call back" to the parent (e.g., on button click, form submit, etc.). This is how data flows **upward** conceptually, even though props themselves only flow downward.

```jsx
function Parent() {
  const [count, setCount] = useState(0);

  function handleIncrement() {
    setCount((prev) => prev + 1);
  }

  return <Child onIncrement={handleIncrement} count={count} />;
}

function Child({ onIncrement, count }) {
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={onIncrement}>+1</button>
    </div>
  );
}
```

**Passing arguments through a callback:**

```jsx
function Child({ onDelete, id }) {
  return <button onClick={() => onDelete(id)}>Delete</button>;
}
```

---

## 13. Props vs State

| Aspect | Props | State |
|---|---|---|
| Owned by | Parent component | The component itself |
| Mutability | Read-only (immutable) | Mutable (via `setState`/`useState`) |
| Purpose | Configure/customize a component | Track data that changes over time |
| Who can change it | Only the parent (by re-rendering with new props) | The component itself |
| Direction of flow | Passed down (parent → child) | Local to the component |

```jsx
function Parent() {
  const [theme, setTheme] = useState("light"); // state — owned & changeable here
  return <Child theme={theme} />;               // passed as a prop — read-only in Child
}

function Child({ theme }) {
  return <div className={theme}>Themed content</div>;
}
```

---

## 14. Prop Drilling & How to Avoid It

**Prop drilling** happens when you pass a prop through several layers of components that don't need it themselves, just to get it to a deeply nested child.

```jsx
function App() {
  const user = { name: "Zara" };
  return <Layout user={user} />;
}
function Layout({ user }) {
  return <Sidebar user={user} />; // Layout doesn't use `user`, just forwards it
}
function Sidebar({ user }) {
  return <Profile user={user} />; // Sidebar doesn't use it either
}
function Profile({ user }) {
  return <p>{user.name}</p>; // Finally used here
}
```

**Solutions:**

1. **React Context API** — share data across the tree without manual prop passing.

```jsx
const UserContext = React.createContext();

function App() {
  const user = { name: "Zara" };
  return (
    <UserContext.Provider value={user}>
      <Layout />
    </UserContext.Provider>
  );
}

function Profile() {
  const user = React.useContext(UserContext);
  return <p>{user.name}</p>;
}
```

2. **Component composition** — pass JSX as `children` instead of drilling data through props.
3. **State management libraries** — Redux, Zustand, Jotai, Recoil for larger apps.

---

## 15. Render Props Pattern

An older but still-relevant pattern where a component's prop is a **function that returns JSX**, giving the child control over what/how to render.

```jsx
function MouseTracker({ render }) {
  const [pos, setPos] = useState({ x: 0, y: 0 });

  function handleMove(e) {
    setPos({ x: e.clientX, y: e.clientY });
  }

  return <div onMouseMove={handleMove}>{render(pos)}</div>;
}

// Usage
<MouseTracker render={(pos) => <p>Mouse at {pos.x}, {pos.y}</p>} />;
```

> In modern React, **custom hooks** often replace this pattern, but you'll still encounter render props in some libraries.

---

## 16. Component Composition with `props.children`

Beyond simple wrapping, `children` enables powerful, flexible layouts:

```jsx
function Layout({ sidebar, content }) {
  return (
    <div className="layout">
      <aside>{sidebar}</aside>
      <main>{content}</main>
    </div>
  );
}

// Usage — passing JSX as named props
<Layout
  sidebar={<Navigation />}
  content={<Dashboard />}
/>;
```

This "slot"-like pattern (multiple JSX props, not just `children`) is common in advanced component libraries (e.g., design systems).

---

## 17. Key Prop (Special Prop)

`key` is a special prop React uses internally to identify list items efficiently. It is **not accessible** via `props.key` inside the component — React reserves it for its own reconciliation algorithm.

```jsx
function List({ items }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>{item.name}</li> // key helps React track list changes
      ))}
    </ul>
  );
}
```

> Always use a stable, unique identifier for `key` (like a database `id`), **not** the array index, when the list can be reordered, filtered, or have items inserted/removed.

---

## 18. Performance: Props and Re-renders

- When a parent re-renders, its children re-render too **by default** — even if their props didn't change.
- `React.memo()` can prevent unnecessary re-renders by shallow-comparing props.

```jsx
const Child = React.memo(function Child({ name }) {
  console.log("Child rendered");
  return <p>{name}</p>;
});
```

- **Watch out:** passing a new function or object literal as a prop on every render (e.g., `onClick={() => doSomething()}`) creates a new reference each time, defeating `React.memo`. Use `useCallback`/`useMemo` in the parent to stabilize references when needed.

```jsx
function Parent() {
  const handleClick = useCallback(() => {
    console.log("clicked");
  }, []);

  return <Child onClick={handleClick} />;
}
```

---

## 19. Common Mistakes

1. **Mutating props directly** — always treat props as immutable.
2. **Forgetting to pass `key` in lists** — causes React warnings and potential bugs.
3. **Using array index as `key`** in dynamic lists — can cause rendering bugs.
4. **Overusing prop drilling** instead of Context/composition for deeply nested data.
5. **Passing entire objects when only one field is needed** — makes components less reusable and harder to type/test.
6. **Not providing default values**, leading to `undefined` errors when a prop is optional.
7. **Confusing props and state** — trying to "set" a prop directly instead of lifting state up.

---

## 20. Best Practices

- Destructure props in the function signature for readability.
- Keep components **small and focused**; if a component takes too many props, consider splitting it or grouping related props into an object.
- Use **TypeScript or PropTypes** for larger projects to catch bugs early.
- Name boolean props clearly: `isVisible`, `hasError`, `disabled` (reads naturally in JSX).
- Name callback props with an `on` prefix: `onClick`, `onSubmit`, `onDelete`.
- Avoid deeply nested prop drilling — reach for Context or composition instead.
- Document expected props (via TypeScript types, PropTypes, or comments) so components are self-explanatory.
- Prefer `children` for layout/wrapper components rather than a giant list of custom props.

---

## 21. Quick Reference Cheat Sheet

```jsx
// Basic prop
<Comp name="value" />

// Number/boolean/expression prop
<Comp count={5} active={true} sum={2 + 2} />

// Destructuring with defaults
function Comp({ name, age = 18 }) { ... }

// Children
function Wrapper({ children }) { return <div>{children}</div>; }

// Spread
<Comp {...objectOfProps} />

// Callback prop
<Comp onClick={() => handleClick()} />

// PropTypes
Comp.propTypes = { name: PropTypes.string.isRequired };

// TypeScript
interface Props { name: string; age?: number; }
function Comp({ name, age }: Props) { ... }

// Memoization to avoid unnecessary re-renders
const Comp = React.memo(function Comp(props) { ... });
```

---

### Summary

Props are the primary way React components communicate — always flowing **from parent to child**, always **read-only** in the receiving component. Mastering props (destructuring, defaults, `children`, callbacks, typing, and avoiding prop drilling) is foundational to writing clean, reusable, and performant React applications.
