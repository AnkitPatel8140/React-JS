# React Hooks — `useEffect()`, `useRef()`, `useCallback()`

A practical guide from beginner to advanced level, with mental models, real-project patterns, pitfalls, and interview questions.

---

# 1. Quick Overview

React Hooks are functions that let function components use React features.

The three hooks covered here solve different problems:

| Hook | Main purpose | Changing it causes re-render? |
|---|---|---|
| `useEffect` | Synchronize with external systems / perform side effects | No, not directly |
| `useRef` | Store a mutable value across renders or reference a DOM node | No |
| `useCallback` | Cache a function reference between renders | No |

A useful mental model:

```text
useEffect
→ "Synchronize something outside React with my component."

useRef
→ "Remember a value without causing a render."

useCallback
→ "Keep this function's identity stable when its dependencies haven't changed."
```

---

# 2. `useEffect()`

## 2.1 What is `useEffect`?

`useEffect` lets a component synchronize with an external system after React commits a render.

Typical external systems include:

- Browser APIs
- Timers
- Event listeners
- Network requests
- WebSockets
- Subscriptions
- Third-party libraries
- Analytics
- Document title

Basic syntax:

```jsx
useEffect(() => {
    // setup / side effect

    return () => {
        // cleanup
    };
}, [dependencies]);
```

The cleanup function is optional.

---

# 3. Render vs Effect

A React component should ideally be a calculation:

```text
props + state
     ↓
React component
     ↓
UI
```

Effects are for synchronization with things outside that calculation.

Conceptually:

```text
Component function runs
        ↓
React calculates the result
        ↓
React commits DOM changes
        ↓
Effect setup runs
```

Therefore, an effect should not normally be used for ordinary calculations.

### Avoid

```jsx
const [fullName, setFullName] = useState("");

useEffect(() => {
    setFullName(firstName + " " + lastName);
}, [firstName, lastName]);
```

Prefer:

```jsx
const fullName = firstName + " " + lastName;
```

If a value can be derived directly from props/state during rendering, an effect is usually unnecessary.

---

# 4. Dependency Array

The dependency array tells React which reactive values the effect depends on.

## 4.1 No dependency array

```jsx
useEffect(() => {
    console.log("Effect");
});
```

The effect runs after every completed render.

---

## 4.2 Empty dependency array

```jsx
useEffect(() => {
    console.log("Effect");
}, []);
```

There are no reactive dependencies.

Normally this means the effect setup runs after the initial mount, with cleanup when the component unmounts.

However, in development Strict Mode, React may intentionally perform:

```text
setup
cleanup
setup
```

to expose effects that are not correctly resilient to remounting.

---

## 4.3 Dependencies

```jsx
useEffect(() => {
    console.log("count changed");
}, [count]);
```

The effect runs after the initial mount and when `count` changes.

Example:

```jsx
function Counter() {
    const [count, setCount] = useState(0);

    useEffect(() => {
        document.title = `Count: ${count}`;
    }, [count]);

    return (
        <button onClick={() => setCount(count + 1)}>
            {count}
        </button>
    );
}
```

---

# 5. How React Compares Dependencies

React compares each dependency from the previous render with the corresponding dependency from the current render using `Object.is` semantics.

Primitive values are generally straightforward:

```jsx
[count]
[name]
[isLoggedIn]
```

Objects and functions are reference values.

For example:

```jsx
const user = {
    id: 1
};

useEffect(() => {
    // ...
}, [user]);
```

If `user` is recreated during every render:

```text
render 1 → object A
render 2 → object B
render 3 → object C
```

then the dependency changes every time even though:

```js
user.id === 1
```

This distinction is crucial:

```text
same contents ≠ same reference
```

---

# 6. Cleanup

Effects can return a cleanup function.

```jsx
useEffect(() => {
    // setup

    return () => {
        // cleanup
    };
}, []);
```

Cleanup is important for:

- Event listeners
- Timers
- WebSockets
- Subscriptions
- Third-party connections
- In-flight work that should be cancelled/ignored

Example:

```jsx
useEffect(() => {
    function handleResize() {
        console.log(window.innerWidth);
    }

    window.addEventListener("resize", handleResize);

    return () => {
        window.removeEventListener("resize", handleResize);
    };
}, []);
```

Without cleanup, an old listener can remain attached after the component is gone or after the effect is replaced.

