import NavBar from "../components/NavBar";
import { useState } from "react";


export default function Rewards(){
    const [points, setPoints] = useState(2500);
    const requiredPoints = 2000;
    const eligbleToSpin = points >= requiredPoints;


    return(
        <main className="bg-orange-100 min-h-screen">
            <NavBar/>
            <h1 className="text-center text-4xl font-bold py-8">
                Panda Rewards
            </h1>

            <div className="bg-white rounded-xl p-8 mx-auto max-w-lg text-center">
                <h2 className="text-2xl font-bold">Your Points</h2>
                <p className="text-6xl font-bold text-red-700 my-4">{points}</p>
            </div>

        </main>
    );
}