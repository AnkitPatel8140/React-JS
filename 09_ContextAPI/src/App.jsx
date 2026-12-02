import React from 'react'
import './index.css'
import UserContextProvider from './context/UserContextProvider'
import Login from './component/Login'
import Profile from './component/Profile'


function App() {
  
  return (
    <>
        <UserContextProvider>
            <h1 className='bg-gray-600 text-white'>Hello</h1>
            <Login></Login>
            <Profile></Profile>

        </UserContextProvider>
    </>
  )
}

export default App
