import { useState } from 'react'

function App() {

  let [counter, setCounter] = useState(15);

  function addValue() {
    counter++;
    setCounter(counter);
    console.log("value added", counter);
  }
  
  function decreaseValue() {
    counter--;
    setCounter(counter);
    console.log("value decreased", counter);
  }

  return (
    <>
      <div>Counter project</div>
      <div>Count : {counter}</div>
      <button onClick={addValue}>Add</button>
      <br />
      <button onClick={decreaseValue}>Remove</button>
    </>
  )
}

export default App