---

# 7. Effect Lifecycle

Consider:

```jsx
useEffect(() => {
    console.log("setup");

    return () => {
        console.log("cleanup");
    };
}, [userId]);
```

Conceptually:

```text
Initial render
     ↓
setup()

userId changes
     ↓
cleanup() for previous effect
     ↓
setup() for new effect

Component unmounts
     ↓
cleanup()
```

The important rule is:

> Before React runs a new effect setup because its dependencies changed, it runs the cleanup from the previous setup.

---

# 8. Fetching Data with `useEffect`

A simple example:

```jsx
useEffect(() => {
    fetch("/api/users")
        .then(response => response.json())
        .then(data => setUsers(data));
}, []);
```

A production application should consider:

- Loading state
- Error state
- Request cancellation
- Race conditions
- Authentication
- Retries
- Caching
- Server-state libraries

Example using `AbortController`:

```jsx
useEffect(() => {
    const controller = new AbortController();

    async function loadUsers() {
        try {
            const response = await fetch("/api/users", {
                signal: controller.signal
            });

            if (!response.ok) {
                throw new Error("Request failed");
            }

            const data = await response.json();
            setUsers(data);
        } catch (error) {
            if (error.name !== "AbortError") {
                console.error(error);
            }
        }
    }

    loadUsers();

    return () => {
        controller.abort();
    };
}, []);
```

---

# 9. Race Conditions

Suppose a component requests data for a selected user.

```text
userId = 1
    ↓
request A starts

userId = 2
    ↓
request B starts
```

It is possible that:

```text
request B finishes first
request A finishes later
```

If both responses blindly update state:

```text
UI shows user 2
      ↓
request A finishes
      ↓
UI incorrectly shows user 1
```

This is a race condition.

Cancellation or ignoring stale results can prevent older requests from overwriting newer state.

---

# 10. Event Listeners

Bad:

```jsx
useEffect(() => {
    window.addEventListener("resize", handleResize);
}, []);
```

The listener is never removed.

Better:

```jsx
useEffect(() => {
    window.addEventListener("resize", handleResize);

    return () => {
        window.removeEventListener("resize", handleResize);
    };
}, []);
```

---

# 11. Timers

```jsx
useEffect(() => {
    const id = setInterval(() => {
        console.log("tick");
    }, 1000);

    return () => {
        clearInterval(id);
    };
}, []);
```

The cleanup ensures the interval does not continue after the effect is no longer needed.

---

# 12. Stale Closures

A closure remembers variables from the render in which it was created.

Example:

```jsx
function Counter() {
    const [count, setCount] = useState(0);

    useEffect(() => {
        const id = setInterval(() => {
            console.log(count);
        }, 1000);

        return () => clearInterval(id);
    }, []);

    return (
        <button onClick={() => setCount(count + 1)}>
            {count}
        </button>
    );
}
```

The interval callback closes over the `count` from the render in which the effect was created.

Because the dependency array is empty, the effect is not recreated when `count` changes.

The callback can therefore keep seeing an old value.

This is a JavaScript closure issue interacting with React's render model.

---

# 13. Functional State Updates

When the new state depends on the previous state, a functional update is often safer:

```jsx
setCount(prev => prev + 1);
```

This avoids depending on a potentially stale `count` value for the update itself.

Example:

```jsx
useEffect(() => {
    const id = setInterval(() => {
        setCount(prev => prev + 1);
    }, 1000);

    return () => clearInterval(id);
}, []);
```

---

# 14. Effects vs Event Handlers

If something happens because of a specific user action, an event handler is often better.

For example:

```jsx
function handleSubmit() {
    sendAnalytics();
    submitForm();
}
```

Rather than creating state merely to trigger an effect:

```jsx
const [submitted, setSubmitted] = useState(false);

useEffect(() => {
    if (submitted) {
        sendAnalytics();
    }
}, [submitted]);
```

Mental model:

```text
Specific user interaction
        ↓
Event handler

Synchronize with external system
        ↓
Effect
```

---

# 15. `useEffect` Common Mistakes

## Mistake 1: Missing dependencies

```jsx
useEffect(() => {
    console.log(userId);
}, []);
```

If the effect logically depends on `userId`, the dependency should generally include it:

```jsx
useEffect(() => {
    console.log(userId);
}, [userId]);
```

