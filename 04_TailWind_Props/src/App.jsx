import { useState } from 'react'
import './index.css'
import Card from './components/Card'

function App() {
  const [count, setCount] = useState(0)
  let obj = {add:"firstAdd",
              add2:"add2"};

  return (
    <>
      <h1 className='underline' >Hello </h1>
      <h5 className='bg-green-500 text-3xl'>This is {count}.</h5>
      <p>This is a paragraph</p>

      <Card name="Ankit"  />
      <Card name="abc"/>
    </>
  )
}

export default App
