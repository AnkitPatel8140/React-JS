## npx create-react-app appname
This is one way of creating the react app it is very slow.

## npm create vite@latest
This is how we create react app nowadays it is faster and lightweight.



# Hooks

React Hooks are special functions that let you use React features such as state, lifecycle methods, and context in functional components without writing class components.

Before Hooks (introduced in React 16.8), only class components could manage state and lifecycle. Hooks made functional components much more powerful and are now the standard approach.

Why use Hooks?

Hooks allow you to:

Store and update state
Perform side effects (API calls, timers, subscriptions)
Share logic between components
Access context
Improve code readability and reusability
Common React Hooks
1. useState

Used to add state to a functional component.

Syntax
const [state, setState] = useState(initialValue);
Example
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <h2>{count}</h2>

      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </div>
  );
}

How it works

count → current state value
setCount() → updates the state
Updating state causes the component to re-render
2. useEffect

Used to perform side effects like:

API calls
Timers
Event listeners
DOM updates
Example
import { useEffect } from "react";

function App() {
  useEffect(() => {
    console.log("Component mounted");
  }, []);

  return <h1>Hello</h1>;
}

The empty dependency array ([]) means the effect runs only once after the component mounts.

Run when a value changes
useEffect(() => {
  console.log("Count changed");
}, [count]);

This runs every time count changes.

Cleanup
useEffect(() => {
  const timer = setInterval(() => {
    console.log("Running...");
  }, 1000);

  return () => clearInterval(timer);
}, []);

The returned function runs before the component unmounts or before the effect runs again.

3. useContext

Used to access data from a Context without passing props through multiple levels.

Example
const ThemeContext = React.createContext("light");

function Button() {
  const theme = useContext(ThemeContext);

  return <button>{theme}</button>;
}
4. useRef

Stores a mutable value that doesn't trigger a re-render and can also reference DOM elements.

DOM Example
import { useRef } from "react";

function App() {
  const inputRef = useRef();

  const focusInput = () => {
    inputRef.current.focus();
  };

  return (
    <>
      <input ref={inputRef} />
      <button onClick={focusInput}>Focus</button>
    </>
  );
}
5. useMemo

Caches the result of an expensive calculation.

const squared = useMemo(() => {
  return number * number;
}, [number]);

It recalculates only when number changes.

6. useCallback

Caches a function so it isn't recreated on every render.

const handleClick = useCallback(() => {
  console.log("Clicked");
}, []);

Useful when passing callbacks to memoized child components.

7. useReducer

An alternative to useState for managing complex state.

const reducer = (state, action) => {
  switch (action.type) {
    case "increment":
      return { count: state.count + 1 };
    default:
      return state;
  }
};

const [state, dispatch] = useReducer(reducer, { count: 0 });

Update state with:

dispatch({ type: "increment" });
Rules of Hooks

Only call Hooks at the top level of a component.

// ✅ Correct
const [count, setCount] = useState(0);
// ❌ Incorrect
if (loggedIn) {
  useState(0);
}
Only call Hooks from:
React functional components
Custom Hooks
Custom Hooks

You can combine Hooks into your own reusable Hook.

import { useState } from "react";

function useCounter(initialValue = 0) {
  const [count, setCount] = useState(initialValue);

  const increment = () => setCount(count + 1);

  return { count, increment };
}

Usage:

function App() {
  const { count, increment } = useCounter();

  return (
    <>
      <h2>{count}</h2>
      <button onClick={increment}>+</button>
    </>
  );
}
Summary
Hook	Purpose
useState	Manage component state
useEffect	Handle side effects (API calls, timers, subscriptions)
useContext	Access context values without prop drilling
useRef	Reference DOM elements or store mutable values
useMemo	Memoize expensive calculations
useCallback	Memoize functions
useReducer	Manage complex state logic
Custom Hooks	Reuse stateful logic across components

Example flow:

User clicks a button → setCount() updates state (useState).
React re-renders the component.
If count is in a useEffect dependency array, that effect runs after the render.
Memoized values (useMemo) and functions (useCallback) are reused if their dependencies haven't changed.
Today 12:29 PM
explain about class components , state and lifecycle

To understand class components, you first need to know why they existed.