The React Hooks lint rules are valuable here.

---

## Mistake 2: Using an effect for derived state

```jsx
useEffect(() => {
    setTotal(price * quantity);
}, [price, quantity]);
```

Prefer:

```jsx
const total = price * quantity;
```

---

## Mistake 3: Forgetting cleanup

Timers/listeners/subscriptions should normally be cleaned up.

---

## Mistake 4: Treating `[]` as a universal "run once" solution

An empty dependency array means the effect has no reactive dependencies.

It is not a mechanism for suppressing dependency correctness.

---

## Mistake 5: Putting unrelated logic into one huge effect

Prefer focused effects when they synchronize independent external systems.

---

# 16. `useEffect` Interview Questions

### Q1. When does `useEffect` run?

After React commits a render. Whether it runs again depends on its dependencies.

### Q2. What does `[]` mean?

The effect declares no reactive dependencies. Normally setup runs after the initial mount and cleanup runs when the component unmounts; development Strict Mode can add an extra setup/cleanup cycle.

### Q3. Why return a cleanup function?

To undo work performed by the effect, such as removing listeners or closing subscriptions.

### Q4. What is a stale closure?

A callback retains values from the render in which it was created and may therefore observe an older value later.

### Q5. Should every calculation be placed in `useEffect`?

No. Derived values should generally be calculated during rendering.

---

# 17. `useRef()`

## 17.1 What is `useRef`?

`useRef` creates a mutable object whose `.current` property persists across renders.

Syntax:

```jsx
const ref = useRef(initialValue);
```

Conceptually:

```js
{
    current: initialValue
}
```

The object persists for the lifetime of that component instance.

---

# 18. The Most Important Property of `useRef`

Changing:

```jsx
ref.current = newValue;
```

does **not** cause a re-render.

This is the key difference from state.

```text
useState
    ↓
setState()
    ↓
React schedules a render

useRef
    ↓
ref.current = value
    ↓
No render caused by this mutation
```

---

# 19. Basic Example

```jsx
function Component() {
    const countRef = useRef(0);

    function handleClick() {
        countRef.current++;
        console.log(countRef.current);
    }

    return (
        <button onClick={handleClick}>
            Increment
        </button>
    );
}
```

The value survives subsequent renders:

```text
render 1 → current = 0
click    → current = 1
render 2 → current is still 1
```

But the browser UI does not automatically update because changing a ref does not trigger rendering.

---

# 20. `useRef` for DOM Access

A very common use case is referencing a DOM element.

```jsx
function SearchBox() {
    const inputRef = useRef(null);

    function focusInput() {
        inputRef.current.focus();
    }

    return (
        <>
            <input ref={inputRef} />

            <button onClick={focusInput}>
                Focus
            </button>
        </>
    );
}
```

Conceptually:

```text
React renders input
       ↓
inputRef.current
       ↓
DOM input element
```

Refs are useful for imperative actions such as:

- Focus
- Scroll
- Measuring
- Selecting text
- Controlling media
- Integrating imperative libraries

---

# 21. `useRef` vs `useState`

This is one of the most important React interview questions.

### State

```jsx
const [count, setCount] = useState(0);

setCount(10);
```

State changes cause React to schedule a re-render.

### Ref

```jsx
const countRef = useRef(0);

countRef.current = 10;
```

Ref changes do not cause a re-render.

Use state when:

```text
The value affects what should be rendered.
```

Use a ref when:

```text
The value needs to persist but changing it does not need to update the UI.
```

---

# 22. Previous Value with `useRef`

A common pattern:

```jsx
function Component({ value }) {
    const previousValue = useRef();

    useEffect(() => {
        previousValue.current = value;
    }, [value]);

    return (
        <div>
            Current: {value}
            Previous: {previousValue.current}
        </div>
    );
}
```

Why does this work?

During rendering:

```text
previousValue.current
```

still contains the value stored during the previous effect.

Then:

```text
render
 ↓
UI reads previous value
 ↓
effect runs
 ↓
ref.current = current value
```

---

# 23. `useRef` as Persistent Mutable Storage

A ref can store values such as:

- Timer IDs
- DOM nodes
- WebSocket instances
- Third-party library instances
- Previous values
- Abort controllers
- Mutable flags

Example:

```jsx
const timerRef = useRef(null);
```

Then:

