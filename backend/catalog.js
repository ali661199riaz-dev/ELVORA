// ---------------------------------------------------------------
// Product catalogue used by seed.js and upgrade-catalog.js
//
// 9 categories -> product types -> real models.
// Every model has its own photos in frontend/public/images/products/<photo>.jpg
// (<photo>-2.jpg, -3.jpg ... for more angles), so the name and the picture match.
// Prices are in Pakistani Rupees.
// ---------------------------------------------------------------
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const int = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

const COLORS = ["Black", "White", "Blue", "Red", "Green", "Grey", "Navy", "Beige"];
const SIZES = ["S", "M", "L", "XL"];

// m(brand, name, photo, [min, max]) -> one real model
const m = (brand, name, photo, price, extra = {}) => ({ brand, name, photo, price, ...extra });

const CATALOG = [
  {
    category: "Electronics",
    sellers: [1, 6],
    types: [
      {
        type: "Smartphone", key: "smartphone", step: 500,
        models: [
          m("Apple", "iPhone 13 Pro", "iphone-13-pro", [185000, 240000]),
          m("Apple", "iPhone X", "iphone-x", [75000, 98000]),
          m("Samsung", "Galaxy S10", "samsung-galaxy-s10", [68000, 92000]),
          m("Samsung", "Galaxy S8", "samsung-galaxy-s8", [42000, 58000]),
          m("Oppo", "F19 Pro Plus", "oppo-f19-pro-plus", [52000, 69000]),
          m("Oppo", "A57", "oppo-a57", [34000, 44000]),
          m("Realme", "XT", "realme-xt", [45000, 56000]),
          m("Realme", "C35", "realme-c35", [29000, 37000]),
          m("Vivo", "X21", "vivo-x21", [55000, 72000]),
          m("Vivo", "V9", "vivo-v9", [36000, 46000]),
          m("Vivo", "S1", "vivo-s1", [39000, 49000]),
        ],
        title: (x, a) => x.brand + " " + x.name + " (" + a.ram + " / " + a.storage + ")",
        attrs: () => ({ ram: pick(["4GB", "6GB", "8GB"]), storage: pick(["64GB", "128GB", "256GB"]), color: pick(["Black", "Silver", "Blue", "Gold"]), warranty: "1 year official warranty" }),
      },
      {
        type: "Tablet", key: "tablet", step: 500,
        models: [
          m("Apple", "iPad Mini 2021 Starlight", "ipad-mini-2021", [135000, 165000]),
          m("Samsung", "Galaxy Tab S8 Plus", "galaxy-tab-s8-plus", [175000, 210000]),
          m("Samsung", "Galaxy Tab (White)", "galaxy-tab-white", [62000, 79000]),
        ],
        title: (x, a) => x.brand + " " + x.name + " " + a.storage,
        attrs: () => ({ storage: pick(["64GB", "128GB", "256GB"]), display: pick(["8.3 inch", "11 inch", "12.4 inch"]), warranty: "1 year warranty" }),
      },
      {
        type: "Wireless Earbuds", key: "wireless-earbuds", step: 100,
        models: [
          m("Apple", "AirPods (2nd Gen)", "apple-airpods", [32000, 42000]),
          m("Apple", "AirPods Max", "airpods-max", [135000, 160000]),
          m("Beats", "Flex Wireless Earphones", "beats-flex", [14000, 19000]),
          m("Audionic", "Airbud 550", "wireless-earbuds", [3500, 5500]),
          m("Ronin", "R-520 True Wireless Earbuds", "wireless-earbuds", [2800, 4500]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ battery: pick(["20 hours", "24 hours", "30 hours"]), noiseCancelling: pick(["Yes", "No"]), warranty: pick(["6 months", "1 year"]) }),
      },
      {
        type: "Smart Watch", key: "smart-watch", step: 500,
        models: [
          m("Apple", "Watch Series 4 (Gold)", "apple-watch-series-4", [62000, 78000]),
          m("Zero Lifestyle", "Pulse Smart Watch", "smart-watch", [7500, 12000]),
          m("Ronin", "R-09 Smart Watch", "smart-watch", [5500, 8500]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ display: pick(["1.4 inch", "1.7 inch", "1.9 inch"]), waterResistant: "Yes", warranty: "1 year" }),
      },
      {
        type: "Laptop", key: "laptop", step: 1000,
        models: [
          m("Apple", "MacBook Pro 14 inch (Space Grey)", "macbook-pro-14", [480000, 620000]),
          m("Asus", "Zenbook Pro Duo", "asus-zenbook-pro-duo", [390000, 480000]),
          m("Huawei", "MateBook X Pro", "huawei-matebook-x-pro", [285000, 340000]),
          m("Lenovo", "Yoga 920", "lenovo-yoga-920", [175000, 225000]),
          m("Dell", "XPS 13 9300", "dell-xps-13", [265000, 320000]),
        ],
        title: (x, a) => x.brand + " " + x.name + " " + a.processor + " " + a.ram,
        attrs: () => ({ processor: pick(["Core i5", "Core i7", "Ryzen 7"]), ram: pick(["8GB", "16GB", "32GB"]), storage: pick(["256GB SSD", "512GB SSD", "1TB SSD"]), warranty: "1 year" }),
      },
      {
        type: "Bluetooth Speaker", key: "bluetooth-speaker", step: 100,
        models: [
          m("Audionic", "Max 5 Bluetooth Speaker", "bluetooth-speaker", [6500, 11000]),
          m("Ronin", "R-7700 Portable Speaker", "bluetooth-speaker", [4200, 7500]),
          m("Apple", "HomePod Mini (Space Grey)", "homepod-mini", [28000, 36000]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ power: pick(["10W", "20W", "40W"]), battery: pick(["8 hours", "12 hours", "20 hours"]), color: pick(["Black", "Grey", "Blue"]) }),
      },
      {
        type: "Power Bank & Chargers", key: "power-bank", step: 100,
        models: [
          m("Audionic", "PB-20 Power Bank 20000mAh", "power-bank", [4500, 6500]),
          m("Romoss", "Sense 8 Power Bank 30000mAh", "power-bank", [5500, 7800]),
          m("Apple", "MagSafe Battery Pack", "magsafe-battery-pack", [24000, 29000]),
          m("Apple", "20W USB-C Power Adapter", "iphone-charger", [5200, 6900]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ ports: pick(["1", "2", "3"]), fastCharging: "Yes", warranty: "6 months" }),
      },
    ],
  },
  {
    category: "Clothing",
    sellers: [2, 7],
    types: [
      {
        type: "Men's Shirt", key: "mens-tshirt", step: 50, sizes: SIZES,
        models: [
          m("Outfitters", "Blue & Black Check Shirt", "blue-black-check-shirt", [2800, 4200]),
          m("Breakout", "Men's Plaid Shirt", "man-plaid-shirt", [2500, 3900]),
          m("Cougar", "Short Sleeve Casual Shirt", "man-short-sleeve-shirt", [2200, 3400]),
          m("Edenrobe", "Men's Check Shirt", "men-check-shirt", [2600, 3800]),
          m("Basics", "Cotton Crew Neck T-Shirt", "mens-tshirt", [900, 1600]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ fabric: "Cotton", fit: pick(["Regular fit", "Slim fit"]) }),
      },
      {
        type: "Jeans", key: "denim-jeans", step: 50, sizes: ["30", "32", "34", "36"],
        models: [
          m("Levi's", "511 Slim Fit Jeans", "denim-jeans", [7500, 11000]),
          m("Outfitters", "Straight Fit Denim", "denim-jeans", [3900, 5600]),
          m("Breakout", "Relaxed Fit Jeans", "denim-jeans", [3500, 5200]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ fabric: "Denim", wash: pick(["Light blue", "Dark blue", "Black"]) }),
      },
      {
        type: "Hoodie", key: "hoodie", step: 50, sizes: SIZES,
        models: [
          m("Outfitters", "Fleece Pullover Hoodie", "hoodie", [3900, 5900]),
          m("Cougar", "Zip-Up Hoodie", "hoodie", [3500, 5200]),
          m("Breakout", "Oversized Hoodie", "hoodie", [3200, 4800]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ fabric: "Fleece" }),
      },
      {
        type: "Sneakers", key: "running-shoes", step: 100, sizes: ["40", "41", "42", "43", "44"],
        models: [
          m("Nike", "Air Jordan 1 (Red & Black)", "nike-air-jordan-1", [38000, 52000]),
          m("Puma", "Future Rider Trainers", "puma-future-rider", [18000, 26000]),
          m("Off-White", "Sports Sneakers (White & Red)", "off-white-sneakers", [42000, 65000]),
          m("Servis", "Cheetah Running Shoes", "running-shoes", [4500, 7500]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ sole: pick(["Foam", "Rubber"]) }),
      },
      {
        type: "Women's Shoes", key: "womens-shoes", step: 100, sizes: ["36", "37", "38", "39", "40"],
        models: [
          m("Stylo", "Golden Party Shoes", "golden-shoes-woman", [4500, 6900]),
          m("Metro", "Red Comfort Shoes", "red-shoes", [3800, 5600]),
          m("Borjan", "Black & Brown Slipper", "black-brown-slipper", [1800, 2900]),
          m("Calvin Klein", "Heel Shoes", "calvin-klein-heel-shoes", [16000, 22000]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ heel: pick(["Flat", "Low heel", "Block heel"]) }),
      },
      {
        type: "Lawn Suit", key: "lawn-suit", step: 100, sizes: ["S", "M", "L"],
        models: [
          m("Gul Ahmed", "Embroidered Lawn Suit", "lawn-suit", [6500, 12500]),
          m("Khaadi", "Printed Lawn Suit", "lawn-suit", [5500, 9800]),
          m("Alkaram", "Festive Lawn Collection", "lawn-suit", [7500, 14500]),
        ],
        title: (x, a) => x.brand + " " + a.pieces + " " + x.name,
        attrs: () => ({ pieces: pick(["2 Piece", "3 Piece"]), fabric: "Lawn" }),
      },
      {
        type: "Kurta", key: "kurta", step: 50, sizes: SIZES,
        models: [
          m("J.", "Embroidered Cotton Kurta", "kurta", [4500, 7900]),
          m("Edenrobe", "Classic Linen Kurta", "kurta", [3500, 5800]),
          m("Bonanza Satrangi", "Casual Kurta", "kurta", [2900, 4600]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ fabric: pick(["Cotton", "Linen"]) }),
      },
    ],
  },
  {
    category: "Home",
    sellers: [3, 8],
    types: [
      {
        type: "Kitchen Appliance", key: "kitchen-appliance", step: 500,
        models: [
          m("Dawlance", "Microwave Oven 20L", "microwave-oven", [24000, 32000]),
          m("Anex", "Electric Hot Plate", "electric-stove", [6500, 9500]),
          m("Westpoint", "Juicer Blender", "boxed-blender", [7500, 11500]),
          m("Anex", "Hand Blender 400W", "hand-blender", [4500, 6900]),
          m("Westpoint", "Digital Air Fryer 5L", "air-fryer", [18000, 29000]),
          m("Anex", "Electric Kettle 1.8L", "electric-kettle", [3500, 6500]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ power: pick(["400W", "800W", "1500W", "1800W"]), warranty: pick(["1 year", "2 years"]) }),
      },
      {
        type: "Cookware", key: "cookware-set", step: 100,
        models: [
          m("Sonex", "Non-Stick Frying Pan 28cm", "frying-pan", [3500, 5500]),
          m("Prestige", "Stainless Steel Pot with Glass Lid", "silver-pot-glass-cap", [5500, 8500]),
          m("Sonex", "Carbon Steel Wok", "carbon-steel-wok", [4200, 6500]),
          m("Sonex", "Granite Cookware Set", "cookware-set", [14000, 26000]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ dishwasherSafe: pick(["Yes", "No"]), induction: pick(["Yes", "No"]) }),
      },
      {
        type: "Bed Sheet Set", key: "bed-sheet-set", step: 100,
        models: [
          m("Nishat Linen", "Cotton Bed Sheet Set", "bed-sheet-set", [4500, 8500]),
          m("Gul Ahmed", "Luxury Bed Sheet Set", "bed-sheet-set", [6500, 12000]),
        ],
        title: (x, a) => x.brand + " " + x.name + " (" + a.size + ")",
        attrs: () => ({ size: pick(["Single", "Double", "King"]), pieces: "3 piece" }),
      },
      {
        type: "Lighting & Decor", key: "home-decor", step: 100,
        models: [
          m("Casa", "Modern Table Lamp", "table-lamp", [3500, 8500]),
          m("Casa", "Classic Table Lamp", "classic-table-lamp", [4500, 9500]),
          m("Green Home", "Ceramic Plant Pot", "plant-pot", [1500, 3500]),
          m("Green Home", "Showpiece Plant", "showpiece-plant", [2500, 5500]),
          m("Casa", "Family Tree Photo Frame", "photo-frame", [2200, 4200]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ material: pick(["Ceramic", "Metal", "Wood"]) }),
      },
      {
        type: "Vacuum Cleaner", key: "vacuum-cleaner", step: 500,
        models: [
          m("Philips", "PowerPro Vacuum Cleaner", "vacuum-cleaner", [28000, 42000]),
          m("Anex", "Cordless Vacuum Cleaner", "vacuum-cleaner", [16000, 24000]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ power: pick(["1400W", "1800W", "2000W"]), capacity: pick(["1.5L", "2L"]) }),
      },
    ],
  },
  {
    category: "Books",
    sellers: [4, 9],
    books: true,
    types: [
      { type: "Novel", key: "novel", price: [900, 2600], step: 10, attrs: () => ({ genre: pick(["Fiction", "Mystery", "Romance", "Thriller"]), pages: int(180, 520), language: "English" }) },
      { type: "Programming Book", key: "programming-book", price: [2200, 7500], step: 50, attrs: () => ({ topic: pick(["JavaScript", "Python", "Databases", "Web Development"]), pages: int(250, 800), language: "English" }) },
      { type: "Self-Help Book", key: "self-help-book", price: [1100, 3200], step: 10, attrs: () => ({ topic: pick(["Habits", "Focus", "Money", "Leadership"]), pages: int(160, 400), language: "English" }) },
      { type: "Kids Story Book", key: "kids-story-book", price: [600, 2200], step: 10, attrs: () => ({ age: pick(["3-5 years", "6-8 years", "9-12 years"]), pages: int(24, 120), language: pick(["English", "Urdu"]) }) },
      { type: "Cookbook", key: "cookbook", price: [1500, 4800], step: 50, attrs: () => ({ cuisine: pick(["Pakistani", "Italian", "Chinese", "Desserts"]), pages: int(120, 360), language: "English" }) },
      { type: "History Book", key: "history-book", price: [1500, 5200], step: 50, attrs: () => ({ topic: pick(["South Asia", "World History", "Ancient Rome", "Mughal Empire"]), pages: int(250, 700), language: "English" }) },
    ],
  },
  {
    category: "Beauty",
    sellers: [5, 10],
    types: [
      {
        type: "Fragrance", key: "perfume", step: 100,
        models: [
          m("Calvin Klein", "CK One Eau de Toilette", "ck-one", [14000, 19000]),
          m("Chanel", "Coco Noir Eau de Parfum", "chanel-coco-noir", [42000, 55000]),
          m("Dior", "J'adore Eau de Parfum", "dior-jadore", [36000, 48000]),
          m("Dolce & Gabbana", "Dolce Shine Eau de Parfum", "dolce-shine", [26000, 34000]),
          m("Gucci", "Bloom Eau de Parfum", "gucci-bloom", [32000, 42000]),
          m("J.", "Janan Attar", "perfume", [2500, 4500]),
        ],
        title: (x, a) => x.brand + " " + x.name + " " + a.volume,
        attrs: () => ({ volume: pick(["50ml", "100ml"]), for: pick(["Men", "Women", "Unisex"]) }),
      },
      {
        type: "Makeup", key: "lipstick", step: 10,
        models: [
          m("Chic Cosmetics", "Red Matte Lipstick", "red-lipstick", [1200, 2400]),
          m("Essence", "Lash Princess Mascara", "essence-mascara", [1100, 1800]),
          m("Glamour Beauty", "Eyeshadow Palette with Mirror", "eyeshadow-palette", [2800, 4800]),
          m("Velvet Touch", "Face Powder Canister", "powder-canister", [1800, 3200]),
          m("Nail Couture", "Red Nail Polish", "red-nail-polish", [450, 900]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ finish: pick(["Matte", "Satin", "Gloss"]) }),
      },
      {
        type: "Skin Care", key: "skin-care", step: 10,
        models: [
          m("Cetaphil", "Gentle Skin Cleanser", "face-wash", [2800, 4500]),
          m("Vaseline", "Men Body & Face Lotion", "vaseline-lotion", [1100, 1900]),
          m("Olay", "Ultra Moisture Body Wash", "olay-body-wash", [1600, 2600]),
          m("Attitude", "Super Leaves Hand Soap", "attitude-hand-soap", [1400, 2200]),
          m("Neutrogena", "Hydro Boost Moisturizer", "moisturizer", [3200, 4800]),
        ],
        title: (x, a) => x.brand + " " + x.name + " " + a.volume,
        attrs: () => ({ volume: pick(["100ml", "200ml", "400ml"]), skinType: pick(["Dry", "Oily", "All skin types"]) }),
      },
      {
        type: "Hair Care", key: "hair-care", step: 10,
        models: [
          m("Sunsilk", "Smooth & Manageable Shampoo", "shampoo", [650, 1400]),
          m("Dove", "Intense Repair Shampoo", "shampoo", [750, 1600]),
          m("Dabur", "Amla Hair Oil", "hair-oil", [450, 900]),
        ],
        title: (x, a) => x.brand + " " + x.name + " " + a.volume,
        attrs: () => ({ volume: pick(["200ml", "360ml", "650ml"]) }),
      },
    ],
  },
  {
    category: "Accessories",
    sellers: [11, 1],
    newCategory: true,
    types: [
      {
        type: "Wrist Watch", key: "wrist-watch", step: 500,
        models: [
          m("Rolex", "Submariner", "rolex-submariner", [2800000, 3600000]),
          m("Rolex", "Datejust", "rolex-datejust", [2400000, 3100000]),
          m("Longines", "Master Collection", "longines-master", [520000, 690000]),
          m("Fossil", "Brown Leather Strap Watch", "brown-leather-watch", [24000, 36000]),
          m("Casio", "Women's Gold Watch", "watch-gold-women", [18000, 28000]),
          m("Tissot", "Women's Wrist Watch", "womens-wrist-watch", [42000, 65000]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ strap: pick(["Leather", "Steel"]), waterResistant: pick(["30m", "50m", "100m"]), warranty: "2 years" }),
      },
      {
        type: "Sunglasses", key: "sunglasses", step: 100,
        models: [
          m("Ray-Ban", "Classic Black Sunglasses", "black-sun-glasses", [9500, 16000]),
          m("Polaroid", "Classic Sunglasses", "classic-sun-glasses", [5500, 8500]),
          m("Oakley", "Green & Black Sport Glasses", "green-black-glasses", [12000, 19000]),
          m("Polaroid", "Aviator Sunglasses", "sunglasses", [4800, 7500]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ uvProtection: "UV400", lens: pick(["Polarized", "Tinted"]) }),
      },
      {
        type: "Handbag", key: "handbag", step: 100,
        models: [
          m("Sapphire", "Blue Women's Handbag", "blue-handbag", [6500, 9800]),
          m("Heshe", "Women's Leather Bag", "heshe-leather-bag", [18000, 26000]),
          m("Charles & Keith", "Black Tote Handbag", "black-handbag", [12000, 17000]),
          m("Urban Chic", "White Faux Leather Backpack", "white-backpack", [5500, 8500]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ material: pick(["Leather", "Faux leather"]) }),
      },
      {
        type: "Jewellery", key: "jewellery", step: 50,
        models: [
          m("Nakshi", "Green Crystal Earrings", "green-crystal-earring", [2200, 3800]),
          m("Nakshi", "Green Oval Earrings", "green-oval-earring", [1800, 3200]),
          m("Nakshi", "Tropical Earrings", "tropical-earring", [1500, 2600]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ material: pick(["Alloy", "Silver plated"]) }),
      },
    ],
  },
  {
    category: "Sports",
    sellers: [12, 6],
    newCategory: true,
    types: [
      {
        type: "Cricket", key: "cricket", step: 50,
        models: [
          m("CA Sports", "English Willow Cricket Bat", "cricket-bat", [9500, 28000]),
          m("Grays", "Leather Cricket Ball", "cricket-ball", [1800, 3200]),
          m("Shrey", "Cricket Helmet", "cricket-helmet", [8500, 14000]),
          m("CA Sports", "Cricket Wicket Set", "cricket-wicket", [3500, 6500]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ level: pick(["Club", "Professional"]) }),
      },
      {
        type: "Ball Sports", key: "sports-ball", step: 50,
        models: [
          m("Forward Sports", "Match Football (Size 5)", "football", [3500, 6500]),
          m("Molten", "Basketball", "basketball", [4200, 6800]),
          m("Mikasa", "Volleyball", "volleyball", [3800, 5800]),
          m("Wilson", "American Football", "american-football", [4500, 7200]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ material: pick(["Synthetic leather", "Rubber"]) }),
      },
      {
        type: "Racket Sports", key: "racket-sports", step: 50,
        models: [
          m("Wilson", "Tennis Racket", "tennis-racket", [12000, 22000]),
          m("Head", "Tennis Balls (Pack of 3)", "tennis-ball", [1500, 2600]),
          m("Yonex", "Feather Shuttlecocks (Pack of 12)", "feather-shuttlecock", [2800, 4500]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ level: pick(["Beginner", "Intermediate", "Pro"]) }),
      },
      {
        type: "Golf & Baseball", key: "golf-baseball", step: 100,
        models: [
          m("Callaway", "Iron Golf Club", "iron-golf", [22000, 38000]),
          m("Titleist", "Golf Balls (Pack of 12)", "golf-ball", [6500, 9500]),
          m("Rawlings", "Baseball Glove", "baseball-glove", [7500, 12000]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ level: pick(["Beginner", "Pro"]) }),
      },
    ],
  },
  {
    category: "Groceries",
    sellers: [13, 3],
    newCategory: true,
    types: [
      {
        type: "Fresh Fruit & Vegetables", key: "fresh-produce", step: 10,
        models: [
          m("Fresh Farm", "Red Apples (1 kg)", "apple", [350, 550]),
          m("Fresh Farm", "Strawberries (250 g)", "strawberry", [450, 750]),
          m("Fresh Farm", "Kiwi (500 g)", "kiwi", [600, 950]),
          m("Fresh Farm", "Lemons (500 g)", "lemon", [180, 320]),
          m("Fresh Farm", "Potatoes (2 kg)", "potatoes", [220, 380]),
          m("Fresh Farm", "Red Onions (2 kg)", "red-onions", [260, 450]),
          m("Fresh Farm", "Cucumber (1 kg)", "cucumber", [120, 220]),
          m("Fresh Farm", "Green Bell Pepper (500 g)", "green-bell-pepper", [180, 320]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ origin: "Pakistan", storage: "Keep refrigerated" }),
      },
      {
        type: "Pantry", key: "pantry", step: 10,
        models: [
          m("Guard", "Super Kernel Basmati Rice (5 kg)", "rice", [2400, 3400]),
          m("Dalda", "Cooking Oil (3 L)", "cooking-oil", [1600, 2300]),
          m("Marhaba", "Pure Honey (500 g)", "honey-jar", [950, 1600]),
          m("Nescafe", "Classic Instant Coffee (200 g)", "nescafe-coffee", [1800, 2600]),
          m("Optimum", "Whey Protein Powder (1 kg)", "protein-powder", [9500, 14500]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ shelfLife: pick(["6 months", "12 months", "18 months"]) }),
      },
      {
        type: "Dairy & Drinks", key: "dairy-drinks", step: 10,
        models: [
          m("Nestle", "Milk Pack (1 L)", "milk", [260, 330]),
          m("Fresh Farm", "Farm Eggs (Dozen)", "eggs", [340, 480]),
          m("Shezan", "Mango Juice (1 L)", "juice", [240, 360]),
          m("Walls", "Ice Cream Tub (1.5 L)", "ice-cream", [850, 1300]),
          m("Nestle", "Pure Life Water (6 x 1.5 L)", "water", [480, 650]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ storage: pick(["Keep refrigerated", "Store in a cool, dry place"]) }),
      },
    ],
  },
  {
    category: "Furniture",
    sellers: [14, 8],
    newCategory: true,
    types: [
      {
        type: "Living & Bedroom", key: "furniture", step: 1000,
        models: [
          m("Interwood", "Three-Seater Fabric Sofa", "sofa", [145000, 260000]),
          m("Interwood", "King Size Wooden Bed", "bed", [165000, 290000]),
          m("Habitt", "African Cherry Bedside Table", "bedside-table", [28000, 46000]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ material: pick(["Solid wood", "Engineered wood"]), assembly: "Free assembly in major cities", warranty: "1 year" }),
      },
      {
        type: "Office & Bath", key: "office-bath", step: 1000,
        models: [
          m("Habitt", "Executive Conference Chair", "office-chair", [42000, 78000]),
          m("Habitt", "Wooden Bathroom Sink with Mirror", "bathroom-sink", [95000, 160000]),
          m("Habitt", "Decoration Swing Chair", "decoration-swing", [38000, 62000]),
        ],
        title: (x) => x.brand + " " + x.name,
        attrs: () => ({ material: pick(["Wood", "Metal & leather"]), warranty: "1 year" }),
      },
    ],
  },
];

