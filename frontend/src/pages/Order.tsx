import LargeCard from "../components/LargeCard";
import bowl from "../assets/bowl.png";
import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import biggerPlate from "../assets/biggerplate.png";
import plate from "../assets/plate.png";
import {createBundle} from "../services/requests";
import type {BundleType} from "../services/localCart";
import SpinNotice from "../components/SpinNotice";

/**
 * Shows the available bundles for the customer order.
 */
export default function Order() {
    /**
     * handles selection of a bundle
     *
     * @param type - String describing the bundle type to create.
     */
    async function handleButtonSelection(type: BundleType): Promise<number> {
        return await createBundle(type);
    }

    return (
        <main className="bg-orange-100 min-h-screen flex flex-col">
            <NavBar />
            <SpinNotice />
            <h1 className="text-center text-4xl font-bold py-8 max-sm:px-4 max-sm:py-6 max-sm:text-3xl">
                Choose Your Bundle Type!
            </h1>
            <div className="grid grid-cols-3 gap-4 ml-auto mr-auto max-md:mb-6 max-md:w-full max-md:grid-cols-2 max-md:px-4 max-sm:max-w-md max-sm:grid-cols-1">
                <LargeCard
                    to="/order/bowl"
                    title="Bowl"
                    price="8.50"
                    description="1 Base & 1 Entree"
                    img={bowl}
                    alt="Panda Bowl"
                    onSelect={() => handleButtonSelection("Bowl")}
                />
                <LargeCard
                    to="/order/plate"
                    title="Plate"
                    price="10.50"
                    description="1 Base & 2 Entree"
                    img={plate}
                    alt="Panda Plate"
                    onSelect={() => handleButtonSelection("Plate")}
                />
                <LargeCard
                    to="/order/bigger-plate"
                    title="Bigger Plate"
                    price="12.50"
                    description="1 Bases & 3 Entree"
                    img={biggerPlate}
                    alt="Panda Bigger Plate"
                    onSelect={() => handleButtonSelection("Bigger Plate")}
                />
            </div>
            <Footer />
        </main>
    );
}
