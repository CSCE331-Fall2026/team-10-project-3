import logo from "../assets/panda-express-logo.png";
import ButtonLink from "../components/ButtonLink";
import LanguageSelector from "../components/LanguageSelector";


/**
 * Shows where to start an order or sign in.
 */
export default function Landing() {
<<<<<<< HEAD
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
                <ButtonLink
                    text="Login"
                    to="/login"
                    className="bg-black text-white hover:bg-white hover:text-black text-4xl"
                />
                <ButtonLink
                    text="Start Order"
                    to="/order"
                    className="bg-white text-red-700 hover:bg-gray-200 text-4xl"
                />
            </div>
            <div className="mt-auto mb-8">
                <ButtonLink
                    text="Employee"
                    to="/cashier"
                    className="bg-black text-white hover:bg-gray-700 text-4xl"
                />
            </div>
        </main>
    );
=======
  return (
    <main className="min-h-screen bg-red-700 text-center flex flex-col relative">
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
      <ButtonLink text="Login" to="/login" className="bg-black text-white hover:bg-white hover:text-black text-4xl" />
      <ButtonLink
        text="Start Order"
        to="/order"
        className="bg-white text-red-700 hover:bg-gray-200 text-4xl"
      />
      </div>
    <div className="mt-auto mb-8">
      <ButtonLink text="Employee" to="/cashier" className="bg-black text-white hover:bg-gray-700 text-4xl" />
    </div>
    <div className="absolute bottom-4 left-4"><LanguageSelector up /></div>
    </main>
  );
>>>>>>> 28fbc75aa5aa5ae5c1239cebae0fe938e48acf9d
}