```jsx
timerRef.current = setInterval(...);
```

and:

```jsx
clearInterval(timerRef.current);
```

The timer ID persists without becoming UI state.

---

# 24. Example: Timer ID

```jsx
function Timer() {
    const timerRef = useRef(null);

    function start() {
        timerRef.current = setInterval(() => {
            console.log("tick");
        }, 1000);
    }

    function stop() {
        clearInterval(timerRef.current);
        timerRef.current = null;
    }

    useEffect(() => {
        return () => {
            clearInterval(timerRef.current);
        };
    }, []);

    return (
        <>
            <button onClick={start}>Start</button>
            <button onClick={stop}>Stop</button>
        </>
    );
}
```

---

# 25. Important: Refs Are Not State

Do not do this when the UI must update:

```jsx
const countRef = useRef(0);

function increment() {
    countRef.current++;
}
```

If the displayed UI should change:

```jsx
const [count, setCount] = useState(0);
```

Use refs for values that are implementation details rather than rendered state.

---

# 26. `useRef` and Closures

Refs can be useful when asynchronous code needs access to a mutable current value.

Example:

```jsx
function Component({ value }) {
    const valueRef = useRef(value);

    useEffect(() => {
        valueRef.current = value;
    }, [value]);

    // asynchronous code can read valueRef.current
}
```

This can avoid some stale-closure problems, but it should be used deliberately.

A ref is not a replacement for correct effect dependencies.

---

# 27. Ref Mutation During Render

Avoid arbitrary ref mutation during rendering:

```jsx
function Component() {
    const ref = useRef(0);

    ref.current++; // generally avoid
}
```

Render should remain predictable.

Prefer updating refs in:

- Event handlers
- Effects
- Other appropriate imperative code

There are advanced patterns where ref initialization is done during render under carefully controlled conditions, but ordinary application code should not rely on arbitrary render-time mutation.

---

# 28. `useRef` Interview Questions

### Q1. Does changing `ref.current` cause a render?

No.

### Q2. Does `useRef` preserve its value between renders?

Yes.

### Q3. What is the most common DOM use?

Accessing a DOM node for imperative operations such as focusing an input.

### Q4. When should you use state instead?

When changing the value should update the UI.

### Q5. Can a ref hold non-DOM values?

Yes. It can hold any JavaScript value.

---

# 29. `useCallback()`

## 29.1 What is `useCallback`?

`useCallback` caches a function definition between renders until its dependencies change.

Syntax:

```jsx
const cachedFunction = useCallback(
    () => {
        // function body
    },
    [dependencies]
);
```

Important:

> `useCallback` does not make the function execute less often. It preserves the function's identity.

---

# 30. Why Function Identity Matters

Consider:

```jsx
function Parent() {
    const handleClick = () => {
        console.log("clicked");
    };

    return <Child onClick={handleClick} />;
}
```

Every render creates a new function object:

```text
render 1 → function A
render 2 → function B
render 3 → function C
```

Even if the function body is identical:

```js
function A !== function B
```

because they are different references.

This matters when a child is memoized or when a function is used as a dependency.

---

# 31. Basic `useCallback` Example

```jsx
function Parent() {
    const handleClick = useCallback(() => {
        console.log("clicked");
    }, []);

    return <Child onClick={handleClick} />;
}
```

As long as dependencies remain unchanged, React can return the same function reference.

Conceptually:

```text
render 1 → function A
render 2 → function A
render 3 → function A
```

---

# 32. `useCallback` Does NOT Prevent a Function from Running

This is a common misunderstanding.

```jsx
const handleClick = useCallback(() => {
    console.log("clicked");
}, []);
```

Clicking still executes it:

```jsx
handleClick();
```

`useCallback` controls the identity/reference of the function, not its execution.

---

# 33. `useCallback` and `React.memo`

The most common useful combination is:

```text
React.memo + useCallback
```

Consider:

```jsx
const Child = React.memo(function Child({ onClick }) {
    console.log("Child rendered");

    return <button onClick={onClick}>Click</button>;
});
```

Parent:

```jsx
function Parent() {
    const [count, setCount] = useState(0);

    const handleClick = useCallback(() => {
        console.log("clicked");
    }, []);

    return (
        <>
            <button onClick={() => setCount(count + 1)}>
                {count}
            </button>

            <Child onClick={handleClick} />
        </>
    );
}
```

