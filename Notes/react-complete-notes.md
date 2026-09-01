# React — Complete Notes (Beginner to Intermediate)

> Written for someone who already knows JavaScript and is new to React.
> Goal: cover everything a typical beginner→intermediate React course covers, in one file.

---

# PART 1: Fundamentals

## 1. What is React?

React is a JavaScript **library** (not a framework) for building user interfaces out of reusable, composable **components**. Instead of manipulating the DOM directly like vanilla JS (`document.querySelector`, `.innerHTML`, etc.), you describe *what* the UI should look like for a given state, and React figures out *how* to update the DOM efficiently.

Core idea: **UI = f(state)**. When state changes, React re-renders the component and efficiently patches only what actually changed in the real DOM (this diffing process uses a "virtual DOM" — an in-memory representation of the UI).

**Why React over vanilla JS?**
- Declarative (describe the end result) instead of imperative (describe every step).
- Reusable components instead of copy-pasted HTML/JS.
- A huge ecosystem (routing, state management, UI libraries).

---

## 2. Setting Up a Project

Modern React projects use **Vite** (fast, simple) rather than the older Create React App (CRA is now deprecated/unmaintained).

```bash
npm create vite@latest my-app -- --template react
cd my-app
npm install
npm run dev
```

This gives you a dev server with **hot module reloading** (your changes appear instantly without a full page refresh).

### Typical folder structure

```
my-app/
├── index.html          # the single HTML page ("SPA" shell)
├── package.json
├── src/
│   ├── main.jsx         # entry point — mounts <App /> into the DOM
│   ├── App.jsx           # root component
│   ├── components/       # reusable components
│   ├── pages/             # page-level components (if using routing)
│   ├── hooks/             # custom hooks
│   ├── assets/            # images, fonts
│   └── index.css
```

### The entry point

```jsx
// main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

React "mounts" your whole component tree into a single `<div id="root">` in `index.html` — this is why React apps are called **SPAs (Single Page Applications)**: there's only one real HTML page; everything else is rendered by JS.

---

## 3. JSX

JSX is a syntax extension that lets you write HTML-like markup inside JavaScript.

```jsx
const element = <h1>Hello, world!</h1>;
```

Under the hood, this compiles to:

```js
const element = React.createElement('h1', null, 'Hello, world!');
```

### JSX rules to remember
- Must return a **single root element** (or use a Fragment).
- Use `className` instead of `class`.
- Use `htmlFor` instead of `for` (on `<label>`).
- Embed JS expressions with `{ }` — only **expressions**, not statements (no `if`, no `for` directly inside `{}`).
- Self-close empty tags: `<img />`, `<br />`.
- Every attribute is camelCase: `onClick`, `tabIndex`, `strokeWidth`.
- Comments inside JSX: `{/* like this */}`.

```jsx
function Greeting({ name }) {
  return (
    <>
      <h1>Hello, {name}!</h1>
      <p>{name.length > 5 ? 'Long name' : 'Short name'}</p>
    </>
  );
}
```

### Fragments

A Fragment lets you group elements without adding an extra DOM node.

```jsx
// shorthand
<>
  <td>Row 1</td>
  <td>Row 2</td>
</>

// full syntax — needed when you must pass a `key` (e.g. inside a .map())
<React.Fragment key={item.id}>
  <td>{item.a}</td>
  <td>{item.b}</td>
</React.Fragment>
```

Use it whenever a component needs to return multiple sibling elements without wrapping them in an unnecessary `<div>`.

---

## 4. Components

Function components are the modern standard — use these.

```jsx
function Welcome() {
  return <h1>Welcome!</h1>;
}

// or as an arrow function
const Welcome = () => <h1>Welcome!</h1>;
```

Class components still exist in old/legacy codebases (they use `this.state`, lifecycle methods like `componentDidMount`), but new code should always use function components + hooks. Most React jobs/courses today only teach function components.

### Composing components

```jsx
function App() {
  return (
    <div>
      <Header />
      <Welcome />
      <Footer />
    </div>
  );
}
```

Keep components small and focused on **one responsibility** — split large components into smaller ones. A good rule of thumb: if a component's JSX exceeds ~100 lines or does multiple unrelated things, consider splitting it.

---

## 5. Props

Props (properties) let you pass data **from parent to child**. They are **read-only** — a component must never modify its own props.

```jsx
function UserCard({ name, age }) {
  return <p>{name} is {age} years old</p>;
}

