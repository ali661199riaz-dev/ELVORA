// ---------------------------------------------------------------
// Product catalogue used by seed.js and upgrade-catalog.js
//
// 9 categories -> product types -> real brands and models, like a real
// marketplace: every iPhone from the X to the 16 Pro Max, every MacBook, all the
// popular Samsung / Infinix / Tecno / Xiaomi phones, and so on.
// Each product type is sold by its own specialist stores (seller accounts).
// Photos live in frontend/public/images/products/<photo>.jpg (-2, -3 = more angles).
// Models of the same family share a family photo. Prices are in Pakistani Rupees.
// ---------------------------------------------------------------
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const int = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

const COLORS = ["Black", "White", "Blue", "Red", "Green", "Grey", "Navy", "Beige"];
const SIZES = ["S", "M", "L", "XL"];

// M(brand, defaultPhoto, [[model name, min price, max price, photo?], ...]) -> list of models
const M = (brand, photo, rows) => rows.map(([name, min, max, ph]) => ({ brand, name, price: [min, max], photo: ph || photo }));
// Same, but each row's name is "Brand|Model" (for lists that mix brands or authors)
const MB = (photo, rows) => M("", photo, rows).map((x) => ({ ...x, brand: x.name.split("|")[0], name: x.name.split("|")[1] }));

const IP = "iphone-13-pro"; // modern iPhone photo
const IPX = "iphone-x"; // older notch iPhone photo

