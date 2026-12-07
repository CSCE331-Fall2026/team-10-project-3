import {BrowserRouter, Routes, Route} from "react-router-dom";

import Landing from "./pages/Landing";
import Order from "./pages/Order";
import Cashier from "./pages/Cashier";
import Meal from "./pages/Meal";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Rewards from "./pages/Rewards";
import ManagerHome from './pages/manager/ManagerHome';
import ManagerAnalysis from './pages/manager/ManagerAnalysis';
import ManagerInventory from './pages/manager/ManagerInventory';
import ManagerMenu from './pages/manager/ManagerMenu';
import ManagerOrders from './pages/manager/ManagerOrders';
import "./App.css";

/**
 * Defines the routes for the ordering app.
 */
function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path="/"
                    element={<Landing />}
                />
                <Route
                    path="/login"
                    element={<Login />}
                />
                <Route
                    path="/order"
                    element={<Order />}
                />
                <Route
                    path="/cashier"
                    element={<Cashier />}
                />
                <Route 
                    path="/manager" 
                    element={<ManagerHome/>}
                />
                <Route 
                    path="/manager/analysis" 
                    element={<ManagerAnalysis/>}
                />
                <Route 
                    path="/manager/inventory" 
                    element={<ManagerInventory/>}
                />
                <Route 
                    path="/manager/menu" 
                    element={<ManagerMenu/>}
                />
                <Route 
                    path="/manager/orders" 
                    element={<ManagerOrders/>}
                />
                <Route
                    path="/Checkout"
                    element={<Checkout />}
                />
                <Route
                    path="/order/bowl"
                    element={<Meal maxEntrees={1} />}
                />
                <Route
                    path="/order/plate"
                    element={<Meal maxEntrees={2} />}
                />
                <Route
                    path="/order/bigger-plate"
                    element={<Meal maxEntrees={3} />}
                />
                <Route
                    path="/rewards"
                    element={<Rewards />}
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