// usage
<UserCard name="Asha" age={28} />
```

### Destructuring & defaults

```jsx
function Button({ label = 'Click me', onClick }) {
  return <button onClick={onClick}>{label}</button>;
}
```

### Passing functions as props (child → parent communication)

Data flows down via props; to send information back up, the parent passes a **callback function** as a prop.

```jsx
function Parent() {
  const handleClick = () => console.log('clicked!');
  return <Child onAction={handleClick} />;
}

function Child({ onAction }) {
  return <button onClick={onAction}>Go</button>;
}
```

### `children` prop

Anything nested between a component's opening/closing tags is available as `props.children`.

```jsx
function Card({ children }) {
  return <div className="card">{children}</div>;
}

// usage
<Card><p>Anything goes here</p></Card>
```

### Spreading props

```jsx
const props = { name: 'Asha', age: 28 };
<UserCard {...props} />
```

---

## 6. State — `useState`

State is data that belongs to a component and **can change over time**, triggering re-renders when updated. This is the fundamental difference from props: props come from outside; state is internal and mutable (via its setter).

```jsx
import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}
```

### Key rules
- `useState(initialValue)` returns `[currentValue, setterFunction]`.
- Never mutate state directly (`count++` ❌) — always use the setter.
- State updates are **asynchronous** and may be batched (React groups multiple `setState` calls into one re-render for performance).
- Use the **functional updater form** when the new state depends on the old state:

```jsx
setCount(prev => prev + 1); // ✅ safe even with batching
```

### State with objects/arrays — always create a new copy

React compares state by reference — mutating the same object won't trigger a re-render. Always create a new object/array.

```jsx
const [user, setUser] = useState({ name: '', age: 0 });
setUser(prev => ({ ...prev, name: 'New Name' })); // spread + override

const [items, setItems] = useState([]);
setItems(prev => [...prev, newItem]);              // add
setItems(prev => prev.filter(i => i.id !== id));   // remove
setItems(prev => prev.map(i => i.id === id ? {...i, done: true} : i)); // update one
```

### Lazy initial state

If computing the initial value is expensive, pass a function instead of a value — it only runs once, on mount.

```jsx
const [data, setData] = useState(() => computeExpensiveInitialValue());
```

---

## 7. Lifting State Up

When two sibling components need to share/sync state, the state should live in their **closest common parent**, which then passes the value and an updater function down as props.

```jsx
function TemperatureConverter() {
  const [celsius, setCelsius] = useState(0);

  return (
    <>
      <CelsiusInput value={celsius} onChange={setCelsius} />
      <FahrenheitDisplay celsius={celsius} />
    </>
  );
}

function CelsiusInput({ value, onChange }) {
  return <input value={value} onChange={e => onChange(Number(e.target.value))} />;
}

function FahrenheitDisplay({ celsius }) {
  return <p>{(celsius * 9/5) + 32}°F</p>;
}
```

This is one of the most important patterns in React — **"single source of truth"**: don't duplicate the same piece of state in multiple components.

---

## 8. Event Handling

```jsx
function Form() {
  const handleSubmit = (e) => {
    e.preventDefault(); // stop default form submission/reload
    console.log('submitted');
  };

  return (
    <form onSubmit={handleSubmit}>
      <button type="submit">Submit</button>
    </form>
  );
}
```

- Pass a **function reference**, not a call: `onClick={handleClick}` ✅ vs `onClick={handleClick()}` ❌ (the second calls it immediately during render, not on click).
- To pass arguments, wrap in an arrow function: `onClick={() => handleClick(id)}`.
- Common events: `onClick`, `onChange`, `onSubmit`, `onMouseEnter`, `onKeyDown`, `onFocus`, `onBlur`.

---

## 9. Conditional Rendering

```jsx
function Status({ isLoggedIn }) {
  if (isLoggedIn) return <p>Welcome back!</p>;
  return <p>Please log in.</p>;
}

// Inline with ternary
{isLoggedIn ? <Dashboard /> : <Login />}