When `count` changes:

```text
Parent renders
     ↓
handleClick reference remains stable
     ↓
Child receives same onClick reference
     ↓
React.memo can skip Child's render
```

Without `useCallback`:

```text
Parent renders
     ↓
new handleClick function
     ↓
Child receives a different prop reference
     ↓
React.memo may re-render Child
```

---

# 34. `useCallback` Without `React.memo`

Using `useCallback` does not automatically prevent child rendering.

If:

```jsx
<Child onClick={handleClick} />
```

and `Child` is not memoized:

```jsx
function Child() {
    // ...
}
```

then the child will generally render when its parent renders.

So:

```text
useCallback alone
≠
"Child will not render"
```

The benefit is primarily about stable identity for consumers that care about identity.

---

# 35. `useCallback` with Effect Dependencies

Another important use case:

```jsx
function Component({ roomId }) {
    const createOptions = useCallback(() => {
        return {
            roomId
        };
    }, [roomId]);

    useEffect(() => {
        const options = createOptions();

        // connect using options
    }, [createOptions]);
}
```

Without `useCallback`, `createOptions` would be a new function on every render.

Therefore:

```jsx
useEffect(() => {
    // ...
}, [createOptions]);
```

could run after every render.

With `useCallback`, the function changes only when `roomId` changes.

However, sometimes the cleaner solution is to define the function inside the effect:

```jsx
useEffect(() => {
    const options = {
        roomId
    };

    // connect using options
}, [roomId]);
```

Don't use `useCallback automatically` when restructuring the effect is simpler.

---

# 36. `useCallback` Dependencies

Example:

```jsx
const handleClick = useCallback(() => {
    console.log(count);
}, [count]);
```

When `count` changes:

```text
count changes
     ↓
dependency changes
     ↓
new callback is produced
```

When `count` does not change:

```text
render
 ↓
same dependency
 ↓
same cached callback reference
```

The dependency list must reflect reactive values used by the callback.

---

# 37. `useCallback` and Stale Closures

Bad:

```jsx
const handleClick = useCallback(() => {
    console.log(count);
}, []);
```

The callback closes over the `count` from the render where it was created.

If `count` is a reactive value that the callback needs, it generally belongs in the dependency array:

```jsx
const handleClick = useCallback(() => {
    console.log(count);
}, [count]);
```

---

# 38. Functional Updates Can Reduce Dependencies

Suppose:

```jsx
const increment = useCallback(() => {
    setCount(count + 1);
}, [count]);
```

The callback must depend on `count`.

But if you write:

```jsx
const increment = useCallback(() => {
    setCount(prev => prev + 1);
}, []);
```

the callback no longer needs to read `count`.

This gives you a stable callback:

```text
increment reference
       ↓
can remain stable
```

while React supplies the latest state to the updater.

This is a very useful optimization pattern.

---

# 39. `useCallback` vs `useMemo`

These hooks are closely related.

### `useMemo`

Caches a calculated value:

```jsx
const result = useMemo(() => {
    return expensiveCalculation(data);
}, [data]);
```

Conceptually:

```text
useMemo → memoized VALUE
```

### `useCallback`

Caches a function:

```jsx
const handleClick = useCallback(() => {
    doSomething(data);
}, [data]);
```

Conceptually:

```text
useCallback → memoized FUNCTION
```

You can think of:

```jsx
useCallback(fn, deps)
```

as conceptually similar to:

```jsx
useMemo(() => fn, deps)
```

The API communicates intent more clearly.

---

# 40. Does `useCallback` Improve Performance Automatically?

No.

There is overhead involved in maintaining memoization and comparing dependencies.

If the callback is cheap and no consumer cares about its identity, adding `useCallback` may provide no benefit.

Example:

```jsx
function Component() {
    const handleClick = useCallback(() => {
        console.log("hello");
    }, []);

    return <button onClick={handleClick}>Click</button>;
}
```

There may be little or no meaningful benefit here.

---

# 41. When Should You Use `useCallback`?

Good candidates include:

### 1. Passing callbacks to memoized children

```jsx
const Child = React.memo(...);
```

### 2. A callback is an effect dependency

```jsx
useEffect(() => {
    // ...
}, [handleSomething]);
```

### 3. A custom hook exposes callbacks

