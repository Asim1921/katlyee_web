import { computeMilitaryPrice } from "./models/types";

type SeedRow = {
  category: string;
  name: string;
  price: number;
  messing: number;
  sort: number;
};

export function docIdFor(category: string, name: string): string {
  const raw = `${category}_${name}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
  return raw || `item_${name.length}`;
}

export function seedDocuments(): Record<string, unknown>[] {
  const rows: SeedRow[] = [];
  let order = 0;
  const add = (category: string, name: string, price: number, messing: number) => {
    rows.push({ category, name, price, messing, sort: order++ });
  };

  const soup = "Soup";
  add(soup, "Hot & Sour (Single)", 300, 148);
  add(soup, "Hot & Sour (Family)", 1050, 592);
  add(soup, "19-B (Single)", 400, 223);
  add(soup, "19-B (Family)", 1300, 895);
  add(soup, "Schezwan (Single)", 300, 167);
  add(soup, "Schezwan (Family)", 1050, 650);
  add(soup, "Chicken Corn (Single)", 300, 172);
  add(soup, "Chicken Corn (Family)", 1050, 670);
  add(soup, "Cream of Mushroom (Single)", 400, 210);
  add(soup, "Cream of Mushroom (Family)", 1300, 840);
  add(soup, "Vegetable (Single)", 250, 145);
  add(soup, "Vegetable (Family)", 950, 580);

  const trad = "Traditional Cuisine";
  add(trad, "Kaytlee Special Mutton Shinwari (Half)", 2150, 1818);
  add(trad, "Kaytlee Special Mutton Shinwari (Full)", 4250, 3576);
  add(trad, "Kaytlee Special Mutton Karahi (Half)", 2150, 1846);
  add(trad, "Kaytlee Special Mutton Karahi (Full)", 4250, 3652);
  add(trad, "Chicken Karahi (Half)", 1000, 733);
  add(trad, "Chicken Karahi (Full)", 2000, 1436.5);
  add(trad, "Chicken White Karahi (Half)", 1050, 855);
  add(trad, "Chicken White Karahi (Full)", 2150, 1661.4);
  add(trad, "Chicken Boneless Handi (Half)", 1250, 972);
  add(trad, "Chicken Boneless Handi (Full)", 2500, 1908);
  add(trad, "Chicken Green Chili (Half)", 1050, 930);
  add(trad, "Chicken Green Chili (Full)", 2000, 1774);
  add(trad, "Chicken Ginger (Half)", 1050, 890);
  add(trad, "Chicken Ginger (Full)", 2150, 1767);

  const bbq = "B.B.Q";
  add(bbq, "Reshmi Kabab (per Pc)", 190, 119);
  add(bbq, "Beef Seekh Kabab (per Pc)", 190, 136);
  add(bbq, "Malai Boti (per Seekh)", 470, 336);
  add(bbq, "Chicken Boti (per Seekh)", 350, 268.5);
  add(bbq, "Chicken Tikka Leg (per Pc)", 350, 288);

  const rice = "Rice";
  add(rice, "Chicken Biryani (Half)", 400, 330);
  add(rice, "Chicken Biryani (Full)", 800, 508);
  add(rice, "Vegetable Rice (Half)", 400, 290);
  add(rice, "Vegetable Rice (Full)", 800, 415);
  add(rice, "Kabuli Pulao (Half)", 470, 425);
  add(rice, "Kabuli Pulao (Full)", 950, 794);

  const tandoor = "Tandoor";
  add(tandoor, "Roghni Naan", 60, 49);
  add(tandoor, "Plane Naan", 40, 34);
  add(tandoor, "Garlic Naan", 80, 63);
  add(tandoor, "Cheez Naan", 170, 135);
  add(tandoor, "Chapati", 25, 20);

  const salad = "Salad / Raita";
  add(salad, "Russian Salad", 650, 549);
  add(salad, "Fresh Salad", 250, 112);
  add(salad, "Mint Sauce", 150, 66);
  add(salad, "Raita", 150, 70);
  add(salad, "Yogurt", 120, 60);

  const steaks = "Steaks";
  add(steaks, "Pepper Steak (Chicken)", 1100, 873);
  add(steaks, "Pepper Steak (Beef)", 1600, 1438);
  add(steaks, "Tarragon Steak (Chicken)", 1100, 881);
  add(steaks, "Tarragon Steak (Beef)", 1600, 1438);
  add(steaks, "Mexican Steak (Chicken)", 1100, 893);
  add(steaks, "Mexican Steak (Beef)", 1600, 1438);
  add(steaks, "Jalapeno Steak (Chicken)", 1100, 905);
  add(steaks, "Jalapeno Steak (Beef)", 1600, 1438);
  add(steaks, "Rib Eye Steak (Chicken)", 1100, 1435);
  add(steaks, "Rib Eye Steak (Beef)", 1600, 0);

  add("Sea Food", "Tarragon Fish", 1600, 1255);

  const pasta = "Pasta";
  add(pasta, "Alfredo Pasta", 800, 494);
  add(pasta, "Spicy Fettuccine", 800, 661);

  const pizza = "Pizza";
  const pizzaTypes = [
    "Kaytlee Special Pizza",
    "Malai Boti Pizza",
    "Chicken Fajita Pizza",
    "Chicken Tikka Pizza",
    "Supreme Pizza",
    "BBQ Pizza",
    "Chicken Pizza Paratha",
  ];
  for (const p of pizzaTypes) {
    add(pizza, `${p} (Small)`, 600, 483);
    add(pizza, `${p} (Medium)`, 850, 704);
    add(pizza, `${p} (Large)`, 1400, 1048);
  }

  const shawarma = "Shawarma";
  add(shawarma, "Kaytlee Special Shawarma", 400, 282);
  add(shawarma, "Chicken Shawarma", 300, 175);
  add(shawarma, "Zinger Shawarma", 350, 212);
  add(shawarma, "Chicken Cheez Shawarma", 380, 290);
  add(shawarma, "Paratha Roll", 350, 280);

  const burger = "Burger / Sandwich";
  add(burger, "Kaytlee Special Burger", 350, 252);
  add(burger, "Chicken Patty Burger", 300, 218);
  add(burger, "Chicken Cheese Burger", 300, 258);
  add(burger, "Zinger Burger", 300, 225);
  add(burger, "Zinger Cheese Burger", 350, 235);
  add(burger, "Chicken Tikka Burger", 300, 195);
  add(burger, "Grill Sandwich", 400, 346);
  add(burger, "Club Sandwich", 450, 345);

  const fries = "French Fries";
  add(fries, "Plain Fries (Small)", 150, 98);
  add(fries, "Plain Fries (Large)", 250, 193);
  add(fries, "Masala Fries (Small)", 150, 98);
  add(fries, "Masala Fries (Large)", 260, 193);
  add(fries, "Garlic Mayo Fries (Small)", 250, 165);
  add(fries, "Garlic Mayo Fries (Large)", 350, 247);

  const shakes = "Shakes";
  add(shakes, "Fruit Shake (Seasonal)", 250, 69);
  add(shakes, "Oreo Shake", 300, 189);
  add(shakes, "Chocolate Shake", 300, 218);
  add(shakes, "Strawberry Shake", 300, 69);
  add(shakes, "Ice Cream Shake", 300, 238);

  const bev = "Beverages";
  add(bev, "Mint Margarita", 200, 79);
  add(bev, "Lemonade", 200, 90);
  add(bev, "Cardamom Lemonade", 200, 115);
  add(bev, "Cold Coffee", 250, 218);
  add(bev, "Soft Drink (Tin)", 150, 105);
  add(bev, "Mineral Water", 70, 60);

  const hot = "Hot";
  add(hot, "Cappuccino", 350, 148);
  add(hot, "Latte", 350, 0);
  add(hot, "Cardamom Tea", 150, 108);
  add(hot, "Coffee (Nescafe)", 170, 0);
  add(hot, "Green Tea", 60, 46);

  const dessert = "Dessert";
  add(dessert, "Ice Cream (Single)", 100, 70);
  add(dessert, "Ice Cream (Double)", 210, 145);
  add(dessert, "Gulab Jaman (Single)", 90, 50);
  add(dessert, "Gulab Jaman (Double)", 190, 100);
  add(dessert, "Kheer (Single)", 210, 130);

  const spec1 = "Special Addition I";
  add(spec1, "Crown Crust Pizza (Medium)", 1500, 1064);
  add(spec1, "Crown Crust Pizza (Large)", 2100, 1481);
  add(spec1, "Kabab Crust Pizza (Medium)", 1500, 1064);
  add(spec1, "Kabab Crust Pizza (Large)", 2100, 1481);
  add(spec1, "Kababish Pizza (Medium)", 1500, 1064);
  add(spec1, "Kababish Pizza (Large)", 2100, 1481);

  const spec2 = "Special Addition II";
  add(spec2, "Stuffed Chicken with Rice", 1250, 888);
  add(spec2, "Loaded Fries", 700, 580);
  add(spec2, "Oven Baked Pasta", 950, 621);
  add(spec2, "Molten Lava with Ice Cream", 350, 281);

  const retail = "Retail Drinks";
  add(retail, "Cold Drink 1 Litre", 170, 155);
  add(retail, "Cold Drink 500ml", 150, 100);
  add(retail, "Cold Drink 1.5 Litre", 220, 200);
  add(retail, "Cold Drink Tin", 150, 100);
  add(retail, "Juice Nestle", 70, 65);
  add(retail, "Ice Cream (Retail)", 100, 80);

  const deals = "Deals";
  add(deals, "Deal-1 (2 Zinger Burgers + Cold Drink 500ml)", 700, 560);
  add(deals, "Deal-2 (1 Zinger + Small Pizza + Cold Drink 500ml)", 1000, 818);
  add(deals, "Deal-3 (2 Zinger + Medium Pizza + Cold Drink 1L)", 1550, 1314);
  add(deals, "Deal-4 (6 Zinger Burgers + Cold Drink 1.5L)", 1700, 1550);
  add(deals, "Deal-5 (Large Pizza + 4 Zinger + Cold Drink 1.5L)", 2500, 2148);

  const platter = "Platter";
  add(platter, "Platter-1 (3-4 Persons)", 3600, 3349);
  add(platter, "Platter-2 (5-6 Persons)", 5000, 4561);

  return rows.map((r) => ({
    name: r.name,
    category: r.category,
    price_civilian: r.price,
    price_military: computeMilitaryPrice(r.price),
    messing: r.messing,
    sort_order: r.sort,
  }));
}
