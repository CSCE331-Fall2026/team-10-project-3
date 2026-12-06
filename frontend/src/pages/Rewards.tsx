import NavBar from "../components/NavBar";
import { useState } from "react";
import RewardsWheel from "../components/RewardsWheel";




export default function Rewards() {
  const [showWheel, setShowWheel] = useState(false);
  const [points, setPoints] = useState(2500);
  const requiredPoints = 2000;
  const eligbleToSpin = points >= requiredPoints;

  return (
    <main className="bg-orange-100 min-h-screen">
      <NavBar />
      <h1 className="text-center text-4xl font-bold py-8">Panda Rewards</h1>

      <div className="bg-white rounded-xl p-8 mx-auto max-w-lg text-center">
        <h2 className="text-2xl font-bold">Your Points</h2>
        <p className="text-6xl font-bold text-red-700 my-4">{points}</p>

        <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden" aria-label="Reward Progress" aria-valuemin={0} aria-valuemax={requiredPoints} aria-valuenow={Math.min(points,requiredPoints)}>
            <div className="h-full bg-red-700 rounded-full" style={{width:`${Math.min(points/requiredPoints, 1)*100}%`}}>                
            </div>
        </div>
        <p className="mt-2 font-bold">
          {eligbleToSpin
            ? "You can spin the wheel!"
            : `${requiredPoints - points} more points until you can spin again.`}
        </p>


        <button disabled={!eligbleToSpin} onClick={() => setShowWheel(true)} className="bg-red-700 text-white font-bold rounded-xl px-6 py-3 mt-4 disabled:opacity-50">
            Spin the Wheel! 
        </button>

        {showWheel && (
            <RewardsWheel onClose={() => setShowWheel(false)}/>
        )}
      </div>
    </main>
  );
}