// Inline with && (renders nothing if false)
{errorMessage && <p className="error">{errorMessage}</p>}
```

⚠️ Watch out: `{count && <p>...</p>}` renders the literal `0` if `count` is `0`, since `0` is falsy but React still prints it as text. Prefer `{count > 0 && ...}`.

---

## 10. Lists & Keys

```jsx
function TodoList({ todos }) {
  return (
    <ul>
      {todos.map(todo => (
        <li key={todo.id}>{todo.text}</li>
      ))}
    </ul>
  );
}
```

- `key` must be **unique and stable** among siblings — it helps React identify which items changed, were added, or removed between renders.
- Never use array `index` as key if the list can be reordered, filtered, or have items inserted/removed — it causes bugs where component state/inputs get mixed up between items. Index-as-key is only safe for static lists that never change order.

---

## 11. Forms & Controlled Components

A "controlled" input's value is driven entirely by React state — React is the "single source of truth" for the input's value, not the DOM.

```jsx
function NameForm() {
  const [name, setName] = useState('');

  return (
    <input
      value={name}
      onChange={(e) => setName(e.target.value)}
    />
  );
}
```

### Multiple fields with one handler

```jsx
function SignupForm() {
  const [form, setForm] = useState({ email: '', password: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  return (
    <>
      <input name="email" value={form.email} onChange={handleChange} />
      <input name="password" type="password" value={form.password} onChange={handleChange} />
    </>
  );
}
```

### Checkboxes and selects

```jsx
<input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} />

<select value={country} onChange={e => setCountry(e.target.value)}>
  <option value="in">India</option>
  <option value="us">USA</option>
</select>
```

---

# PART 2: Styling

React doesn't prescribe one styling approach — several are common:

### 1. Plain CSS file (global)

```jsx
import './App.css';
<div className="card">...</div>
```

### 2. Inline styles (object syntax, camelCase properties)

```jsx
<div style={{ backgroundColor: 'lightblue', padding: '10px' }}>Hi</div>
```
Use sparingly — mostly for dynamic values computed at runtime, not general styling.

### 3. CSS Modules — scoped, no class name collisions

```jsx
// Button.module.css
.btn { background: blue; color: white; }

// Button.jsx
import styles from './Button.module.css';
<button className={styles.btn}>Click</button>
```

### 4. Utility-first CSS — Tailwind (very popular in modern React projects)

```jsx
<button className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
  Click
</button>
```

### 5. CSS-in-JS — styled-components

```jsx
import styled from 'styled-components';

const Button = styled.button`
  background: blue;
  color: white;
  padding: 10px 20px;
`;

<Button>Click</Button>
```

**Which to learn first:** plain CSS/CSS Modules to understand the fundamentals, then Tailwind — it's the most commonly used in modern React job listings and courses.

---

# PART 3: Hooks in Depth

## 12. `useEffect` — Side Effects

`useEffect` runs code **after render**, for things React doesn't handle declaratively: API calls, subscriptions, timers, manually touching the DOM, logging, syncing with external systems.

```jsx
import { useEffect, useState } from 'react';

function UserProfile({ userId }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    let cancelled = false;

    fetch(`/api/users/${userId}`)
      .then(res => res.json())
      .then(data => { if (!cancelled) setUser(data); });

    return () => { cancelled = true; }; // cleanup
  }, [userId]); // dependency array

  if (!user) return <p>Loading...</p>;
  return <p>{user.name}</p>;
}
```

### The dependency array controls *when* it runs

| Dependency array | Runs |
|---|---|
| *(omitted)* | after **every** render |
| `[]` | **once**, after first render (like "on mount") |
| `[a, b]` | after first render, and whenever `a` or `b` change |

### Cleanup function

The function you `return` from the effect runs before the effect re-runs, and when the component unmounts — use it to cancel subscriptions, clear intervals, remove event listeners.

```jsx
useEffect(() => {
  const id = setInterval(() => console.log('tick'), 1000);
  return () => clearInterval(id);
}, []);
```

⚠️ Common pitfall: forgetting a dependency causes **stale closures** (the effect keeps using an old value from when it was created). Let the linter (`eslint-plugin-react-hooks`) guide you — don't silence its warnings without understanding why.

⚠️ Don't overuse `useEffect`. If a value can be computed directly during render from props/state, just compute it — don't put it in state + an effect to sync it.

```jsx
// ❌ unnecessary effect
const [fullName, setFullName] = useState('');
useEffect(() => { setFullName(`${first} ${last}`); }, [first, last]);

