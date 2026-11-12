import React from 'react'
import ReactDOM from 'react-dom/client'
import {BrowserRouter, Routes, Route, Link, Outlet} from 'react-router-dom';
import Landing from './pages/Landing';
import Order from './pages/Order';
import Checkout from './pages/Checkout';
import './App.css'


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing/>}/>
        <Route path="/Order" element={<Order/>}/>
        <Route path="/Checkout" element={<Checkout/>}/>
      </Routes>
    </BrowserRouter>
  )
}

export default App