Stable function identities may be part of the hook's useful API.

### 4. A callback is expensive to recreate

This is less common than people assume; function creation itself is usually cheap.

### 5. Profiling shows unnecessary renders

Use actual performance evidence rather than adding memoization everywhere.

---

# 42. When Should You NOT Use `useCallback`?

Avoid blindly writing:

```jsx
const fn = useCallback(...);
```

for every function.

If:

- The component is small
- The child isn't memoized
- Function identity doesn't matter
- There is no meaningful performance issue

then normal functions are usually simpler.

A good rule:

> Optimize when there is a reason, not because every function "should" be memoized.

---

# 43. `useCallback` and `React.memo` — Important Distinction

These solve different problems.

### `React.memo`

Memoizes a component's rendering based on props.

```jsx
const Child = React.memo(ChildComponent);
```

### `useCallback`

Memoizes a function reference.

```jsx
const fn = useCallback(...);
```

Together:

```text
Parent
  ↓
useCallback
  ↓
stable function prop
  ↓
React.memo
  ↓
child can skip rendering
```

---

# 44. React Compiler Note

Modern React tooling can automatically optimize some memoization patterns when the React Compiler is enabled and configured.

That means manual `useCallback` usage is not always necessary in compiler-enabled applications.

However, understanding `useCallback` remains important because:

- Existing projects use it
- Interviews ask about it
- Some codebases are not compiler-enabled
- Stable identity can still be part of an API/design requirement

Do not assume that every project has automatic memoization enabled.

---

# 45. `useCallback` Interview Questions

### Q1. What does `useCallback` return?

A memoized function reference.

### Q2. Does it memoize the result of the function?

No.

Use `useMemo` when you want to memoize a calculated value.

### Q3. Does `useCallback` stop the function from executing?

No.

### Q4. Why use it with `React.memo`?

To keep function props stable so a memoized child can potentially skip rendering.

### Q5. Does `useCallback` always improve performance?

No. It can add complexity and has its own bookkeeping cost.

### Q6. What happens when a dependency changes?

A new callback reference is produced.

### Q7. What is a stale callback?

A callback that closes over outdated values because its dependency list does not correctly represent the reactive values it uses.

---

# 46. Comparing All Three

| Feature | `useEffect` | `useRef` | `useCallback` |
|---|---|---|---|
| Main purpose | Synchronization / side effects | Persistent mutable value | Stable function identity |
| Returns | Nothing useful for rendering; may return cleanup from setup | Ref object | Function |
| Persists across renders | Effect registration/dependencies | Yes | Yes, while dependencies remain unchanged |
| Causes render when changed? | No | No | No |
| Common use | API, subscription, timer | DOM, timer ID, previous value | Memoized child callback |
| Deals with identity? | Dependency identity | Ref object identity | Function identity |
| Common mistake | Wrong dependencies | Expecting UI update | Overusing memoization |

---

# 47. How They Work Together

Real applications often use all three.

Example:

```jsx
function Search({ query }) {
    const inputRef = useRef(null);

    const handleFocus = useCallback(() => {
        inputRef.current?.focus();
    }, []);

    useEffect(() => {
        document.title = `Searching: ${query}`;
    }, [query]);

    return (
        <>
            <input ref={inputRef} />
            <button onClick={handleFocus}>
                Focus
            </button>
        </>
    );
}
```

Here:

```text
useRef
→ stores DOM element

useCallback
→ keeps handleFocus identity stable

useEffect
→ synchronizes document.title with query
```

---

# 48. Important Mental Model

Think about a function component as producing a new render snapshot.

```text
Render #1
    ↓
props/state values for render #1
    ↓
functions created in render #1
    ↓
effects created for render #1

Render #2
    ↓
new props/state snapshot
    ↓
new functions unless memoized
    ↓
effects compared using dependencies
```

This mental model explains many React bugs.

---

# 49. Closures + Hooks

JavaScript closures are fundamental to understanding all three hooks.

Example:

```jsx
function Component() {
    const [count, setCount] = useState(0);

    const logCount = useCallback(() => {
        console.log(count);
    }, [count]);
}
```

`logCount` closes over:

```text
count from the current render
```

If:

```jsx
[count]
```

is omitted incorrectly, the callback can retain an old value.

The same concept applies to:

```text
useEffect callbacks
event handlers
timeouts
intervals
promises
subscriptions
useCallback callbacks
```