// ✅ just compute it during render
const fullName = `${first} ${last}`;
```

---

## 13. `useRef`

Two main uses: (1) accessing a DOM node directly, (2) storing a mutable value that **doesn't trigger re-renders** when changed (unlike state).

```jsx
function TextInput() {
  const inputRef = useRef(null);
  const focusInput = () => inputRef.current.focus();

  return (
    <>
      <input ref={inputRef} />
      <button onClick={focusInput}>Focus</button>
    </>
  );
}
```

```jsx
// storing a value across renders without causing a re-render
const renderCount = useRef(0);
useEffect(() => { renderCount.current += 1; });
```

`ref.current` changes are **not** reflected in the UI automatically — use it for things you don't need to display.

---

## 14. `useContext` — Avoiding Prop Drilling

**Prop drilling** = passing a prop through many layers of components that don't need it themselves, just to get it to a deeply nested child. Context solves this.

```jsx
import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext('light');

function App() {
  const [theme, setTheme] = useState('dark');
  return (
    <ThemeContext.Provider value={theme}>
      <Toolbar />
    </ThemeContext.Provider>
  );
}

function Toolbar() {
  return <ThemedButton />; // no need to pass theme down manually
}

function ThemedButton() {
  const theme = useContext(ThemeContext);
  return <button className={theme}>Click</button>;
}
```

Use Context for genuinely global/shared data (theme, auth/current user, language/locale, shopping cart). Don't reach for it for everything — it can make data flow harder to trace, and every consumer re-renders when the context value changes.

---

## 15. `useMemo` & `useCallback` (Performance)

Both **memoize** (cache) a value between renders, only recomputing when dependencies change. Use only when you have an actual performance problem — don't over-optimize prematurely; both add complexity.

```jsx
// useMemo -> caches a computed VALUE
const expensiveResult = useMemo(() => computeHeavyThing(data), [data]);

// useCallback -> caches a FUNCTION reference
const handleClick = useCallback(() => {
  doSomething(id);
}, [id]);
```

`useCallback` is especially useful when passing a function down to a memoized child (`React.memo`) to prevent unnecessary re-renders of that child.

```jsx
const MemoChild = React.memo(function Child({ onClick }) {
  console.log('child rendered');
  return <button onClick={onClick}>Click</button>;
});
```
`React.memo` skips re-rendering a component if its props haven't changed (shallow comparison).

---

## 16. Custom Hooks

A custom hook is just a function starting with `use` that calls other hooks — lets you extract and reuse stateful logic across components.

```jsx
function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : initialValue;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

// usage
function App() {
  const [name, setName] = useLocalStorage('name', '');
  return <input value={name} onChange={e => setName(e.target.value)} />;
}
```

### A more useful example: `useFetch`

```jsx
function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetch(url)
      .then(res => res.json())
      .then(data => { if (!cancelled) { setData(data); setLoading(false); } })
      .catch(err => { if (!cancelled) { setError(err); setLoading(false); } });

    return () => { cancelled = true; };
  }, [url]);

  return { data, loading, error };
}

// usage — clean, reusable
function Profile({ userId }) {
  const { data, loading, error } = useFetch(`/api/users/${userId}`);
  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error!</p>;
  return <p>{data.name}</p>;
}
```

### Rules of Hooks
1. Only call hooks at the **top level** — never inside loops, conditions, or nested functions.
2. Only call hooks from **React function components** or **custom hooks** (never from regular JS functions).

---

## 17. Strict Mode

`<React.StrictMode>` (wrapped around your app by default in Vite) is a development-only tool that helps catch bugs — it intentionally **double-invokes** component render functions and effects in development (not in production) to help surface side effects that aren't properly cleaned up.

If you notice `console.log`s or effects running twice in dev only, this is why — it's not a bug, it's Strict Mode checking that your effect cleanup works correctly. It has no effect on the production build.

---

## 18. Error Boundaries

A React error boundary is a component that catches JavaScript errors in its child component tree during rendering, and shows a fallback UI instead of crashing the whole app. Error boundaries must currently be written as class components (no hook equivalent exists yet), but you typically install a small library or write one once and reuse it.

```jsx
class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Caught error:', error, info);
  }

  render() {
    if (this.state.hasError) return <h2>Something went wrong.</h2>;
    return this.props.children;
  }
}

// usage — wrap around parts of the app that might fail
<ErrorBoundary>
  <RiskyComponent />