Originally, React had two types of components:

Functional Components – simple functions that only displayed UI.
Class Components – JavaScript classes that could manage state and lifecycle.

Before Hooks were introduced, only class components could have state and lifecycle methods. Today, Hooks have replaced most uses of class components, but you'll still see them in older React projects and interviews.

1. Class Components

A class component is a JavaScript class that extends React.Component.

import React from "react";

class App extends React.Component {
  render() {
    return <h1>Hello React</h1>;
  }
}

export default App;

Here:

class App extends React.Component

means:

Create a JavaScript class called App.
Inherit all functionality from React.Component.

Every class component must have a render() method.

render() {
    return (
        <h1>Hello</h1>
    );
}

React calls render() whenever it needs to display or update the UI.

2. What is State?

State is data owned by a component that can change over time.

Examples:

Counter value
User information
Theme
Input field value
Loading status

Whenever state changes, React re-renders the component.

State in Class Components

State is stored inside an object.

class Counter extends React.Component {

    state = {
        count: 0
    };

    render() {
        return (
            <h1>{this.state.count}</h1>
        );
    }
}

Current state:

state
|
+-- count = 0
Updating State

Never do this:

this.state.count = 10;

React will not know the state changed.

Instead use:

this.setState({
    count: 10
});

Example:

class Counter extends React.Component {

    state = {
        count: 0
    };

    increment = () => {
        this.setState({
            count: this.state.count + 1
        });
    };

    render() {
        return (
            <>
                <h1>{this.state.count}</h1>

                <button onClick={this.increment}>
                    Increment
                </button>
            </>
        );
    }
}

When the button is clicked:

count = 0

↓

setState()

↓

count = 1

↓

React re-renders

↓

Screen updates
Why this.state?

Because every object created from a class has its own state.

Imagine:

<Counter />
<Counter />

Each component has a different object.

Counter 1
state
count = 2

Counter 2
state
count = 10

this refers to the current component instance.

3. Props vs State
Props	State
Passed by parent	Owned by component
Read-only	Can change
Cannot modify directly	Updated with setState()
External data	Internal data

Example:

<Profile name="Ankit" />

Inside:

this.props.name

State:

this.state.age
4. Component Lifecycle

A component goes through several stages:

Created

↓

Mounted

↓

Updated

↓

Unmounted

React provides lifecycle methods that run automatically at these stages.

Phase 1: Mounting

This happens when the component is created and inserted into the DOM.

Sequence:

constructor()

↓

render()

↓

componentDidMount()
constructor()

Runs first.

constructor(props){
    super(props);

    this.state = {
        count: 0
    };
}

Used for:

Initializing state
Binding methods (less common with arrow functions)
render()

Returns JSX.

render(){
    return <h1>Hello</h1>;
}

It must be pure:

No API calls
No timers
No DOM manipulation
componentDidMount()

Runs once after the component appears on the screen.

componentDidMount(){
    console.log("Mounted");
}

Common uses:

Fetch API data
Start timers
Add event listeners
Subscribe to services

Example:

componentDidMount() {
    fetch("/users")
        .then(res => res.json())
        .then(data => {
            this.setState({
                users: data
            });
        });
}
Phase 2: Updating

Occurs whenever:

State changes
Props change

Sequence:

setState()

↓

render()

↓

componentDidUpdate()

Example:

componentDidUpdate(prevProps, prevState){
    console.log("Updated");
}

Suppose:

count = 5

↓

setState()

↓

count = 6

↓

render()

↓

componentDidUpdate()

prevState lets you compare old and new values:

componentDidUpdate(prevProps, prevState){
    if(prevState.count !== this.state.count){
        console.log("Count changed");
    }
}
Phase 3: Unmounting

When the component is removed from the DOM.

componentWillUnmount()

Example:

componentWillUnmount(){
    console.log("Removed");
}

Typical cleanup:

Stop timers
Remove event listeners
Cancel subscriptions

Example:

componentDidMount() {
    this.timer = setInterval(() => {
        console.log("Running");
    }, 1000);
}

componentWillUnmount() {
    clearInterval(this.timer);
}

Without cleanup, timers or listeners may continue running after the component is gone.

Complete Example
class Counter extends React.Component {