const BOOK_ADJ = ["The Silent", "Midnight", "The Last", "Golden", "Hidden", "Broken", "Endless", "The Forgotten", "Crimson", "Quiet"];
const BOOK_NOUN = ["River", "Garden", "Promise", "Window", "Journey", "Letter", "Mountain", "Secret", "Harbor", "Season"];
const PUBLISHERS = ["Penguin", "Ferozsons", "Sang-e-Meel", "Oxford University Press", "HarperCollins"];

const roundTo = (n, step) => Math.max(step, Math.round(n / step) * step);

// Makes the changing parts of one product (title, brand, price, photo, options).
function makeProductFields(cat, t, model) {
  if (cat.books) {
    const a = t.attrs();
    return {
      title: pick(BOOK_ADJ) + " " + pick(BOOK_NOUN),
      brand: pick(PUBLISHERS),
      price: roundTo(int(t.price[0], t.price[1]), t.step),
      attributes: { type: t.type, ...a },
      images: ["/images/products/" + t.key + ".jpg"],
    };
  }
  const x = model || pick(t.models);
  const a = t.attrs();
  const attributes = { type: t.type, ...a };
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

const NEW_SELLERS = [
  { n: 11, name: "Style Accessories", city: "Lahore" },
  { n: 12, name: "Sports Arena", city: "Sialkot" },
  { n: 13, name: "Fresh Mart", city: "Karachi" },
  { n: 14, name: "Royal Furniture House", city: "Lahore" },
];

module.exports = { CATALOG, makeProductFields, NEW_SELLERS, pick, int };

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