</ErrorBoundary>
```

This is the one common case where you'll still write a class component even in modern React.

---

## 19. Component Composition Patterns

### Passing components as props (instead of just data)

```jsx
function Layout({ header, children }) {
  return (
    <div>
      <header>{header}</header>
      <main>{children}</main>
    </div>
  );
}

<Layout header={<h1>My Site</h1>}>
  <p>Page content</p>
</Layout>
```

### Compound components (parent manages shared state, children consume via context)

```jsx
// simplified example — Tabs.Tab is aware of the active tab via context
<Tabs defaultTab="profile">
  <Tabs.Tab id="profile">Profile</Tabs.Tab>
  <Tabs.Tab id="settings">Settings</Tabs.Tab>
</Tabs>
```
You'll encounter this pattern heavily in UI libraries (Radix, Headless UI) — good to recognize even before writing your own.

---

# PART 4: Routing

## 20. React Router (v6+)

React Router handles client-side routing — rendering different components based on the URL, without a full page reload (this is what makes an SPA feel like a multi-page site).

```bash
npm install react-router-dom
```

### Basic setup

```jsx
import { BrowserRouter, Routes, Route, Link, NavLink } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/users/:userId" element={<UserProfile />} />
        <Route path="*" element={<NotFound />} /> {/* 404 catch-all */}
      </Routes>
    </BrowserRouter>
  );
}
```

Use `<Link>` (or `<NavLink>`, which adds an `active` class automatically) instead of `<a href>` — a normal anchor tag causes a full page reload, defeating the purpose of an SPA.

### Reading URL params

```jsx
import { useParams } from 'react-router-dom';

function UserProfile() {
  const { userId } = useParams();
  return <p>Viewing user {userId}</p>;
}
```

### Navigating programmatically

```jsx
import { useNavigate } from 'react-router-dom';

function LoginButton() {
  const navigate = useNavigate();
  const handleLogin = () => {
    // ...login logic
    navigate('/dashboard');
  };
  return <button onClick={handleLogin}>Log in</button>;
}
```

### Nested routes & layouts

```jsx
<Routes>
  <Route path="/dashboard" element={<DashboardLayout />}>
    <Route index element={<DashboardHome />} />
    <Route path="settings" element={<Settings />} />
  </Route>
</Routes>

// DashboardLayout.jsx
import { Outlet } from 'react-router-dom';
function DashboardLayout() {
  return (
    <div>
      <Sidebar />
      <Outlet /> {/* renders the matched child route here */}
    </div>
  );
}
```

### Query params

```jsx
import { useSearchParams } from 'react-router-dom';

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q');
  // update: setSearchParams({ q: 'react' })
}
```

### Protected routes (basic pattern)

```jsx
function ProtectedRoute({ isAuthenticated, children }) {
  return isAuthenticated ? children : <Navigate to="/login" />;
}

<Route path="/dashboard" element={
  <ProtectedRoute isAuthenticated={user !== null}>
    <Dashboard />
  </ProtectedRoute>
} />
```

---

# PART 5: Type Safety, Testing, Debugging, Deployment

## 21. PropTypes vs TypeScript

Plain React doesn't check prop types at compile time. Two common solutions:

### PropTypes (runtime checking, lighter-weight)

```bash
npm install prop-types
```
```jsx
import PropTypes from 'prop-types';

function UserCard({ name, age }) { /* ... */ }

UserCard.propTypes = {
  name: PropTypes.string.isRequired,
  age: PropTypes.number,
};
```
Warns in the console during development if a wrong type is passed. Doesn't catch errors at build time.

### TypeScript (compile-time checking, industry standard for larger projects)

```tsx
type UserCardProps = {
  name: string;
  age?: number; // optional
};

function UserCard({ name, age }: UserCardProps) {
  return <p>{name}</p>;
}
```
Most React jobs and mid-to-large codebases use TypeScript today. Once comfortable with plain React, learning TS is a natural next step — but it's fine to start with plain JS/JSX first.

---

## 22. React DevTools

A browser extension (Chrome/Firefox) that adds two panels to devtools:
- **Components tab** — inspect the component tree, view/edit props and state live, see which component owns which piece of state.
- **Profiler tab** — record renders and see what caused a re-render and how long it took (useful for performance debugging).

This is the primary tool for debugging "why did this re-render" or "why is this prop wrong" issues — install it early.

---

## 23. Basic Testing (React Testing Library)

Testing Library encourages testing components the way a user interacts with them (by text/role), rather than internal implementation details.

```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom
```

```jsx
// Counter.test.jsx
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Counter from './Counter';

