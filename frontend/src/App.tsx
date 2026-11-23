//import React from 'react'
//import ReactDOM from 'react-dom/client'
import {BrowserRouter, Routes, Route} from 'react-router-dom';
//import {BrowserRouter, Routes, Route, Link, Outlet} from 'react-router-dom';
import Landing from './pages/Landing';
import Order from './pages/Order';
import Meal from './pages/Meal';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import './App.css'


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing/>}/>
        <Route path="/login" element={<Login/>}/>
        <Route path="/order" element={<Order/>}/>
        <Route path="/checkout" element={<Checkout/>}/>
        <Route path="/order/bowl"         element={<Meal maxEntrees={1} />} />
        <Route path="/order/plate"        element={<Meal maxEntrees={2} />} />
        <Route path="/order/bigger-plate" element={<Meal maxEntrees={3} />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
