import { useState, useEffect } from "react";
//import ButtonLink from "../components/ButtonLink";
//import Button from "../components/Button";
import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import SimpleCard from "../components/SimpleCard";
import { Link, useSearchParams } from "react-router-dom";
import { getBundle } from "../services/localCart";
import type { CartBundle } from "../services/localCart";
import NumericStepper from "../components/NumericStepper";
import {
  addEntree,
  removeEntree,
  addSide,
  removeSide,
  addDrink,
  removeDrink,
  getMenuItems,
} from "../services/requests";
import type { MenuItem } from "../services/requests";

type BundleType = { maxEntrees: number };
export default function Meal({ maxEntrees }: BundleType) {
  const [searchParams] = useSearchParams();
  const bundleIdParam = searchParams.get("bundleId");
  const bundleId = bundleIdParam ? Number(bundleIdParam) : null;

  let bt = "";
  let basePrice = 0;

  if(maxEntrees === 1){
    bt = "Bowl";
    basePrice = 8.5;
  }
  else if(maxEntrees === 2){
    bt = "Plate";
    basePrice = 10.5;
  }
  else if(maxEntrees === 3){
    bt = "Bigger Plate";
    basePrice = 12.5;
  }

  const [bundle, setBundle] = useState<CartBundle | undefined>(() =>
    bundleId !== null ? getBundle(bundleId) : undefined,
  );

  const [entreeItems, setEntreeItems] = useState<MenuItem[]>([]);

  useEffect(() => {
    async function loadEntrees() {
      const items = await getMenuItems("ENTREE");
      setEntreeItems(items);
    }

    loadEntrees();
  }, []);

  const [sideItems, setSideItems] = useState<MenuItem[]>([]);
  useEffect(() => {
    async function loadSides() {
      const items = await getMenuItems("SIDE");
      setSideItems(items);
    }
    loadSides();
  }, []);

  const [drinkItems, setDrinkItems] = useState<MenuItem[]>([]);
  useEffect(() => {
    async function loadDrinks() {
      const items = await getMenuItems("DRINK");
      setDrinkItems(items);
    }
    loadDrinks();
  }, []);

  const [updatingSide, setUpdatingSides] = useState(false);
  const sides = bundle?.sides ?? [];
  const entrees = bundle?.entrees ?? [];
  const drinks = bundle?.drinks ?? [];


  let trackedPrice = basePrice;

  for(const entree of entrees){
    for(const item of entreeItems){
        if(item.name === entree){
            trackedPrice += item.upcharge;
            break;
        }
    }
  }


  for(const drink of drinks){
    for(const item of drinkItems){
        if(item.name === drink){
            trackedPrice += item.price ?? 0;
            break;
        }
    }
  }


  useEffect(() => {
    setBundle(bundleId !== null ? getBundle(bundleId) : undefined);
  }, [bundleId]);

  function refreshBundle() {
    if (bundleId !== null) {
      setBundle(getBundle(bundleId));
    }
  }

  async function selectSide(name: string) {
    if (bundleId === null || updatingSide) return;
    setUpdatingSides(true);
    try {
      if (sides.includes(name)) {
        await removeSide(bundleId, name);
      } else if (sides.length < 2) {
        await addSide(bundleId, name);
      }
      refreshBundle();
    } catch (e) {
      console.error("Failed to update sides:", e);
    } finally {
      setUpdatingSides(false);
    }
  }
  async function selectEntree(name: string) {
    if (bundleId === null) return;

    if (entrees.length < maxEntrees) {
      await addEntree(bundleId, name);
      refreshBundle();
    }
  }

  async function deselectEntree(name: string) {
    if (bundleId === null) return;

    await removeEntree(bundleId, name);
    refreshBundle();
  }
  async function selectDrink(name: string) {
    if (bundleId === null) return;
    addDrink(bundleId, name);
    refreshBundle();
  }
  async function deselectDrink(name: string) {
    if (bundleId === null) return;
    removeDrink(bundleId, name);
    refreshBundle();
  }

  if (bundleId === null || !bundle || bundle.type !== bt) {
    return <p>Meal is not valid. Go back.</p>;
  }

  return (
    <main className="bg-orange-100 min-h-screen flex flex-col">
      <NavBar currentPrice={trackedPrice} bundleType={bt}></NavBar>

      <div className="font-bold mx-auto text-black text-center">
        <h2 className="text-4xl mt-8">Pick a Side</h2>
        <p className="text-lg my-4">
          {sides.length === 0 && "Choose your side"}
          {sides.length === 1 && `${sides[0]}`}
          {sides.length === 2 && `1/2 ${sides[0]} + 1/2 ${sides[1]}`}
        </p>
      </div>
      <div className="grid grid-cols-4 mx-auto w-fit justify-center gap-4 my-4">
        {sideItems.map((item) => (
          <div key={item.id} className="w-64 h-40 shadow-lg">
            <SimpleCard
              title={item.name}
              upcharge={
                item.upcharge != 0 ? "+$" + item.upcharge.toFixed(2) : ""
              }
              selected={sides.includes(item.name)}
              onSelect={() => selectSide(item.name)}
            ></SimpleCard>
          </div>
        ))}
      </div>

      <h2 className="text-4xl font-bold text-black mt-8 text-center mx-auto">
        Pick {maxEntrees} Entree(s) ({entrees.length} chosen)
      </h2>
      <div className="grid grid-cols-4 mx-auto w-fit justify-center gap-4 my-4">
        {entreeItems.map((item) => (
          <div key={item.id} className="w-64 h-40 shadow-lg">
            <SimpleCard
              title={item.name}
              upcharge={
                item.upcharge != 0 ? "+$" + item.upcharge.toFixed(2) : ""
              }
              selected={entrees.includes(item.name)}
              onSelect={() => selectEntree(item.name)}
              subitem={
                <NumericStepper
                  counter={entrees.filter((e) => e === item.name).length}
                  onIncrement={() => selectEntree(item.name)}
                  onDecrement={() => deselectEntree(item.name)}
                  disableIncrement={entrees.length >= maxEntrees}
                ></NumericStepper>
              }
            ></SimpleCard>
          </div>
        ))}
      </div>

      <h2 className="text-4xl font-bold text-black mt-8 mx-auto text-center">Pick a Drink</h2>
      <div className="grid grid-cols-4 mx-auto w-fit justify-center gap-4 my-4">
        {drinkItems.map((item) => (
          <div key={item.id} className="w-64 h-40 shadow-lg">
            <SimpleCard
              title={item.name}
              upcharge={
                item.price != null ? "$" + item.price.toFixed(2) : ""
              }
              selected={drinks.includes(item.name)}
              onSelect={() => selectDrink(item.name)}
              subitem={
                <NumericStepper
                  counter={drinks.filter((e) => e === item.name).length}
                  onIncrement={() => selectDrink(item.name)}
                  onDecrement={() => deselectDrink(item.name)}
                ></NumericStepper>
              }
            ></SimpleCard>
          </div>
        ))}
      </div>
      <Footer></Footer>
    </main>
  );
}
