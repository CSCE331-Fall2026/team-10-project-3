import React from 'react'
import ReactDOM from 'react-dom/client'
import {BrowserRouter, Routes, Route, Link, Outlet} from 'react-router-dom';
import Landing from './pages/Landing';
import Order from './pages/Order';
import PickEntree from './pages/PickEntree';
import './App.css'


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing/>}/>
        <Route path="/order" element={<Order/>}/>
        <Route path="/pickentree/:bundleId" element={<PickEntree/>}></Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