describe('Counter', () => {
  it('increments when button is clicked', () => {
    render(<Counter />);
    const button = screen.getByRole('button');
    fireEvent.click(button);
    expect(screen.getByText('Count: 1')).toBeInTheDocument();
  });
});
```

You don't need to master testing to build React apps, but knowing the basic pattern (`render`, `screen.getBy...`, `fireEvent`/`userEvent`, `expect`) is commonly covered in intermediate courses and is a strong practical skill.

---

## 24. Deployment

Once built, a React app compiles down to static HTML/CSS/JS files that can be hosted anywhere.

```bash
npm run build     # outputs to /dist
```

Common free hosts for static/SPA deployment:
- **Vercel** — `vercel deploy`, connects directly to a GitHub repo, auto-deploys on push.
- **Netlify** — similar drag-and-drop or GitHub-connected deploys.
- **GitHub Pages** — free static hosting straight from a repo.

For an SPA with React Router, make sure the host is configured to redirect all unknown routes back to `index.html` (otherwise refreshing on `/about` gives a 404) — Vercel/Netlify handle this automatically for Vite/CRA projects.

---

# PART 6: Reference & Practice

## 25. Hooks Cheat Sheet

| Hook | Purpose |
|---|---|
| `useState` | Local component state |
| `useEffect` | Side effects (fetch, subscriptions, timers) after render |
| `useRef` | DOM access / mutable value without re-render |
| `useContext` | Read shared/global data from a Context |
| `useMemo` | Cache a computed value |
| `useCallback` | Cache a function reference |
| `useNavigate` | Programmatic navigation (router) |
| `useParams` | Read dynamic URL segments (router) |
| `useSearchParams` | Read/write query string (router) |

## 26. Common Beginner Mistakes to Avoid

- Mutating state directly instead of using the setter (`state.push(x)` ❌).
- Using array index as `key` in dynamic/reorderable lists.
- Calling hooks conditionally or inside loops.
- Forgetting the dependency array in `useEffect` (causes infinite loops or stale data).
- Calling event handlers instead of passing references (`onClick={fn()}` instead of `onClick={fn}`).
- Overusing `useEffect` for things that can be computed directly during render.
- Prop drilling deeply instead of using Context (only when it's genuinely shared/global state).
- Using `<a href>` instead of `<Link>` for internal navigation (causes full page reloads).
- Not giving forms controlled inputs, leading to unpredictable behavior.

## 27. What's Deliberately Left Out (Next Steps After This)

To be transparent — a few things go beyond "beginner to intermediate" and are worth knowing exist, even though they're not in this document:

- **Global state libraries** (Redux, Zustand, Jotai) — needed once Context alone isn't enough for complex apps.
- **Server state / data-fetching libraries** (React Query / TanStack Query) — the modern standard for caching, refetching, and syncing API data (more robust than a hand-rolled `useFetch`).
- **Server-Side Rendering / meta-frameworks** (Next.js, Remix) — needed for SEO-heavy or server-rendered apps.
- **Suspense & concurrent features** — newer React APIs for handling async loading states declaratively.
- **Animation libraries** (Framer Motion).

These are natural "next steps" once you're comfortable with everything above — not required to start building real projects.

## 28. Suggested Practice Path

1. **Set up a project** with Vite → get comfortable with the dev server and file structure.
2. Build a **counter app** → practice `useState`.
3. Build a **todo list** (add, remove, toggle, filter) → practice lists, keys, controlled forms, array state updates, lifting state up.
4. Style it with **CSS Modules or Tailwind**.
5. Build a **weather/app fetching data from an API** → practice `useEffect`, loading/error states, and extract the fetch logic into a `useFetch` custom hook.
6. Add **multiple pages** (Home, About, Detail page with `:id`) → practice React Router, including nested routes and a 404 page.
7. Add a **theme toggle using Context** → practice `useContext`.
8. Wrap the app in an **Error Boundary**.
9. Write **1–2 basic tests** with React Testing Library for your Counter or Todo component.
10. **Deploy it** to Vercel or Netlify.
11. Once all of this feels comfortable, pick up **TypeScript** and **React Query** as your next step.

Completing steps 1–10 hands-on is genuinely equivalent to what most beginner React courses walk through — the concepts in this document plus building each of these will get you to a solid intermediate level.
