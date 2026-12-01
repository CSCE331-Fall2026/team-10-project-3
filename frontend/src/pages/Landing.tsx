import logo from "../assets/panda-express-logo.png";
import ButtonLink from "../components/ButtonLink";

export default function Landing() {
  return (
    <main className="min-h-screen bg-red-700 text-center flex flex-col gap-5">
      <img
        className="w-[50vw] max-w-100 h-auto mx-auto pt-5"
        src={logo}
        alt="Panda Express's logo"
      />
      <h1 className="text-4xl font-bold text-white mt-4">
        Welcome to Panda Express!
      </h1>
      <h1 className="text-4xl font-bold text-white mb-4">Start an order below.</h1>
      <div className="flex flex-col items-center gap-4 mb-4">
        <ButtonLink text="Login" to="/login" className="bg-black text-white hover:bg-white hover:text-black text-4xl mt-1" />
        <ButtonLink
          text="Start Order"
          to="/order"
          className="bg-white text-red-700 hover:bg-gray-200 text-4xl mt-1"
        />
        <ButtonLink text="Employee" to="/cashier" className="bg-black text-white hover:bg-gray-700 text-4xl mt-1" />
      </div>
    </main>
  );
}
