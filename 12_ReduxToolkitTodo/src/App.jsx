import { useState } from 'react'
import Todos from './components/Todos'
import AddTodo from './components/AddTodo'

function App() {
  const [count, setCount] = useState(0)

  return (
   <>
    <h1 className='bg-gray-600 text-white'>Hello everyone.</h1>
    <Todos></Todos>
    <AddTodo></AddTodo>
   </>
  )
}

export default App
