import { Link } from "react-router-dom";
import logo from "../assets/panda-express-logo.png";
import bowl from "../assets/bowl.png";
import Button from "../components/Button";
import LargeCard from "../components/LargeCard";

export default function Landing() {
  return (
    <main className="min-h-screen bg-red-700 text-center flex flex-col">
      <img
        className="w-80 mx-auto pt-5"
        src={logo}
        alt="Panda Express's logo"
      />
      <h1 className="text-4xl font-bold text-white mt-8">
        Welcome to Panda Express!
      </h1>
      <h1 className="text-4xl font-bold text-white mb-8">Start an order below.</h1>
      <div className="flex flex-col items-center gap-4 mt-8">
      <Button text="Login" to="/login" className="bg-black text-white hover:bg-white hover:text-black" />
      <Button
        text="Start Order"
        to="/order"
        className="bg-white text-red-700 hover:bg-gray-400"
      />
      </div>
    <div className="mt-auto mb-8">
      <Button text="Employee" to="/employee" className="bg-black text-white hover:bg-white hover:text-black" />
    </div>
    </main>
  );
}