const CATALOG = [
  // =================================================================== ELECTRONICS
  {
    category: "Electronics",
    sellers: [1, 6],
    types: [
      {
        type: "Smartphone", key: "smartphone", step: 500, sellers: [15, 1, 6],
        models: [
          ...M("Apple", IP, [
            ["iPhone 16 Pro Max", 470000, 560000], ["iPhone 16 Pro", 410000, 470000], ["iPhone 16 Plus", 340000, 380000], ["iPhone 16", 300000, 340000],
            ["iPhone 15 Pro Max", 400000, 460000], ["iPhone 15 Pro", 350000, 400000], ["iPhone 15 Plus", 290000, 320000], ["iPhone 15", 255000, 290000],
            ["iPhone 14 Pro Max", 330000, 380000], ["iPhone 14 Pro", 290000, 330000], ["iPhone 14 Plus", 230000, 260000], ["iPhone 14", 210000, 240000],
            ["iPhone 13 Pro Max", 250000, 290000], ["iPhone 13 Pro", 215000, 250000], ["iPhone 13", 175000, 205000], ["iPhone 13 mini", 150000, 175000],
            ["iPhone 12 Pro Max", 195000, 225000], ["iPhone 12 Pro", 170000, 195000], ["iPhone 12", 135000, 160000], ["iPhone 12 mini", 110000, 130000],
            ["iPhone 11 Pro Max", 140000, 165000, IPX], ["iPhone 11 Pro", 120000, 140000, IPX], ["iPhone 11", 95000, 115000, IPX],
            ["iPhone SE (3rd Gen)", 90000, 110000, IPX], ["iPhone XS Max", 85000, 100000, IPX], ["iPhone XS", 75000, 90000, IPX], ["iPhone XR", 70000, 85000, IPX], ["iPhone X", 65000, 80000, IPX],
          ]),
          ...M("Samsung", "samsung-galaxy-s10", [
            ["Galaxy S24 Ultra", 380000, 440000], ["Galaxy S24+", 300000, 340000], ["Galaxy S24", 250000, 285000], ["Galaxy S24 FE", 175000, 200000],
            ["Galaxy S23 Ultra", 300000, 350000], ["Galaxy S23+", 240000, 270000], ["Galaxy S23", 200000, 230000], ["Galaxy S23 FE", 140000, 165000],
            ["Galaxy S22 Ultra", 220000, 260000], ["Galaxy S22", 150000, 175000], ["Galaxy S21 FE", 105000, 125000],
            ["Galaxy Z Fold 6", 520000, 600000], ["Galaxy Z Flip 6", 330000, 380000], ["Galaxy Z Fold 5", 420000, 480000], ["Galaxy Z Flip 5", 260000, 300000],
            ["Galaxy Note 20 Ultra", 160000, 190000], ["Galaxy S10+", 85000, 100000], ["Galaxy S10", 68000, 92000],
            ["Galaxy A55 5G", 125000, 140000, "samsung-galaxy-s8"], ["Galaxy A35 5G", 95000, 110000, "samsung-galaxy-s8"], ["Galaxy A25", 70000, 80000, "samsung-galaxy-s8"],
            ["Galaxy A15", 48000, 56000, "samsung-galaxy-s8"], ["Galaxy A05s", 33000, 38000, "samsung-galaxy-s8"], ["Galaxy M55", 105000, 118000, "samsung-galaxy-s8"], ["Galaxy S8", 42000, 58000, "samsung-galaxy-s8"],
          ]),
          ...M("Xiaomi", "smartphone", [
            ["Xiaomi 14 Ultra", 330000, 380000], ["Xiaomi 14", 220000, 250000], ["Redmi Note 13 Pro+", 105000, 120000], ["Redmi Note 13 Pro", 82000, 95000],
            ["Redmi Note 13", 58000, 66000], ["Redmi 13C", 34000, 39000], ["Redmi A3", 23000, 27000], ["Poco X6 Pro", 95000, 108000], ["Poco F6", 125000, 140000],
          ]),
          ...M("Infinix", "smartphone", [["Note 40 Pro", 68000, 76000], ["Note 40", 52000, 58000], ["Zero 30", 88000, 98000], ["Hot 40 Pro", 42000, 47000], ["Hot 40i", 33000, 37000], ["Smart 8", 23000, 26000], ["GT 20 Pro", 85000, 95000]]),
          ...M("Tecno", "smartphone", [["Camon 30 Pro", 78000, 88000], ["Camon 30", 62000, 70000], ["Spark 20 Pro+", 52000, 58000], ["Spark 20", 37000, 42000], ["Pova 6 Pro", 65000, 72000], ["Phantom V Flip", 135000, 150000]]),
          ...M("Oppo", "oppo-f19-pro-plus", [
            ["Reno 12 Pro", 140000, 155000], ["Reno 12", 115000, 128000], ["Reno 11 F", 90000, 100000], ["F25 Pro", 85000, 95000], ["F19 Pro Plus", 52000, 69000],
            ["A78", 62000, 70000, "oppo-a57"], ["A58", 48000, 55000, "oppo-a57"], ["A38", 38000, 43000, "oppo-a57"], ["A18", 30000, 34000, "oppo-a57"], ["A57", 34000, 44000, "oppo-a57"],
          ]),
          ...M("Vivo", "vivo-v9", [
            ["X100 Pro", 290000, 330000, "vivo-x21"], ["V40", 135000, 150000], ["V30", 120000, 135000], ["V29e", 90000, 100000], ["Y100", 70000, 78000, "vivo-s1"],
            ["Y36", 55000, 62000, "vivo-s1"], ["Y17s", 33000, 38000, "vivo-s1"], ["X21", 55000, 72000, "vivo-x21"], ["V9", 36000, 46000], ["S1", 39000, 49000, "vivo-s1"],
          ]),
          ...M("Realme", "realme-xt", [
            ["12 Pro+ 5G", 115000, 128000], ["12 Pro 5G", 95000, 105000], ["12", 68000, 75000], ["11 Pro", 85000, 95000], ["XT", 45000, 56000],
            ["C67", 46000, 52000, "realme-c35"], ["C55", 42000, 47000, "realme-c35"], ["Note 50", 26000, 30000, "realme-c35"], ["C35", 29000, 37000, "realme-c35"],
          ]),
          ...M("Google", "smartphone", [["Pixel 9 Pro", 290000, 330000], ["Pixel 8 Pro", 210000, 240000], ["Pixel 8", 150000, 175000], ["Pixel 7a", 95000, 110000]]),
          ...M("OnePlus", "smartphone", [["12", 230000, 260000], ["12R", 160000, 180000], ["Nord CE 4", 95000, 108000], ["Nord N30", 75000, 85000]]),
          ...M("Honor", "smartphone", [["Magic 6 Pro", 280000, 310000], ["X9b", 85000, 95000], ["X8b", 62000, 70000], ["X7b", 45000, 52000]]),
          ...M("Nokia", "smartphone", [["G42 5G", 45000, 52000], ["C32", 27000, 31000]]),
        ],
        title: (x, a) => (x.brand === "Apple" ? "Apple " + x.name + " (" + a.storage + ")" : x.brand + " " + x.name + " (" + a.ram + " / " + a.storage + ")"),
        attrs: (x) => ({
          ...(x.brand === "Apple" ? {} : { ram: pick(["4GB", "6GB", "8GB", "12GB"]) }),
          storage: pick(x.brand === "Apple" ? ["128GB", "256GB", "512GB"] : ["64GB", "128GB", "256GB"]),
          color: pick(["Black", "Silver", "Blue", "Gold", "Natural Titanium", "Green"]),
          pta: pick(["PTA approved", "PTA approved", "Non-PTA (JV)"]),
          warranty: "1 year official warranty",
        }),
      },
      {
        type: "Tablet", key: "tablet", step: 500, sellers: [15, 1],
        models: [
          ...M("Apple", "ipad-mini-2021", [
            ["iPad Pro 13-inch (M4)", 420000, 480000], ["iPad Pro 11-inch (M4)", 330000, 380000], ["iPad Pro 12.9-inch (M2)", 340000, 390000], ["iPad Air 13-inch (M2)", 260000, 295000],
            ["iPad Air 11-inch (M2)", 205000, 235000], ["iPad Air (5th Gen)", 165000, 190000], ["iPad (10th Gen)", 125000, 145000], ["iPad (9th Gen)", 95000, 110000], ["iPad mini (6th Gen) Starlight", 135000, 165000],
          ]),
          ...M("Samsung", "galaxy-tab-s8-plus", [
            ["Galaxy Tab S9 Ultra", 330000, 380000], ["Galaxy Tab S9+", 260000, 295000], ["Galaxy Tab S9", 210000, 240000], ["Galaxy Tab S9 FE", 120000, 138000],
            ["Galaxy Tab S8 Plus", 175000, 210000], ["Galaxy Tab A9+", 62000, 72000, "galaxy-tab-white"], ["Galaxy Tab A9", 42000, 48000, "galaxy-tab-white"], ["Galaxy Tab A8", 52000, 60000, "galaxy-tab-white"],
          ]),
          ...M("Xiaomi", "galaxy-tab-white", [["Pad 6", 95000, 108000], ["Redmi Pad SE", 52000, 59000]]),
          ...M("Lenovo", "galaxy-tab-white", [["Tab M10 Plus (3rd Gen)", 48000, 55000], ["Tab P12", 85000, 96000]]),
        ],
        title: (x, a) => x.brand + " " + x.name + " " + a.storage + " " + a.connectivity,
        attrs: () => ({ storage: pick(["64GB", "128GB", "256GB"]), connectivity: pick(["Wi-Fi", "Wi-Fi + Cellular"]), warranty: "1 year warranty" }),
      },
      {
        type: "Laptop", key: "laptop", step: 1000, sellers: [16, 6, 1],
        models: [
          ...M("Apple", "macbook-pro-14", [
            ["MacBook Air 13-inch M1", 215000, 245000, "laptop"], ["MacBook Air 13-inch M2", 265000, 300000, "laptop"], ["MacBook Air 15-inch M2", 320000, 355000, "laptop"],
            ["MacBook Air 13-inch M3", 315000, 350000, "laptop"], ["MacBook Air 15-inch M3", 370000, 410000, "laptop"],
            ["MacBook Pro 13-inch M2", 330000, 370000], ["MacBook Pro 14-inch M3", 450000, 500000], ["MacBook Pro 14-inch M3 Pro", 560000, 630000],
            ["MacBook Pro 16-inch M3 Pro", 680000, 760000], ["MacBook Pro 16-inch M3 Max", 950000, 1080000], ["MacBook Pro 14-inch M4", 480000, 540000], ["MacBook Pro 14-inch M4 Pro", 620000, 690000],
          ]),
          ...M("Dell", "laptop", [
            ["XPS 13 9340", 330000, 380000, "dell-xps-13"], ["XPS 15 9530", 450000, 520000, "dell-xps-13"], ["XPS 13 9300", 265000, 320000, "dell-xps-13"], ["Inspiron 15 3520", 140000, 170000],
            ["Inspiron 14 5430", 185000, 215000], ["Latitude 5440", 210000, 250000], ["Latitude 7440", 290000, 340000], ["Vostro 3520", 125000, 150000], ["G15 5530 Gaming", 290000, 340000],
          ]),
          ...M("HP", "laptop", [
            ["Pavilion 15", 165000, 195000], ["Pavilion x360 14", 190000, 220000], ["Victus 15 Gaming", 230000, 270000], ["Omen 16 Gaming", 380000, 440000], ["EliteBook 840 G10", 300000, 350000],
            ["ProBook 450 G10", 190000, 225000], ["Envy x360 15", 260000, 300000], ["Spectre x360 14", 420000, 480000], ["250 G9", 105000, 125000], ["15s-fq5000", 120000, 140000],
          ]),
          ...M("Lenovo", "laptop", [
            ["ThinkPad X1 Carbon Gen 11", 420000, 490000], ["ThinkPad E14 Gen 5", 175000, 205000], ["ThinkPad T14 Gen 4", 260000, 300000], ["ThinkBook 15 G4", 150000, 175000],
            ["IdeaPad Slim 3", 120000, 145000], ["IdeaPad Slim 5", 175000, 205000], ["Legion 5 Pro", 360000, 420000], ["LOQ 15 Gaming", 235000, 270000],
            ["Yoga Slim 7", 250000, 290000, "lenovo-yoga-920"], ["Yoga 920", 175000, 225000, "lenovo-yoga-920"],
          ]),
          ...M("Asus", "laptop", [
            ["Zenbook Pro Duo", 390000, 480000, "asus-zenbook-pro-duo"], ["Zenbook 14 OLED", 230000, 265000, "asus-zenbook-pro-duo"], ["Vivobook 15", 120000, 145000], ["Vivobook S15 OLED", 190000, 220000],
            ["ROG Strix G16", 420000, 490000], ["ROG Zephyrus G14", 480000, 550000], ["TUF Gaming F15", 230000, 270000], ["TUF Gaming A15", 240000, 280000],
          ]),
          ...M("Acer", "laptop", [["Aspire 3", 105000, 125000], ["Aspire 5", 145000, 170000], ["Aspire 7 Gaming", 195000, 225000], ["Nitro 5 Gaming", 230000, 270000], ["Swift Go 14", 210000, 245000], ["Predator Helios Neo 16", 390000, 450000]]),
          ...M("Huawei", "huawei-matebook-x-pro", [["MateBook X Pro", 285000, 340000], ["MateBook D15", 140000, 165000], ["MateBook D14", 135000, 158000], ["MateBook 14", 190000, 220000]]),
          ...M("MSI", "laptop", [["Katana 15 Gaming", 280000, 320000], ["Modern 14", 125000, 145000], ["Thin GF63", 210000, 240000]]),
          ...M("Microsoft", "laptop", [["Surface Laptop 5", 290000, 340000], ["Surface Pro 9", 300000, 350000]]),
        ],
        title: (x, a) => (x.brand === "Apple" ? "Apple " + x.name + " (" + a.ram + " / " + a.storage + ")" : x.brand + " " + x.name + " " + a.processor + " (" + a.ram + " / " + a.storage + ")"),
        attrs: (x) => ({
          ...(x.brand === "Apple" ? { chip: "Apple " + (x.name.match(/M\d( Pro| Max)?/) || ["M2"])[0] } : { processor: pick(["Core i5 13th Gen", "Core i7 13th Gen", "Core Ultra 7", "Ryzen 5 7535HS", "Ryzen 7 7840HS"]) }),
          ram: pick(["8GB", "16GB", "32GB"]),
          storage: pick(["256GB SSD", "512GB SSD", "1TB SSD"]),
          display: pick(["13.3 inch", "14 inch", "15.6 inch", "16 inch"]),
          warranty: "1 year",
        }),
      },
      {
        type: "Earbuds & Headphones", key: "wireless-earbuds", step: 100, sellers: [17, 1, 6],
        models: [
          ...M("Apple", "apple-airpods", [["AirPods Pro (2nd Gen) USB-C", 62000, 72000], ["AirPods 4", 42000, 49000], ["AirPods (3rd Gen)", 45000, 52000], ["AirPods (2nd Gen)", 32000, 42000], ["AirPods Max", 135000, 160000, "airpods-max"]]),
          ...M("Samsung", "wireless-earbuds", [["Galaxy Buds3 Pro", 58000, 66000], ["Galaxy Buds2 Pro", 42000, 49000], ["Galaxy Buds FE", 18000, 22000]]),
          ...M("Sony", "wireless-earbuds", [["WF-1000XM5", 72000, 82000], ["WH-1000XM5 Headphones", 98000, 112000, "airpods-max"], ["WF-C700N", 28000, 33000]]),
          ...M("JBL", "wireless-earbuds", [["Tune 230NC TWS", 19000, 23000], ["Wave Beam", 12000, 14500], ["Tune 520BT Headphones", 13000, 16000, "airpods-max"]]),
          ...M("Beats", "beats-flex", [["Flex Wireless Earphones", 14000, 19000], ["Studio Buds+", 45000, 52000, "wireless-earbuds"], ["Solo 4 Headphones", 62000, 72000, "airpods-max"]]),
          ...M("Audionic", "wireless-earbuds", [["Airbud 550", 3500, 5500], ["Airbud 625", 5200, 6800], ["Blue Beats B-747", 4500, 6000]]),
          ...M("Ronin", "wireless-earbuds", [["R-520 True Wireless Earbuds", 2800, 4500], ["R-190 Earbuds", 3200, 4600]]),
          ...M("Lenovo", "wireless-earbuds", [["LP40 Pro", 2400, 3500], ["XT80", 3600, 4800]]),
          ...M("QCY", "wireless-earbuds", [["T13 ANC", 4200, 5600], ["HT05 MeloBuds", 6500, 7800]]),
          ...M("Haylou", "wireless-earbuds", [["GT7", 4500, 5800], ["X1 2023", 4800, 6200]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ battery: pick(["20 hours", "24 hours", "30 hours", "40 hours"]), noiseCancelling: pick(["Yes", "No"]), warranty: pick(["6 months", "1 year"]) }),
      },
      {
        type: "Smart Watch", key: "smart-watch", step: 500, sellers: [17, 1],
        models: [
          ...M("Apple", "apple-watch-series-4", [["Watch Ultra 2", 230000, 265000], ["Watch Series 10", 125000, 145000], ["Watch Series 9", 110000, 128000], ["Watch SE (2nd Gen)", 72000, 85000], ["Watch Series 4 (Gold)", 62000, 78000]]),
          ...M("Samsung", "smart-watch", [["Galaxy Watch 7", 72000, 82000], ["Galaxy Watch 6 Classic", 85000, 98000], ["Galaxy Watch 6", 62000, 72000], ["Galaxy Fit3", 15000, 18000]]),
          ...M("Huawei", "smart-watch", [["Watch GT 4", 58000, 66000], ["Watch Fit 3", 28000, 33000], ["Band 9", 11000, 13500]]),
          ...M("Xiaomi", "smart-watch", [["Smart Band 9", 9500, 11500], ["Redmi Watch 4", 18000, 21000], ["Watch S3", 38000, 44000]]),
          ...M("Amazfit", "smart-watch", [["GTR 4", 42000, 48000], ["GTS 4 Mini", 22000, 26000], ["Bip 5", 18000, 21000]]),
          ...M("Zero Lifestyle", "smart-watch", [["Pulse Smart Watch", 7500, 12000], ["Luna Smart Watch", 9500, 13000]]),
          ...M("Ronin", "smart-watch", [["R-09 Smart Watch", 5500, 8500], ["R-011 Smart Watch", 6500, 9500]]),
          ...M("Haylou", "smart-watch", [["Solar Plus RT3", 8500, 10500], ["RS4 Plus", 9500, 11500]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ display: pick(["1.4 inch", "1.7 inch", "1.9 inch", "2.0 inch"]), waterResistant: "Yes", warranty: "1 year" }),
      },
      {
        type: "Bluetooth Speaker", key: "bluetooth-speaker", step: 100, sellers: [17, 6],
        models: [
          ...M("JBL", "bluetooth-speaker", [["Flip 6", 32000, 38000], ["Charge 5", 45000, 52000], ["Go 3", 11000, 13500], ["Clip 4", 16000, 19000], ["PartyBox 110", 120000, 140000]]),
          ...M("Sony", "bluetooth-speaker", [["SRS-XB13", 15000, 18000], ["SRS-XE200", 32000, 37000], ["ULT Field 1", 38000, 44000]]),
          ...M("Anker", "bluetooth-speaker", [["Soundcore 2", 12000, 14500], ["Soundcore Motion 300", 22000, 26000]]),
          ...M("Marshall", "bluetooth-speaker", [["Emberton II", 52000, 60000], ["Willen", 30000, 35000]]),
          ...M("Audionic", "bluetooth-speaker", [["Max 5 Bluetooth Speaker", 6500, 11000], ["Solo X5", 9000, 12500]]),
          ...M("Ronin", "bluetooth-speaker", [["R-7700 Portable Speaker", 4200, 7500]]),
          ...M("Apple", "homepod-mini", [["HomePod mini (Space Grey)", 28000, 36000], ["HomePod mini (White)", 28000, 36000]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ power: pick(["10W", "20W", "40W"]), battery: pick(["8 hours", "12 hours", "20 hours"]), color: pick(["Black", "Grey", "Blue"]) }),
      },
      {
        type: "Power Bank & Chargers", key: "power-bank", step: 100, sellers: [17, 15],
        models: [
          ...M("Anker", "power-bank", [["PowerCore 20000mAh", 9500, 11500], ["PowerCore 10000mAh", 6000, 7500], ["Nano 30W USB-C Charger", 6500, 7800, "iphone-charger"]]),
          ...M("Baseus", "power-bank", [["Bipow 20000mAh 20W", 6500, 7900], ["65W GaN Fast Charger", 8500, 10500, "iphone-charger"]]),
          ...M("Samsung", "iphone-charger", [["25W Super Fast Charger", 4500, 5800], ["45W Super Fast Charger", 7500, 8900], ["Battery Pack 10000mAh", 7000, 8500, "power-bank"]]),
          ...M("Xiaomi", "power-bank", [["Redmi Power Bank 20000mAh", 5200, 6200], ["Mi 33W Charger", 3500, 4500, "iphone-charger"]]),
          ...M("Audionic", "power-bank", [["PB-20 Power Bank 20000mAh", 4500, 6500]]),
          ...M("Romoss", "power-bank", [["Sense 8 Power Bank 30000mAh", 5500, 7800], ["PAC20 Power Bank 20000mAh", 4800, 6200]]),
          ...M("Apple", "iphone-charger", [["MagSafe Battery Pack", 24000, 29000, "magsafe-battery-pack"], ["20W USB-C Power Adapter", 5200, 6900], ["35W Dual USB-C Power Adapter", 14000, 17000], ["MagSafe Charger", 12000, 15000, "magsafe-battery-pack"]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ ports: pick(["1", "2", "3"]), fastCharging: "Yes", warranty: "6 months" }),
      },
    ],
  },
  // =================================================================== CLOTHING
  {
    category: "Clothing",
    sellers: [2, 7],
    types: [
      {
        type: "Men's Shirt", key: "mens-tshirt", step: 50, sizes: SIZES, sellers: [2, 7],
        models: [
          ...M("Outfitters", "blue-black-check-shirt", [["Blue & Black Check Shirt", 2800, 4200], ["Oxford Button-Down Shirt", 3500, 4800, "men-check-shirt"], ["Graphic Crew Neck T-Shirt", 1800, 2600, "mens-tshirt"]]),
          ...M("Breakout", "man-plaid-shirt", [["Men's Plaid Shirt", 2500, 3900], ["Basic Polo Shirt", 1900, 2800, "mens-tshirt"]]),
          ...M("Cougar", "man-short-sleeve-shirt", [["Short Sleeve Casual Shirt", 2200, 3400], ["Linen Resort Shirt", 3200, 4500]]),
          ...M("Edenrobe", "men-check-shirt", [["Men's Check Shirt", 2600, 3800], ["Formal Cotton Shirt", 3200, 4600]]),
          ...M("Charcoal", "men-check-shirt", [["Slim Fit Formal Shirt", 4200, 5900], ["Textured Casual Shirt", 3800, 5200, "man-plaid-shirt"]]),
          ...M("Engine", "mens-tshirt", [["Printed T-Shirt", 1500, 2300], ["Henley T-Shirt", 1900, 2600]]),
          ...M("Diners", "man-short-sleeve-shirt", [["Casual Half Sleeve Shirt", 2800, 3900], ["Smart Polo Shirt", 2900, 3800, "mens-tshirt"]]),
          ...M("Levi's", "blue-black-check-shirt", [["Classic Western Denim Shirt", 7500, 9800], ["Housemark Logo T-Shirt", 3900, 5200, "mens-tshirt"]]),
          ...M("Basics", "mens-tshirt", [["Cotton Crew Neck T-Shirt", 900, 1600], ["V-Neck T-Shirt (Pack of 2)", 1700, 2400]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ fabric: pick(["Cotton", "Cotton blend", "Linen"]), fit: pick(["Regular fit", "Slim fit"]) }),
      },
      {
        type: "Jeans", key: "denim-jeans", step: 50, sizes: ["30", "32", "34", "36"], sellers: [2, 7],
        models: MB("denim-jeans", [
          ["Levi's|501 Original Fit Jeans", 9500, 12500], ["Levi's|511 Slim Fit Jeans", 8500, 11000], ["Levi's|505 Regular Fit Jeans", 8000, 10500],
          ["Wrangler|Texas Stretch Jeans", 6500, 8500], ["Lee|Brooklyn Straight Jeans", 6200, 8200], ["Outfitters|Skinny Fit Jeans", 3900, 5600],
          ["Outfitters|Straight Fit Denim", 3900, 5600], ["Breakout|Relaxed Fit Jeans", 3500, 5200], ["Diners|Slim Fit Jeans", 3900, 5400], ["Engine|Ripped Denim", 3200, 4600],
        ]),
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ fabric: "Denim", wash: pick(["Light blue", "Dark blue", "Black"]) }),
      },
      {
        type: "Hoodie & Sweatshirt", key: "hoodie", step: 50, sizes: SIZES, sellers: [2, 7],
        models: [
          ...M("Nike", "hoodie", [["Sportswear Club Fleece Hoodie", 14000, 17500], ["Tech Fleece Full-Zip Hoodie", 26000, 32000]]),
          ...M("Adidas", "hoodie", [["Essentials 3-Stripes Hoodie", 12500, 15500], ["Trefoil Crew Sweatshirt", 11000, 13500]]),
          ...M("Puma", "hoodie", [["Essentials Big Logo Hoodie", 9500, 12000]]),
          ...M("Outfitters", "hoodie", [["Fleece Pullover Hoodie", 3900, 5900], ["Varsity Sweatshirt", 3500, 4900]]),
          ...M("Cougar", "hoodie", [["Zip-Up Hoodie", 3500, 5200]]),
          ...M("Breakout", "hoodie", [["Oversized Hoodie", 3200, 4800]]),
          ...M("Engine", "hoodie", [["Graphic Hoodie", 2900, 4200]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ fabric: "Fleece" }),
      },
      {
        type: "Sneakers", key: "running-shoes", step: 100, sizes: ["40", "41", "42", "43", "44"], sellers: [18, 2],
        models: [
          ...M("Nike", "running-shoes", [
            ["Air Jordan 1 (Red & Black)", 38000, 52000, "nike-air-jordan-1"], ["Air Jordan 1 Low", 32000, 42000, "nike-air-jordan-1"], ["Air Force 1 '07", 28000, 34000],
            ["Air Max 270", 34000, 42000], ["Dunk Low Retro", 30000, 38000, "nike-air-jordan-1"], ["Pegasus 41 Running", 33000, 39000], ["Revolution 7", 15000, 18500],
          ]),
          ...M("Adidas", "running-shoes", [["Ultraboost Light", 42000, 52000], ["Samba OG", 28000, 34000], ["Stan Smith", 24000, 29000], ["Forum Low", 26000, 31000], ["Runfalcon 3.0", 13000, 16000]]),
          ...M("Puma", "puma-future-rider", [["Future Rider Trainers", 18000, 26000], ["Suede Classic", 17000, 21000], ["RS-X", 22000, 27000], ["Smash v2", 11000, 14000]]),
          ...M("New Balance", "running-shoes", [["550", 32000, 39000], ["574 Core", 26000, 31000]]),
          ...M("Off-White", "off-white-sneakers", [["Sports Sneakers (White & Red)", 42000, 65000], ["Out Of Office Sneakers", 70000, 85000]]),
          ...M("Skechers", "running-shoes", [["Go Walk 7", 16000, 19500], ["Arch Fit", 19000, 23000]]),
          ...M("Servis", "running-shoes", [["Cheetah Running Shoes", 4500, 7500], ["Calza Sneakers", 3900, 5600]]),
          ...M("Bata", "running-shoes", [["Power Sports Shoes", 5500, 7900], ["North Star Sneakers", 4900, 6900]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ sole: pick(["Foam", "Rubber"]) }),
      },
      {
        type: "Women's Shoes", key: "womens-shoes", step: 100, sizes: ["36", "37", "38", "39", "40"], sellers: [18, 7],
        models: [
          ...M("Stylo", "golden-shoes-woman", [["Golden Party Shoes", 4500, 6900], ["Embellished Khussa", 3200, 4800, "black-brown-slipper"], ["Block Heel Sandals", 3900, 5600, "calvin-klein-heel-shoes"]]),
          ...M("Metro", "red-shoes", [["Red Comfort Shoes", 3800, 5600], ["Pointed Pumps", 4500, 6500, "calvin-klein-heel-shoes"], ["Fancy Wedges", 4200, 5900, "golden-shoes-woman"]]),
          ...M("Borjan", "black-brown-slipper", [["Black & Brown Slipper", 1800, 2900], ["Casual Flats", 2600, 3800, "red-shoes"]]),
          ...M("Bata", "red-shoes", [["Comfit Ballerina", 2900, 4200], ["Marie Claire Heels", 4500, 6200, "calvin-klein-heel-shoes"]]),
          ...M("Charles & Keith", "calvin-klein-heel-shoes", [["Slingback Pumps", 16000, 21000], ["Metallic Sandals", 14000, 18000, "golden-shoes-woman"]]),
          ...M("Calvin Klein", "calvin-klein-heel-shoes", [["Heel Shoes", 16000, 22000]]),
          ...M("Hush Puppies", "black-brown-slipper", [["Leather Slip-Ons", 7500, 9800]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ heel: pick(["Flat", "Low heel", "Block heel"]) }),
      },
      {
        type: "Lawn & Unstitched", key: "lawn-suit", step: 100, sizes: ["S", "M", "L"], sellers: [19, 7],
        models: MB("lawn-suit", [
          ["Gul Ahmed|Embroidered Lawn Suit", 6500, 12500], ["Gul Ahmed|Summer Printed Lawn", 4500, 7500], ["Khaadi|Printed Lawn Suit", 5500, 9800], ["Khaadi|Khaddar Winter Suit", 6500, 9500],
          ["Alkaram|Festive Lawn Collection", 7500, 14500], ["Sapphire|Day to Day Lawn", 5900, 8900], ["Sapphire|Embroidered Chiffon Suit", 12000, 18500], ["Nishat Linen|Printed Cambric Suit", 5200, 7800],
          ["Maria.B|M.Prints Lawn", 9500, 14500], ["Maria.B|Luxury Embroidered Lawn", 22000, 32000], ["Sana Safinaz|Muzlin Lawn Collection", 12500, 18500], ["Bonanza Satrangi|Printed Lawn Suit", 5500, 8500],
          ["Limelight|Printed Lawn Shirt", 3200, 4900], ["Zellbury|Value Lawn Suit", 3500, 5200], ["Baroque|Embroidered Swiss Lawn", 16000, 24000],
        ]),
        title: (x, a) => x.brand + " " + a.pieces + " " + x.name,
        attrs: () => ({ pieces: pick(["2 Piece", "3 Piece"]), fabric: pick(["Lawn", "Cambric", "Khaddar"]) }),
      },
      {
        type: "Kurta & Shalwar Kameez", key: "kurta", step: 50, sizes: SIZES, sellers: [19, 2],
        models: MB("kurta", [
          ["J.|Embroidered Cotton Kurta", 4500, 7900], ["J.|Wash & Wear Shalwar Kameez", 5500, 8500], ["Edenrobe|Classic Linen Kurta", 3500, 5800], ["Edenrobe|Boski Shalwar Kameez", 6500, 9500],
          ["Bonanza Satrangi|Casual Kurta", 2900, 4600], ["Amir Adnan|Premium Cotton Kurta", 9500, 14500], ["Charcoal|Slim Fit Kurta", 4900, 6900], ["Gul Ahmed Ideas|Men's Kameez Shalwar", 4500, 6800],
          ["Uniworth|Wash & Wear Kurta", 4200, 6200], ["Diners|Embroidered Kurta Pajama", 5500, 7900],
        ]),
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ fabric: pick(["Cotton", "Linen", "Wash & Wear"]) }),
      },
    ],
  },
  // =================================================================== HOME
  {
    category: "Home",
    sellers: [3, 8],
    types: [
      {
        type: "Kitchen Appliance", key: "kitchen-appliance", step: 500, sellers: [20, 8, 3],
        models: [
          ...M("Dawlance", "microwave-oven", [["Microwave Oven 20L", 24000, 32000], ["Grilling Microwave 30L", 36000, 45000], ["Air Fryer 4.5L", 22000, 28000, "air-fryer"]]),
          ...M("Haier", "microwave-oven", [["Solo Microwave 20L", 22000, 28000], ["Convection Microwave 36L", 52000, 62000]]),
          ...M("Panasonic", "microwave-oven", [["NN-ST34 Microwave 25L", 32000, 39000]]),
          ...M("Philips", "air-fryer", [["Essential Air Fryer XL", 45000, 55000], ["Airfryer 3000 Series", 32000, 39000], ["Daily Hand Blender", 8500, 10500, "hand-blender"], ["Electric Kettle 1.7L", 9500, 12000, "electric-kettle"]]),
          ...M("Westpoint", "boxed-blender", [["Juicer Blender", 7500, 11500], ["Digital Air Fryer 5L", 18000, 29000, "air-fryer"], ["Chopper & Grinder", 5500, 7500]]),
          ...M("Anex", "hand-blender", [["Hand Blender 400W", 4500, 6900], ["Electric Hot Plate", 6500, 9500, "electric-stove"], ["Electric Kettle 1.8L", 3500, 6500, "electric-kettle"], ["Juicer Blender 3-in-1", 9500, 13500, "boxed-blender"]]),
          ...M("Kenwood", "boxed-blender", [["Blend-X Fresh Blender", 14000, 18500], ["Food Processor 800W", 28000, 36000]]),
          ...M("Black+Decker", "electric-kettle", [["Cordless Kettle 1.7L", 7500, 9500], ["Hand Blender 600W", 9000, 11500, "hand-blender"]]),
          ...M("Sogo", "electric-stove", [["Induction Cooker", 9500, 13500], ["Electric Kettle 2L", 3200, 4500, "electric-kettle"]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ power: pick(["400W", "800W", "1500W", "1800W"]), warranty: pick(["1 year", "2 years"]) }),
      },
      {
        type: "Cookware", key: "cookware-set", step: 100, sellers: [8, 20],
        models: [
          ...M("Sonex", "frying-pan", [["Non-Stick Frying Pan 28cm", 3500, 5500], ["Carbon Steel Wok", 4200, 6500, "carbon-steel-wok"], ["Granite Cookware Set (7 pcs)", 14000, 26000, "cookware-set"]]),
          ...M("Prestige", "silver-pot-glass-cap", [["Stainless Steel Pot with Glass Lid", 5500, 8500], ["Pressure Cooker 7L", 9500, 13500], ["Omega Non-Stick Set", 16000, 22000, "cookware-set"]]),
          ...M("Tefal", "frying-pan", [["Ingenio Frying Pan 26cm", 9500, 12500], ["Cook & Clean Wok 28cm", 11000, 14000, "carbon-steel-wok"]]),
          ...M("Royal", "cookware-set", [["Marble Coated Cookware Set (10 pcs)", 18000, 26000], ["Stainless Steel Karahi", 4500, 6500, "carbon-steel-wok"]]),
          ...M("Happy Chef", "silver-pot-glass-cap", [["Casserole Set (3 pcs)", 4500, 6500]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ dishwasherSafe: pick(["Yes", "No"]), induction: pick(["Yes", "No"]) }),
      },
      {
        type: "Bedding", key: "bed-sheet-set", step: 100, sellers: [3, 19],
        models: MB("bed-sheet-set", [
          ["Nishat Linen|Cotton Bed Sheet Set", 4500, 8500], ["Gul Ahmed|Luxury Bed Sheet Set", 6500, 12000], ["Alkaram|Printed Bed Sheet", 3900, 6500],
          ["Sapphire|Sateen Duvet Cover Set", 9500, 14500], ["Khaadi Home|Cotton Bed Sheet", 4800, 7200], ["ChenOne|Embroidered Bed Set (8 pcs)", 14000, 22000], ["Ideas Home|Quilt Cover Set", 6500, 9800],
        ]),
        title: (x, a) => x.brand + " " + x.name + " (" + a.size + ")",
        attrs: () => ({ size: pick(["Single", "Double", "King"]), pieces: pick(["3 piece", "5 piece"]) }),
      },
      {
        type: "Lighting & Decor", key: "home-decor", step: 100, sellers: [3, 14],
        models: [
          ...M("Casa", "table-lamp", [["Modern Table Lamp", 3500, 8500], ["Classic Table Lamp", 4500, 9500, "classic-table-lamp"], ["Family Tree Photo Frame", 2200, 4200, "photo-frame"]]),
          ...M("Green Home", "plant-pot", [["Ceramic Plant Pot", 1500, 3500], ["Showpiece Plant", 2500, 5500, "showpiece-plant"], ["Hanging Planter Set", 2200, 3900]]),
          ...M("ChenOne", "classic-table-lamp", [["Crystal Table Lamp", 9500, 14500], ["Wall Clock & Frame Set", 4500, 6800, "photo-frame"]]),
          ...M("Interwood", "table-lamp", [["Floor & Table Lamp Pair", 12000, 18000], ["Artificial Olive Tree", 6500, 9500, "showpiece-plant"]]),
          ...M("Philips", "table-lamp", [["LED Desk Lamp", 4500, 6500]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ material: pick(["Ceramic", "Metal", "Wood"]) }),
      },
      {
        type: "Vacuum Cleaner", key: "vacuum-cleaner", step: 500, sellers: [20, 3],
        models: MB("vacuum-cleaner", [
          ["Philips|PowerPro Vacuum Cleaner", 28000, 42000], ["Philips|SpeedPro Cordless Vacuum", 55000, 68000], ["Anex|Cordless Vacuum Cleaner", 16000, 24000], ["Anex|Wet & Dry Vacuum", 18000, 25000],
          ["Dawlance|Bagless Vacuum 2000W", 24000, 30000], ["Panasonic|MC-CL563 Vacuum", 30000, 36000], ["Kenwood|Cyclonic Vacuum", 26000, 32000], ["Xiaomi|Robot Vacuum S10", 75000, 89000],
        ]),
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ power: pick(["1400W", "1800W", "2000W"]), capacity: pick(["1.5L", "2L"]) }),
      },
    ],
  },
  // =================================================================== BOOKS (real titles; brand = author)
  {
    category: "Books",
    sellers: [4, 9],
    types: [
      {
        type: "Novel", key: "novel", step: 10, sellers: [4, 9, 21],
        models: MB("novel", [
          ["Paulo Coelho|The Alchemist", 1200, 1900], ["Harper Lee|To Kill a Mockingbird", 1400, 2100], ["George Orwell|1984", 1100, 1800], ["George Orwell|Animal Farm", 800, 1300],
          ["Jane Austen|Pride and Prejudice", 900, 1500], ["Khaled Hosseini|The Kite Runner", 1500, 2300], ["Khaled Hosseini|A Thousand Splendid Suns", 1500, 2300],
          ["J.K. Rowling|Harry Potter and the Philosopher's Stone", 1900, 2800], ["F. Scott Fitzgerald|The Great Gatsby", 900, 1500], ["J.R.R. Tolkien|The Hobbit", 1600, 2500],
          ["Dan Brown|The Da Vinci Code", 1500, 2300], ["Alex Michaelides|The Silent Patient", 1600, 2400], ["Colleen Hoover|It Ends with Us", 1700, 2500],
          ["Umera Ahmed|Peer-e-Kamil", 1300, 2000], ["Nemrah Ahmed|Jannat Kay Pattay", 1600, 2400], ["Nemrah Ahmed|Namal", 2200, 3200], ["Bano Qudsia|Raja Gidh", 1200, 1800],
          ["Mohsin Hamid|Exit West", 1500, 2200], ["Mohammed Hanif|A Case of Exploding Mangoes", 1500, 2300],
        ]),
        attrs: () => ({ format: pick(["Paperback", "Hardcover"]), pages: int(180, 520), language: "English" }),
      },
      {
        type: "Programming & Databases", key: "programming-book", step: 50, sellers: [4, 21],
        models: MB("programming-book", [
          ["Elmasri & Navathe|Fundamentals of Database Systems", 4500, 6500], ["Silberschatz, Korth & Sudarshan|Database System Concepts", 4500, 6800],
          ["Martin Kleppmann|Designing Data-Intensive Applications", 5500, 7500], ["Shannon Bradshaw|MongoDB: The Definitive Guide", 4800, 6500],
          ["Robert C. Martin|Clean Code", 3800, 5500], ["Hunt & Thomas|The Pragmatic Programmer", 4200, 5900], ["Marijn Haverbeke|Eloquent JavaScript", 3200, 4600],
          ["Eric Matthes|Python Crash Course", 3500, 5200], ["Kathy Sierra|Head First Java", 3800, 5400], ["Thomas H. Cormen|Introduction to Algorithms", 6500, 8900],
          ["Gayle Laakmann McDowell|Cracking the Coding Interview", 4200, 5800], ["Kyle Simpson|You Don't Know JS Yet", 2800, 3900], ["Mario Casciaro|Node.js Design Patterns", 4500, 6200],
        ]),
        attrs: () => ({ format: "Paperback", pages: int(250, 900), language: "English", edition: pick(["Latest edition", "7th edition", "2nd edition"]) }),
      },
      {
        type: "Self-Help Book", key: "self-help-book", step: 10, sellers: [9, 21],
        models: MB("self-help-book", [
          ["James Clear|Atomic Habits", 1800, 2600], ["Cal Newport|Deep Work", 1600, 2300], ["Stephen R. Covey|The 7 Habits of Highly Effective People", 1500, 2200],
          ["Napoleon Hill|Think and Grow Rich", 900, 1400], ["Robert Kiyosaki|Rich Dad Poor Dad", 1200, 1800], ["Morgan Housel|The Psychology of Money", 1600, 2300],
          ["Hector Garcia|Ikigai", 1300, 1900], ["Dale Carnegie|How to Win Friends and Influence People", 1000, 1600], ["Eckhart Tolle|The Power of Now", 1400, 2000],
          ["David Goggins|Can't Hurt Me", 1900, 2700], ["Ashfaq Ahmed|Zavia", 1100, 1700], ["Brian Tracy|Eat That Frog!", 1000, 1500],
        ]),
        attrs: () => ({ format: pick(["Paperback", "Hardcover"]), pages: int(160, 400), language: "English" }),
      },
      {
        type: "Kids Book", key: "kids-story-book", step: 10, sellers: [4, 21],
        models: MB("kids-story-book", [
          ["Eric Carle|The Very Hungry Caterpillar", 1200, 1800], ["Roald Dahl|Charlie and the Chocolate Factory", 1100, 1700], ["Roald Dahl|Matilda", 1100, 1700],
          ["Julia Donaldson|The Gruffalo", 1300, 1900], ["Jeff Kinney|Diary of a Wimpy Kid", 1400, 2000], ["Maurice Sendak|Where the Wild Things Are", 1400, 2100],
          ["Antoine de Saint-Exupery|The Little Prince", 900, 1400], ["A.A. Milne|Winnie-the-Pooh", 1100, 1700], ["Ishtiaq Ahmed|Inspector Jamshed Series", 450, 800], ["Dr. Seuss|The Cat in the Hat", 1000, 1500],
        ]),
        attrs: () => ({ age: pick(["3-5 years", "6-8 years", "9-12 years"]), pages: int(24, 220), language: pick(["English", "Urdu"]) }),
      },
      {
        type: "Cookbook", key: "cookbook", step: 50, sellers: [9, 21],
        models: MB("cookbook", [
          ["Samin Nosrat|Salt, Fat, Acid, Heat", 4500, 6200], ["J. Kenji Lopez-Alt|The Food Lab", 6500, 8900], ["Jamie Oliver|Jamie's 30-Minute Meals", 3500, 4900],
          ["Yotam Ottolenghi|Plenty", 4200, 5800], ["Madhur Jaffrey|Curry Easy", 3200, 4500], ["Krish Ashok|Masala Lab", 2400, 3400], ["Mary Berry|Baking Bible", 3900, 5400], ["Mark Bittman|How to Cook Everything", 4800, 6500],
        ]),
        attrs: () => ({ format: "Hardcover", pages: int(220, 600), language: "English" }),
      },
      {
        type: "History Book", key: "history-book", step: 50, sellers: [4, 9],
        models: MB("history-book", [
          ["Yuval Noah Harari|Sapiens", 2200, 3200], ["Yuval Noah Harari|Homo Deus", 2100, 3000], ["Jared Diamond|Guns, Germs, and Steel", 2400, 3400],
          ["Peter Frankopan|The Silk Roads", 2600, 3600], ["Stanley Wolpert|Jinnah of Pakistan", 1900, 2800], ["Collins & Lapierre|Freedom at Midnight", 1800, 2600],
          ["William Dalrymple|The Anarchy", 2800, 3900], ["William Dalrymple|The Last Mughal", 2500, 3500], ["Anatol Lieven|Pakistan: A Hard Country", 2300, 3200], ["Mary Beard|SPQR", 2600, 3600],
        ]),
        attrs: () => ({ format: pick(["Paperback", "Hardcover"]), pages: int(250, 700), language: "English" }),
      },
    ],
  },
  // =================================================================== BEAUTY
  {
    category: "Beauty",
    sellers: [5, 10],
    types: [
      {
        type: "Fragrance", key: "perfume", step: 100, sellers: [22, 5, 10],
        models: [
          ...M("Dior", "perfume", [["J'adore Eau de Parfum", 36000, 48000, "dior-jadore"], ["Sauvage Eau de Toilette", 38000, 52000], ["Miss Dior Blooming Bouquet", 34000, 45000, "dior-jadore"]]),
          ...M("Chanel", "chanel-coco-noir", [["Coco Noir Eau de Parfum", 42000, 55000], ["Bleu de Chanel Eau de Parfum", 45000, 58000], ["No. 5 Eau de Parfum", 48000, 62000], ["Coco Mademoiselle", 46000, 59000]]),
          ...M("Calvin Klein", "ck-one", [["CK One Eau de Toilette", 14000, 19000], ["Eternity for Men", 16000, 21000], ["Obsession for Women", 15000, 20000]]),
          ...M("Dolce & Gabbana", "dolce-shine", [["Dolce Shine Eau de Parfum", 26000, 34000], ["Light Blue Eau de Toilette", 28000, 36000]]),
          ...M("Gucci", "gucci-bloom", [["Bloom Eau de Parfum", 32000, 42000], ["Guilty Pour Homme", 30000, 40000, "perfume"]]),
          ...M("Versace", "perfume", [["Eros Eau de Toilette", 24000, 32000], ["Bright Crystal", 22000, 29000]]),
          ...M("Giorgio Armani", "perfume", [["Acqua di Gio", 30000, 39000], ["Stronger With You", 28000, 36000]]),
          ...M("Yves Saint Laurent", "perfume", [["Libre Eau de Parfum", 36000, 46000], ["Y Eau de Parfum", 34000, 44000]]),
          ...M("Paco Rabanne", "perfume", [["1 Million", 26000, 34000], ["Invictus", 26000, 33000]]),
          ...M("J.", "perfume", [["Janan Attar", 2500, 4500], ["Vital Eau de Parfum", 3500, 5500], ["Kashish for Women", 3200, 5000]]),
          ...M("Bonanza Satrangi", "perfume", [["Musk Perfume", 1800, 2900]]),
        ],
        title: (x, a) => x.brand + " " + x.name + " " + a.volume,
        attrs: () => ({ volume: pick(["50ml", "100ml"]), for: pick(["Men", "Women", "Unisex"]) }),
      },
      {
        type: "Makeup", key: "lipstick", step: 10, sellers: [5, 10],
        models: [
          ...M("Maybelline", "red-lipstick", [["SuperStay Matte Ink Lipstick", 2400, 3200], ["Lash Sensational Mascara", 2600, 3400, "essence-mascara"], ["Fit Me Matte Powder", 2500, 3300, "powder-canister"]]),
          ...M("L'Oreal Paris", "red-lipstick", [["Color Riche Lipstick", 2800, 3600], ["Infallible 24H Powder", 3800, 4800, "powder-canister"], ["Voluminous Mascara", 2900, 3800, "essence-mascara"]]),
          ...M("Huda Beauty", "eyeshadow-palette", [["Obsessions Eyeshadow Palette", 9500, 12500], ["Power Bullet Matte Lipstick", 7500, 9500, "red-lipstick"]]),
          ...M("MAC", "red-lipstick", [["Ruby Woo Matte Lipstick", 7500, 9500], ["Studio Fix Powder", 11000, 14000, "powder-canister"]]),
          ...M("Rivaj UK", "red-lipstick", [["Matte Lipstick", 650, 1100], ["Nail Polish", 350, 600, "red-nail-polish"]]),
          ...M("Medora", "red-lipstick", [["Matte Lipstick", 450, 800]]),
          ...M("Essence", "essence-mascara", [["Lash Princess Mascara", 1100, 1800], ["Gel Nail Colour", 650, 1000, "red-nail-polish"]]),
          ...M("Glamour Beauty", "eyeshadow-palette", [["Eyeshadow Palette with Mirror", 2800, 4800]]),
          ...M("Nail Couture", "red-nail-polish", [["Red Nail Polish", 450, 900]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ finish: pick(["Matte", "Satin", "Gloss"]) }),
      },
      {
        type: "Skin Care", key: "skin-care", step: 10, sellers: [10, 5],
        models: [
          ...M("Cetaphil", "face-wash", [["Gentle Skin Cleanser", 2800, 4500], ["Moisturising Cream", 3800, 5200, "moisturizer"]]),
          ...M("CeraVe", "face-wash", [["Foaming Facial Cleanser", 4200, 5600], ["Moisturising Cream", 5500, 7200, "moisturizer"]]),
          ...M("Neutrogena", "moisturizer", [["Hydro Boost Water Gel", 3200, 4800], ["Oil-Free Acne Wash", 2400, 3400, "face-wash"]]),
          ...M("Garnier", "face-wash", [["Micellar Cleansing Water", 1500, 2300], ["Bright Complete Serum", 1900, 2800, "moisturizer"]]),
          ...M("Nivea", "moisturizer", [["Soft Moisturising Cream", 900, 1500], ["Men Deep Clean Face Wash", 750, 1200, "face-wash"]]),
          ...M("Pond's", "moisturizer", [["Light Moisturiser", 700, 1200], ["Bright Beauty Face Wash", 550, 900, "face-wash"]]),
          ...M("Vaseline", "vaseline-lotion", [["Men Body & Face Lotion", 1100, 1900], ["Intensive Care Body Lotion", 1200, 2000]]),
          ...M("Olay", "olay-body-wash", [["Ultra Moisture Body Wash", 1600, 2600], ["Regenerist Cream", 6500, 8500, "moisturizer"]]),
          ...M("Attitude", "attitude-hand-soap", [["Super Leaves Hand Soap", 1400, 2200]]),
          ...M("Simple", "face-wash", [["Refreshing Facial Wash", 1600, 2300]]),
        ],
        title: (x, a) => x.brand + " " + x.name + " " + a.volume,
        attrs: () => ({ volume: pick(["50ml", "100ml", "200ml", "400ml"]), skinType: pick(["Dry", "Oily", "All skin types"]) }),
      },
      {
        type: "Hair Care", key: "hair-care", step: 10, sellers: [10, 5],
        models: [
          ...M("Sunsilk", "shampoo", [["Smooth & Manageable Shampoo", 650, 1400], ["Black Shine Shampoo", 650, 1400]]),
          ...M("Dove", "shampoo", [["Intense Repair Shampoo", 750, 1600], ["Hair Fall Rescue Conditioner", 800, 1600]]),
          ...M("Head & Shoulders", "shampoo", [["Anti-Dandruff Shampoo", 850, 1700]]),
          ...M("Pantene", "shampoo", [["Pro-V Hair Fall Control", 800, 1600]]),
          ...M("TRESemme", "shampoo", [["Keratin Smooth Shampoo", 1200, 2100]]),
          ...M("L'Oreal Paris", "shampoo", [["Elvive Total Repair 5", 1100, 1900]]),
          ...M("Dabur", "hair-oil", [["Amla Hair Oil", 450, 900], ["Almond Hair Oil", 500, 950]]),
          ...M("Parachute", "hair-oil", [["Coconut Hair Oil", 400, 850]]),
        ],
        title: (x, a) => x.brand + " " + x.name + " " + a.volume,
        attrs: () => ({ volume: pick(["200ml", "360ml", "650ml"]) }),
      },
    ],
  },
  // =================================================================== ACCESSORIES
  {
    category: "Accessories",
    sellers: [11, 1],
    newCategory: true,
    types: [
      {
        type: "Wrist Watch", key: "wrist-watch", step: 500, sellers: [23, 11],
        models: [
          ...M("Rolex", "rolex-submariner", [["Submariner Date", 2800000, 3600000], ["Datejust 41", 2400000, 3100000, "rolex-datejust"], ["Day-Date 40", 9500000, 11500000, "rolex-datejust"], ["GMT-Master II", 3800000, 4600000], ["Oyster Perpetual 41", 1900000, 2400000, "rolex-datejust"]]),
          ...M("Longines", "longines-master", [["Master Collection", 520000, 690000], ["HydroConquest", 420000, 520000]]),
          ...M("Tissot", "womens-wrist-watch", [["PRX Powermatic 80", 165000, 195000, "longines-master"], ["Women's Wrist Watch", 42000, 65000], ["Seastar 1000", 140000, 165000, "longines-master"]]),
          ...M("Casio", "watch-gold-women", [["G-Shock GA-2100", 28000, 34000, "brown-leather-watch"], ["Edifice EFR-526", 24000, 29000, "longines-master"], ["Vintage A168 Gold", 14000, 17000], ["Women's Gold Watch", 18000, 28000]]),
          ...M("Fossil", "brown-leather-watch", [["Grant Chronograph", 36000, 44000], ["Brown Leather Strap Watch", 24000, 36000], ["Jacqueline Women's Watch", 28000, 34000, "womens-wrist-watch"]]),
          ...M("Seiko", "longines-master", [["5 Sports Automatic", 62000, 75000], ["Presage Cocktail Time", 95000, 115000]]),
          ...M("Citizen", "brown-leather-watch", [["Eco-Drive Chronograph", 55000, 68000]]),
          ...M("Michael Kors", "watch-gold-women", [["Parker Women's Watch", 52000, 64000]]),
          ...M("Curren", "brown-leather-watch", [["Chronograph Leather Watch", 6500, 8500]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ strap: pick(["Leather", "Steel"]), waterResistant: pick(["30m", "50m", "100m"]), warranty: "2 years" }),
      },
      {
        type: "Sunglasses", key: "sunglasses", step: 100, sellers: [11, 23],
        models: [
          ...M("Ray-Ban", "black-sun-glasses", [["Aviator Classic", 24000, 32000, "sunglasses"], ["Wayfarer Classic", 22000, 29000], ["Clubmaster", 24000, 31000, "classic-sun-glasses"], ["Round Metal", 22000, 28000, "classic-sun-glasses"]]),
          ...M("Oakley", "green-black-glasses", [["Holbrook", 26000, 33000], ["Frogskins", 22000, 28000], ["Radar EV Sport", 38000, 46000]]),
          ...M("Polaroid", "classic-sun-glasses", [["Classic Sunglasses", 5500, 8500], ["Aviator Sunglasses", 4800, 7500, "sunglasses"]]),
          ...M("Carrera", "sunglasses", [["Champion Sunglasses", 22000, 28000]]),
          ...M("Police", "black-sun-glasses", [["Sport Wrap Sunglasses", 14000, 18500]]),
          ...M("Vogue", "classic-sun-glasses", [["Cat Eye Sunglasses", 15000, 19500]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ uvProtection: "UV400", lens: pick(["Polarized", "Tinted"]) }),
      },
      {
        type: "Bags", key: "handbag", step: 100, sellers: [11, 7],
        models: [
          ...M("Sapphire", "blue-handbag", [["Blue Women's Handbag", 6500, 9800], ["Quilted Shoulder Bag", 7500, 10500, "black-handbag"]]),
          ...M("Heshe", "heshe-leather-bag", [["Women's Leather Bag", 18000, 26000]]),
          ...M("Charles & Keith", "black-handbag", [["Black Tote Handbag", 12000, 17000], ["Chain Strap Mini Bag", 14000, 19000, "blue-handbag"]]),
          ...M("Stylo", "black-handbag", [["Structured Handbag", 4500, 6500], ["Clutch Bag", 2900, 4200, "blue-handbag"]]),
          ...M("Hush Puppies", "heshe-leather-bag", [["Leather Laptop Bag", 16000, 21000]]),
          ...M("Urban Chic", "white-backpack", [["White Faux Leather Backpack", 5500, 8500]]),
          ...M("Samsonite", "white-backpack", [["Laptop Backpack", 18000, 25000]]),
          ...M("Michael Kors", "black-handbag", [["Jet Set Tote", 62000, 78000]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ material: pick(["Leather", "Faux leather", "Canvas"]) }),
      },
      {
        type: "Jewellery", key: "jewellery", step: 50, sellers: [23, 11],
        models: [
          ...M("Nakshi", "green-crystal-earring", [["Green Crystal Earrings", 2200, 3800], ["Green Oval Earrings", 1800, 3200, "green-oval-earring"], ["Tropical Earrings", 1500, 2600, "tropical-earring"]]),
          ...M("Pandora", "green-oval-earring", [["Sterling Silver Earrings", 12000, 16000]]),
          ...M("Swarovski", "green-crystal-earring", [["Crystal Drop Earrings", 22000, 29000]]),
          ...M("Zeenat", "tropical-earring", [["Kundan Jhumkas", 3500, 5500], ["Polki Earrings", 4500, 6800, "green-crystal-earring"]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ material: pick(["Alloy", "Silver plated", "Sterling silver"]) }),
      },
    ],
  },
  // =================================================================== SPORTS
  {
    category: "Sports",
    sellers: [12, 6],
    newCategory: true,
    types: [
      {
        type: "Cricket", key: "cricket", step: 50, sellers: [12, 24],
        models: [
          ...M("CA Sports", "cricket-bat", [["Plus 15000 English Willow Bat", 24000, 32000], ["Gold Edition Bat", 16000, 22000], ["Cricket Wicket Set", 3500, 6500, "cricket-wicket"], ["Tape Ball Bat", 2500, 3800]]),
          ...M("MB Malik", "cricket-bat", [["Pro Elite Bat", 22000, 30000], ["Junior Bat", 6500, 9000]]),
          ...M("Ihsan", "cricket-bat", [["Pro Player Bat", 18000, 26000]]),
          ...M("Gray-Nicolls", "cricket-bat", [["Ventus Bat", 32000, 42000]]),
          ...M("Kookaburra", "cricket-ball", [["Turf Leather Ball", 3500, 4800], ["Kahuna Bat", 30000, 40000, "cricket-bat"]]),
          ...M("Grays", "cricket-ball", [["Leather Cricket Ball", 1800, 3200]]),
          ...M("Shrey", "cricket-helmet", [["Masterclass Helmet", 14000, 19000], ["Classic Helmet", 8500, 12000]]),
          ...M("Masuri", "cricket-helmet", [["Vision Series Helmet", 16000, 22000]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ level: pick(["Club", "Professional"]) }),
      },
      {
        type: "Ball Sports", key: "sports-ball", step: 50, sellers: [12, 24],
        models: [
          ...M("Forward Sports", "football", [["Match Football (Size 5)", 3500, 6500], ["Training Football", 2200, 3500]]),
          ...M("Adidas", "football", [["Tiro League Football", 5500, 7500], ["UCL Club Football", 6500, 8500]]),
          ...M("Nike", "football", [["Strike Football", 5500, 7200], ["Elite Basketball", 9500, 12500, "basketball"]]),
          ...M("Molten", "basketball", [["BG4500 Basketball", 9000, 11500], ["Rubber Basketball", 4200, 6800]]),
          ...M("Spalding", "basketball", [["TF-1000 Basketball", 11000, 14000]]),
          ...M("Mikasa", "volleyball", [["V200W Volleyball", 12000, 15000], ["Beach Volleyball", 3800, 5800]]),
          ...M("Wilson", "american-football", [["NFL Duke Football", 18000, 23000], ["Junior American Football", 4500, 7200]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ material: pick(["Synthetic leather", "Rubber", "PU"]) }),
      },
      {
        type: "Racket Sports", key: "racket-sports", step: 50, sellers: [24, 12],
        models: [
          ...M("Wilson", "tennis-racket", [["Pro Staff 97 Tennis Racket", 48000, 58000], ["Clash 100 Tennis Racket", 45000, 54000], ["US Open Tennis Balls (3)", 1600, 2400, "tennis-ball"]]),
          ...M("Babolat", "tennis-racket", [["Pure Drive Tennis Racket", 46000, 56000]]),
          ...M("Head", "tennis-racket", [["Speed MP Tennis Racket", 44000, 52000], ["Tennis Balls (Pack of 3)", 1500, 2600, "tennis-ball"]]),
          ...M("Yonex", "feather-shuttlecock", [["Aerosensa 20 Shuttlecocks (12)", 4500, 6200], ["Mavis 350 Nylon Shuttles (6)", 2400, 3200], ["Astrox 88D Badminton Racket", 28000, 36000, "tennis-racket"]]),
          ...M("Li-Ning", "tennis-racket", [["Windstorm 72 Badminton Racket", 14000, 18000], ["Feather Shuttlecocks (12)", 2800, 4500, "feather-shuttlecock"]]),
          ...M("Dunlop", "tennis-ball", [["Fort All Court Balls (4)", 2200, 2900]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ level: pick(["Beginner", "Intermediate", "Pro"]) }),
      },
      {
        type: "Golf & Baseball", key: "golf-baseball", step: 100, sellers: [24, 12],
        models: [
          ...M("Callaway", "iron-golf", [["Paradym Iron", 32000, 42000], ["Big Bertha Iron", 28000, 36000], ["Supersoft Golf Balls (12)", 6500, 8500, "golf-ball"]]),
          ...M("TaylorMade", "iron-golf", [["Stealth Iron", 30000, 39000], ["TP5 Golf Balls (12)", 12000, 15000, "golf-ball"]]),
          ...M("Ping", "iron-golf", [["G430 Iron", 34000, 44000]]),
          ...M("Titleist", "golf-ball", [["Pro V1 Golf Balls (12)", 14000, 17500], ["Velocity Golf Balls (12)", 6500, 9500]]),
          ...M("Rawlings", "baseball-glove", [["Heart of the Hide Glove", 38000, 48000], ["Players Series Glove", 7500, 12000]]),
          ...M("Wilson", "baseball-glove", [["A2000 Baseball Glove", 42000, 52000]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ level: pick(["Beginner", "Pro"]) }),
      },
    ],
  },
  // =================================================================== GROCERIES
  {
    category: "Groceries",
    sellers: [13, 3],
    newCategory: true,
    types: [
      {
        type: "Fresh Fruit & Vegetables", key: "fresh-produce", step: 10, sellers: [13, 25],
        models: M("Fresh Farm", "apple", [
          ["Red Apples (1 kg)", 350, 550], ["Kala Kulu Apples (1 kg)", 420, 620], ["Strawberries (250 g)", 450, 750, "strawberry"], ["Strawberries (500 g)", 850, 1300, "strawberry"],
          ["Kiwi (500 g)", 600, 950, "kiwi"], ["Lemons (500 g)", 180, 320, "lemon"], ["Potatoes (2 kg)", 220, 380, "potatoes"], ["Red Onions (2 kg)", 260, 450, "red-onions"],
          ["Cucumber (1 kg)", 120, 220, "cucumber"], ["Green Bell Pepper (500 g)", 180, 320, "green-bell-pepper"], ["Imported Green Apples (1 kg)", 650, 900],
        ]),
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ origin: "Pakistan", storage: "Keep refrigerated" }),
      },
      {
        type: "Pantry", key: "pantry", step: 10, sellers: [25, 13],
        models: [
          ...M("Guard", "rice", [["Super Kernel Basmati Rice (5 kg)", 2400, 3400], ["Sella Basmati Rice (10 kg)", 4600, 5800]]),
          ...M("Falak", "rice", [["Extreme Basmati Rice (5 kg)", 2600, 3500]]),
          ...M("Dalda", "cooking-oil", [["Cooking Oil (3 L)", 1600, 2300], ["Banaspati Ghee (5 kg)", 2900, 3600]]),
          ...M("Habib", "cooking-oil", [["Cooking Oil (5 L)", 2600, 3200]]),
          ...M("Sufi", "cooking-oil", [["Canola Oil (5 L)", 2700, 3300]]),
          ...M("Eva", "cooking-oil", [["Sunflower Oil (3 L)", 1700, 2200]]),
          ...M("Marhaba", "honey-jar", [["Pure Honey (500 g)", 950, 1600]]),
          ...M("Langnese", "honey-jar", [["Golden Clear Honey (375 g)", 1300, 1800]]),
          ...M("Nescafe", "nescafe-coffee", [["Classic Instant Coffee (200 g)", 1800, 2600], ["Gold Blend (100 g)", 2400, 3200]]),
          ...M("Optimum Nutrition", "protein-powder", [["Gold Standard Whey (2 lb)", 14500, 18500], ["Serious Mass (6 lb)", 18000, 23000]]),
          ...M("MuscleTech", "protein-powder", [["NitroTech Whey (4 lb)", 19000, 24000]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ shelfLife: pick(["6 months", "12 months", "18 months"]) }),
      },
      {
        type: "Dairy & Drinks", key: "dairy-drinks", step: 10, sellers: [25, 13],
        models: [
          ...M("Nestle", "milk", [["Milkpak (1 L)", 260, 330], ["Milkpak (Pack of 12)", 3000, 3800], ["Pure Life Water (6 x 1.5 L)", 480, 650, "water"], ["Fruita Vitals Apple (1 L)", 330, 420, "juice"]]),
          ...M("Olper's", "milk", [["Full Cream Milk (1 L)", 270, 340], ["Cream (200 ml)", 260, 330]]),
          ...M("Haleeb", "milk", [["Milk (1 L)", 250, 320]]),
          ...M("Fresh Farm", "eggs", [["Farm Eggs (Dozen)", 340, 480], ["Desi Eggs (Dozen)", 600, 850]]),
          ...M("Shezan", "juice", [["Mango Juice (1 L)", 240, 360], ["Apple Juice (1 L)", 240, 360]]),
          ...M("Frooto", "juice", [["Mango Nectar (1 L)", 220, 320]]),
          ...M("Walls", "ice-cream", [["Ice Cream Tub (1.5 L)", 850, 1300], ["Cornetto Pack (4)", 650, 900]]),
          ...M("Omore", "ice-cream", [["Chocolate Fudge Tub (1.4 L)", 800, 1200]]),
          ...M("Aquafina", "water", [["Drinking Water (6 x 1.5 L)", 450, 600]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ storage: pick(["Keep refrigerated", "Store in a cool, dry place"]) }),
      },
    ],
  },
  // =================================================================== FURNITURE
  {
    category: "Furniture",
    sellers: [14, 8],
    newCategory: true,
    types: [
      {
        type: "Living & Bedroom", key: "furniture", step: 1000, sellers: [14, 26],
        models: [
          ...M("Interwood", "sofa", [["Three-Seater Fabric Sofa", 145000, 260000], ["L-Shaped Corner Sofa", 220000, 340000], ["King Size Wooden Bed", 165000, 290000, "bed"], ["Storage Bed (Queen)", 140000, 210000, "bed"]]),
          ...M("Habitt", "sofa", [["Five-Seater Sofa Set", 190000, 280000], ["Sofa Cum Bed", 85000, 120000], ["African Cherry Bedside Table", 28000, 46000, "bedside-table"]]),
          ...M("ChenOne", "bed", [["Upholstered King Bed", 210000, 320000], ["Bedside Table Pair", 42000, 62000, "bedside-table"]]),
          ...M("Ideas Home", "sofa", [["Two-Seater Loveseat", 75000, 110000]]),
          ...M("Diamond Supreme", "bed", [["Spring Mattress (King)", 85000, 135000]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ material: pick(["Solid wood", "Engineered wood"]), assembly: "Free assembly in major cities", warranty: "1 year" }),
      },
      {
        type: "Office & Bath", key: "office-bath", step: 1000, sellers: [26, 14],
        models: [
          ...M("Habitt", "office-chair", [["Executive Conference Chair", 42000, 78000], ["Wooden Bathroom Sink with Mirror", 95000, 160000, "bathroom-sink"], ["Decoration Swing Chair", 38000, 62000, "decoration-swing"]]),
          ...M("Interwood", "office-chair", [["Ergonomic Mesh Office Chair", 38000, 55000], ["Executive High-Back Chair", 58000, 85000]]),
          ...M("Chairman", "office-chair", [["Visitor Chair", 14000, 19000], ["Gaming Chair", 45000, 62000]]),
          ...M("Porta", "bathroom-sink", [["Vanity Unit with Basin", 65000, 95000]]),
          ...M("Royal Furniture House", "decoration-swing", [["Rattan Hanging Swing", 32000, 48000]]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ material: pick(["Wood", "Metal & leather", "Mesh"]), warranty: "1 year" }),
      },
    ],
  },
];

const PUBLISHERS = ["Penguin", "Ferozsons", "Sang-e-Meel", "Oxford University Press", "HarperCollins", "Ilm-o-Irfan"];
const roundTo = (n, step) => Math.max(step, Math.round(n / step) * step);

// Makes the changing parts of one product (title, brand, price, photo, options).
function makeProductFields(cat, t, model) {
  const x = model || pick(t.models);
  const a = t.attrs(x);
  const attributes = { type: t.type, ...a };
  if (cat.category === "Books") {
    return {
      title: x.name + " by " + x.brand,
      brand: x.brand,
      price: roundTo(int(x.price[0], x.price[1]), t.step),
      attributes: { ...attributes, author: x.brand, publisher: pick(PUBLISHERS) },
      images: ["/images/products/" + x.photo + ".jpg"],
    };
  }
  // Clothing and shoes: the customer picks a size (and colour) on the product page
  if (t.sizes) {
    attributes.sizes = t.sizes;
    attributes.colors = [pick(COLORS), pick(COLORS), pick(COLORS)].filter((c, i, l) => l.indexOf(c) === i);
  }
  return {
    title: t.title(x, a),
    brand: x.brand,
    price: roundTo(int(x.price[0], x.price[1]), t.step),
    attributes,
    images: ["/images/products/" + x.photo + ".jpg"],
  };
}

// Every (type, model) pair of a category, in a fixed mixed order. The n-th product
// of a category uses listings[n % length], so EVERY model appears in the shop.
const LISTINGS = new Map();
function listingsOf(cat) {
  if (!LISTINGS.has(cat.category)) {
    const all = cat.types.flatMap((t) => t.models.map((model) => ({ t, model })));
    let seed = cat.category.length * 7919; // fixed shuffle so one brand is not all in a row
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }
    LISTINGS.set(cat.category, all);
  }
  return LISTINGS.get(cat.category);
}

// The n-th product of a category: its fields + the number of the store selling it
function listing(cat, n) {
  const all = listingsOf(cat);
  const { t, model } = all[n % all.length];
  return { fields: makeProductFields(cat, t, model), sellerNumber: pick(t.sellers || cat.sellers) };
}

// Seller accounts after the first 10 (seller11@elvora.test, seller12@ ...)
const NEW_SELLERS = [
  { n: 11, name: "Style Accessories", city: "Lahore" },
  { n: 12, name: "Sports Arena", city: "Sialkot" },
  { n: 13, name: "Fresh Mart", city: "Karachi" },
  { n: 14, name: "Royal Furniture House", city: "Lahore" },
  { n: 15, name: "Mobile Mall", city: "Karachi" },
  { n: 16, name: "Laptop Point", city: "Rawalpindi" },
  { n: 17, name: "Sound & Gadgets", city: "Islamabad" },
  { n: 18, name: "Sneaker Street", city: "Lahore" },
  { n: 19, name: "Desi Couture", city: "Faisalabad" },
  { n: 20, name: "Appliance World", city: "Multan" },
  { n: 21, name: "Readers Corner", city: "Islamabad" },
  { n: 22, name: "Scent Studio", city: "Karachi" },
  { n: 23, name: "Time & Shine", city: "Lahore" },
  { n: 24, name: "Game On Sports", city: "Sialkot" },
  { n: 25, name: "Daily Grocer", city: "Islamabad" },
  { n: 26, name: "Comfort Living", city: "Karachi" },
];

module.exports = { CATALOG, makeProductFields, listing, listingsOf, NEW_SELLERS, pick, int };

// ---------- Demo questions & answers for product pages ----------
const QA = [
  ["Is this product original?", "Yes, 100% original with the brand's packaging."],
  ["How many days will delivery take to Karachi?", "Usually 3 to 5 working days to Karachi."],
  ["Is cash on delivery available?", "Yes, you can pay cash on delivery anywhere in Pakistan."],
  ["Can I return it if I don't like it?", "Yes, you can return it within 7 days if it is unused and in its original packing."],
  ["Is there any warranty?", "Yes, the warranty is mentioned in the specifications. Keep your invoice for claims."],
  ["Is this available in other colours?", "Please check the colour options above. We restock popular colours every week."],
  ["Will I get the same item as in the picture?", "Yes, the photos are of the actual product."],
  ["Do you deliver to Peshawar?", "Yes, we deliver to all major cities including Peshawar."],
];

// Makes `count` questions on random products, most of them answered by the seller.
function demoQuestions(products, customers, count, daysAgo) {
  const rows = [];
  for (let i = 0; i < count; i++) {
    const p = pick(products);
    const [question, answer] = pick(QA);
    const asked = int(2, 200);
    const row = { productId: p._id, userId: pick(customers)._id, question, createdAt: daysAgo(asked) };
    if (Math.random() < 0.85) Object.assign(row, { answer, answeredAt: daysAgo(Math.max(0, asked - int(0, 2))) });
    rows.push(row);
  }
  return rows;
}

module.exports.demoQuestions = demoQuestions;
