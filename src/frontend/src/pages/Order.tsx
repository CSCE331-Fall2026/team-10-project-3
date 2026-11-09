import LargeCard from "../components/LargeCard";
import bowl from "../assets/bowl.png";

export default function Order() {
  return (
    <main className="bg-orange-100 min-h-screen flex flex-col">
      <LargeCard
        to="/bowl"
        title="Bowl"
        price="8.50"
        description="1 Base & 1 Entree"
        img={bowl}
        alt="Panda Bowl"
      ></LargeCard>
    </main>
  );
}