---

# 50. Common Interview Trap

Question:

> "Why does my effect run every time even though the dependency value looks the same?"

Possible reason:

```jsx
const options = {
    roomId
};

useEffect(() => {
    // ...
}, [options]);
```

`options` is a new object on every render.

Therefore:

```text
render 1 → options A
render 2 → options B
```

and:

```js
Object.is(optionsA, optionsB) // false
```

Better solutions may include:

```jsx
useEffect(() => {
    // ...
}, [roomId]);
```

or restructuring the object creation so it happens inside the effect.

---

# 51. Another Interview Trap

Question:

> "Why doesn't changing a ref update my UI?"

Because React does not track `.current` mutations as state updates.

```jsx
ref.current++;
```

does not tell React:

```text
"Please render again."
```

If the UI needs to change:

```jsx
setState(...)
```

should normally be used.

---

# 52. Another Interview Trap

Question:

> "Why did `React.memo` not prevent my child from rendering?"

Possible reason:

```jsx
<Child onClick={() => doSomething()} />
```

Every parent render creates a new function.

With:

```jsx
const onClick = useCallback(() => {
    doSomething();
}, []);
```

the function reference can remain stable, allowing `React.memo` to help.

But first verify that memoization is actually solving a real performance problem.

---

# 53. Practical Decision Tree

When writing React code, ask:

## Do I need to synchronize with something outside React?

Use:

```jsx
useEffect
```

Examples:

```text
API request
WebSocket
event listener
timer
third-party widget
document title
```

---

## Do I need a value to persist but don't want its mutation to re-render?

Use:

```jsx
useRef
```

Examples:

```text
DOM node
timer ID
previous value
WebSocket instance
mutable implementation detail
```

---

## Do I need a stable function identity?

Consider:

```jsx
useCallback
```

Especially when:

```text
passing to React.memo child
using as dependency
returning from a custom hook
```

---

# 54. Rules of Thumb

### `useEffect`

```text
Don't use it for ordinary calculations.
Use it for synchronization with external systems.
Always think about cleanup.
Treat dependencies as part of correctness.
```

### `useRef`

```text
Persistent value + no render required = ref.
UI value = state.
```

### `useCallback`

```text
Stable function identity matters = consider useCallback.
Otherwise, don't add it automatically.
```

---

# 55. Quick Cheat Sheet

```jsx
// EFFECT
useEffect(() => {
    // synchronize with external system

    return () => {
        // cleanup
    };
}, [dependencies]);


// REF
const ref = useRef(initialValue);

ref.current = newValue;


// CALLBACK
const callback = useCallback(() => {
    // logic
}, [dependencies]);
```

---

# 56. Interview-Level Summary

### `useEffect`

- Runs effect setup after commit.
- Used for synchronization with external systems.
- Dependencies determine when setup needs to re-run.
- Cleanup runs before replacement setup and on unmount.
- Development Strict Mode can intentionally run an extra setup/cleanup cycle.
- Effects can suffer from stale closures.
- Don't use effects for values that can be calculated during rendering.
- Race conditions need explicit handling.

### `useRef`

- Returns a persistent ref object.
- Uses `.current`.
- Mutating `.current` does not trigger a render.
- Can reference DOM nodes.
- Can store mutable implementation details.
- Useful for timer IDs, previous values, connections, etc.
- Do not use it as a replacement for state when UI must update.

### `useCallback`

- Caches a function reference.
- Does not cache the function's result.
- Does not prevent execution.
- Useful with `React.memo`.
- Useful when function identity matters.
- Dependencies must correctly represent reactive values used by the callback.
- Functional state updates can sometimes reduce callback dependencies.
- Don't use it everywhere without a performance/design reason.

---

# 57. Final Mental Model

If you remember only this, remember:

```text
                React Component
                       │
          ┌────────────┼────────────┐
          │            │            │
          ▼            ▼            ▼
     useEffect      useRef      useCallback
          │            │            │
          ▼            ▼            ▼
   External world   Persistent   Stable function
   synchronization  mutable     identity
                    value
```

Or even simpler:

```text
useEffect
→ "Synchronize."

useRef
→ "Remember without rendering."

useCallback
→ "Keep this function reference stable."
```

These three mental models cover a large portion of practical React usage and many common interview questions.