    state = {
        count: 0
    };

    componentDidMount() {
        console.log("Mounted");
    }

    componentDidUpdate() {
        console.log("Updated");
    }

    componentWillUnmount() {
        console.log("Unmounted");
    }

    increment = () => {
        this.setState({
            count: this.state.count + 1
        });
    };

    render() {
        return (
            <>
                <h2>{this.state.count}</h2>

                <button onClick={this.increment}>
                    Increment
                </button>
            </>
        );
    }
}

When it runs:

Component created
        ↓
constructor()
        ↓
render()
        ↓
componentDidMount()
        ↓
(User clicks button)
        ↓
setState()
        ↓
render()
        ↓
componentDidUpdate()
        ↓
(Component removed)
        ↓
componentWillUnmount()
How Hooks Replace Class Features
Class Component	Functional Component
this.state	useState()
this.setState()	State setter (e.g. setCount)
componentDidMount()	useEffect(() => {}, [])
componentDidUpdate()	useEffect(() => {}, [dependencies])
componentWillUnmount()	Cleanup function returned from useEffect
render()	Return JSX directly from the function

Today, functional components with Hooks are the recommended approach for new React applications because they are generally simpler, easier to reuse logic with (via custom Hooks), and require less boilerplate.

---

# Class Components, State and Lifecycle

To understand **class components**, you first need to know why they existed.

Originally, React had two types of components:

1. **Functional Components** – simple functions that only displayed UI.
2. **Class Components** – JavaScript classes that could manage state and lifecycle.

Before Hooks were introduced, only class components could have state and lifecycle methods. Today, Hooks have replaced most uses of class components, but you'll still see them in older React projects and interviews.

## 1. Class Components

A class component is a JavaScript class that extends `React.Component`.

```jsx
import React from "react";

class App extends React.Component {
  render() {
    return <h1>Hello React</h1>;
  }
}

export default App;
```

Every class component must implement a `render()` method that returns JSX.

---

## 2. State

State is data owned by a component that can change over time.

Examples:
- Counter value
- User information
- Theme
- Input value
- Loading status

Whenever state changes, React re-renders the component.

### State Example

```jsx
class Counter extends React.Component {
  state = {
    count: 0
  };

  increment = () => {
    this.setState({
      count: this.state.count + 1
    });
  };

  render() {
    return (
      <>
        <h1>{this.state.count}</h1>
        <button onClick={this.increment}>Increment</button>
      </>
    );
  }
}
```

> Never update state directly:

```js
this.state.count = 10; // ❌
```

Always use:

```js
this.setState({ count: 10 }); // ✅
```

### Props vs State

| Props | State |
|-------|-------|
| Passed by parent | Owned by component |
| Read-only | Can change |
| External data | Internal data |
| Cannot modify directly | Updated with `setState()` |

---

## 3. Component Lifecycle

A component goes through these phases:

```
Created
   ↓
Mounted
   ↓
Updated
   ↓
Unmounted
```

### Mounting

Sequence:

```
constructor()
    ↓
render()
    ↓
componentDidMount()
```

- **constructor()** – Initialize state and bind methods.
- **render()** – Returns JSX.
- **componentDidMount()** – Runs once after the component is added to the DOM. Used for API calls, timers, and event listeners.

### Updating

Occurs when props or state change.

```
setState()
    ↓
render()
    ↓
componentDidUpdate()
```

Use `componentDidUpdate(prevProps, prevState)` to compare previous and current values.

### Unmounting

```
componentWillUnmount()
```

Used for cleanup:
- Clear timers
- Remove event listeners
- Cancel subscriptions

---

## Lifecycle vs Hooks

| Class Component | Functional Component |
|-----------------|----------------------|
| `this.state` | `useState()` |
| `this.setState()` | State setter (`setCount`) |
| `componentDidMount()` | `useEffect(() => {}, [])` |
| `componentDidUpdate()` | `useEffect(() => {}, [dependencies])` |
| `componentWillUnmount()` | Cleanup function returned by `useEffect` |
| `render()` | Return JSX directly from the function |

---

Today, **functional components with Hooks are the recommended approach** for new React applications because they are simpler, require less boilerplate, and make code reuse easier through custom Hooks.
