// Default settings
const DEFAULT_SETTINGS = {
  handlingFeePerKg: 0,
  categoryMarkups: {
    rice: 25,
    pulses: 25,
    spices: 50,
    oils: 40,
    pantry: 50
  }
};

const CATEGORY_LABELS = {
  rice: "1. Rice, Millets & Grains",
  pulses: "2. Lentils, Pulses & Flours",
  spices: "3. Spices, Herbs & Seasonings",
  oils: "4. Cooking Oils & Dairy",
  pantry: "5. Nuts, Sweeteners, Tamarind & Pantry"
};

const KANNADA_CATEGORY_LABELS = {
  rice: "ಅಕ್ಕಿ, ಸಿರಿಧಾನ್ಯಗಳು ಮತ್ತು ಧಾನ್ಯಗಳು",
  pulses: "ಬೇಳೆಕಾಳುಗಳು ಮತ್ತು ಹಿಟ್ಟುಗಳು",
  spices: "ಮಸಾಲೆ ಪದಾರ್ಥಗಳು ಮತ್ತು ಸೊಪ್ಪು",
  oils: "ಅಡುಗೆ ಎಣ್ಣೆ ಮತ್ತು ಹಾಲಿನ ಉತ್ಪನ್ನಗಳು",
  pantry: "ಒಣ ಹಣ್ಣುಗಳು, ಬೆಲ್ಲ, ಹುಣಸೆ ಮತ್ತು ದಿನಸಿ"
};

const KANNADA_PRODUCT_NAMES = {
  "rice-regular": "ಅಕ್ಕಿ",
  "sona-masoori-rice": "ಸೋನಾ ಮಸೂರಿ ಕಚ್ಚಾ ಅಕ್ಕಿ",
  "ponni-raw-rice": "ಪೊನ್ನಿ ಕಚ್ಚಾ ಅಕ್ಕಿ",
  "boiled-rice": "ಕುಚಲಕ್ಕಿ (ಬೇಯಿಸಿದ ಅಕ್ಕಿ)",
  "idli-rice": "ಇಡ್ಲಿ ಅಕ್ಕಿ",
  "red-rice": "ಕೆಂಪು ಅಕ್ಕಿ",
  "basmati-rice": "ಬಾಸ್ಮತಿ ಅಕ್ಕಿ",
  "poha-aval": "ಅವಲಕ್ಕಿ",
  "wheat": "ಗೋಧಿ",
  "idli-rava": "ಇಡ್ಲಿ ರವೆ",
  "rava": "ರವೆ",
  "bombay-rava-fine": "ಬಾಂಬೆ ರವೆ (ಸಣ್ಣ ರವೆ)",
  "bansi-rava": "ಬನ್ಸಿ ರವೆ (ಗೋಧಿ ನುಚ್ಚು)",
  "ragi": "ರಾಗಿ",
  "foxtail-millet": "ನವಣೆ",
  "kodo-millet": "ಹರಕ",
  "little-millet": "ಸಾಮೆ",
  "barnyard-millet": "ಊದಲು",
  "pearl-millet": "ಸಜ್ಜೆ",
  "sorghum": "ಜೋಳ",
  "barley": "ಬಾರ್ಲಿ",
  "rolled-oats": "ರೋಲ್ಡ್ ಓಟ್ಸ್",
  "toor-dhal": "ತೊಗರಿ ಬೇಳೆ",
  "urad-dal": "ಉದ್ದಿನ ಬೇಳೆ",
  "split-urad-dal": "ಸೀಳಿದ ಉದ್ದಿನ ಬೇಳೆ",
  "bg-dal": "ಕಡಲೆ ಬೇಳೆ",
  "yellow-moong-dal": "ಹೆಸರು ಬೇಳೆ",
  "mung-bean": "ಹೆಸರು ಕಾಳು",
  "chickpeas": "ಕಾಬೂಲ್ ಕಡಲೆ",
  "kala-chana": "ಕಪ್ಪು ಕಡಲೆ",
  "karamani-lobia": "ಅಲಸಂದೆ ಕಾಳು",
  "red-rajma": "ಕೆಂಪು ರಾಜ್ಮಾ",
  "horse-gram": "ಹುರುಳಿ ಕಾಳು",
  "fried-gram": "ಹುರಿಗಡಲೆ",
  "whole-wheat-atta": "ಗೋಧಿ ಹಿಟ್ಟು (ಆಟಾ)",
  "idiyappam-flour": "ಇಡಿಯಪ್ಪಂ / ಹುರಿದ ಅಕ್ಕಿ ಹಿಟ್ಟು",
  "raw-rice-flour": "ಅಕ್ಕಿ ಹಿಟ್ಟು",
  "ragi-flour": "ರಾಗಿ ಹಿಟ್ಟು",
  "besan-gram-flour": "ಕಡಲೆ ಹಿಟ್ಟು (ಬೇಸನ್)",
  "roasted-gram-flour": "ಹುರಿಗಡಲೆ ಹಿಟ್ಟು",
  "corn-flour": "ಕಾರ್ನ್ ಫ್ಲೋರ್ (ಜೋಳದ ಹಿಟ್ಟು)",
  "amchur": "ಆಮ್ಚೂರ್ (ಒಣ ಮಾವಿನ ಪುಡಿ)",
  "anar-dhana": "ಅನಾರ್ ದಾನಾ (ಒಣ ದಾಳಿಂಬೆ ಬೀಜ)",
  "arisi-thippili": "ಅರಿಸಿ ತಿಪ್ಪಲಿ (ಹಿಪ್ಪಲಿ)",
  "asafoetida": "ಇಂಗು",
  "bay-leaf": "ಪಲಾವ್ ಎಲೆ",
  "black-salt": "ಕಪ್ಪು ಉಪ್ಪು",
  "cardamom-black": "ಕಪ್ಪು ಏಲಕ್ಕಿ",
  "cardamom-green": "ಹಸಿರು ಏಲಕ್ಕಿ",
  "carrom-seeds": "ಓಂ ಕಾಳು (ಅಜ್ವೈನ್)",
  "chilli-byadagi": "ಬ್ಯಾಡಗಿ ಮೆಣಸಿನಕಾಯಿ",
  "chilli-green": "ಹಸಿರು ಮೆಣಸಿನಕಾಯಿ",
  "chilli-guntur": "ಗುಂಟೂರು ಮೆಣಸಿನಕಾಯಿ",
  "chilli-powder-byadige": "ಬ್ಯಾಡಗಿ ಮೆಣಸಿನ ಪುಡಿ",
  "chilli-powder-guntur": "ಗುಂಟೂರು ಮೆಣಸಿನ ಪುಡಿ",
  "cinnamon": "ಚಕ್ಕೆ (ದಾಲ್ಚಿನ್ನಿ)",
  "citric-acid": "ಸಿಟ್ರಿಕ್ ಆಸಿಡ್ (ನಿಂಬೆ ಉಪ್ಪು)",
  "cloves": "ಲವಂಗ",
  "coriander-leaves": "ಕೊತ್ತಂಬರಿ ಸೊಪ್ಪು",
  "coriander-seeds": "ಕೊತ್ತಂಬರಿ ಬೀಜ (ಧನಿಯಾ)",
  "cumin": "ಜೀರಿಗೆ",
  "curry-leaves-dry": "ಒಣ ಕರಿಬೇವಿನ ಎಲೆ",
  "fennel-seeds": "ಸೋಂಪು",
  "fenugreek-seeds": "ಮೆಂತ್ಯ ಕಾಳು",
  "garlic": "ಬೆಳ್ಳುಳ್ಳಿ",
  "ginger-dry": "ಒಣ ಶುಂಠಿ",
  "ginger-fresh": "ಹಸಿ ಶುಂಠಿ",
  "kasuri-methi": "ಕಸೂರಿ ಮೇಥಿ",
  "mace": "ಜಾಪತ್ರೆ",
  "mustard": "ಸಾಸಿವೆ",
  "nutmeg": "ಜಾಯಿಕಾಯಿ",
  "pepper": "ಕರಿಮೆಣಸು",
  "poppy-seeds": "ಗಸಗಸೆ",
  "pudhina-dry": "ಒಣ ಪುದೀನಾ",
  "salt": "ಉಪ್ಪು",
  "crystal-sea-salt": "ಕಲ್ಲು ಉಪ್ಪು",
  "soda": "ಅಡುಗೆ ಸೋಡಾ",
  "star-anise": "ಚಕ್ರ ಮೊಗ್ಗು",
  "stone-flower": "ಕಲ್ಲು ಹೂವು",
  "turmeric": "ಅರಿಶಿನ ಕೊಂಬು",
  "turmeric-powder": "ಅರಿಶಿನ ಪುಡಿ",
  "yellow-mustard": "ಹಳದಿ ಸಾಸಿವೆ",
  "shahi-jeera": "ಶಾಹಿ ಜೀರಿಗೆ",
  "gingelly-oil": "ಎಳ್ಳೆಣ್ಣೆ",
  "sunflower-oil": "ಸೂರ್ಯಕಾಂತಿ ಎಣ್ಣೆ",
  "milk-powder": "ಹಾಲಿನ ಪುಡಿ",
  "badam": "ಬಾದಾಮಿ",
  "cashew": "ಗೋಡಂಬಿ",
  "golden-raisins": "ಒಣ ದ್ರಾಕ್ಷಿ",
  "ground-nut": "ಕಡಲೆಕಾಯಿ ಬೀಜ",
  "coconut-dry": "ಒಣ ಕೊಬ್ಬರಿ",
  "sesame-seeds": "ಎಳ್ಳು",
  "white-sesame-seeds": "ಬಿಳಿ ಎಳ್ಳು",
  "black-sesame-seeds": "ಕಪ್ಪು ಎಳ್ಳು",
  "jaggery": "ಬೆಲ್ಲ",
  "palm-jaggery": "ತಾಳೆ ಬೆಲ್ಲ (ಕರುಪಟ್ಟಿ)",
  "sugar": "ಸಕ್ಕರೆ",
  "tamarind": "ಹುಣಸೆಹಣ್ಣು",
  "tamarind-paste": "ಹುಣಸೆ ಪೇಸ್ಟ್",
  "roasted-vermicelli": "ಹುರಿದ ಶಾವಿಗೆ",
  "sago-sabudana": "ಸಬ್ಬಕ್ಕಿ",
  "urad-appalam": "ಉದ್ದಿನ ಹಪ್ಪಳ",
  "sundried-vathal": "ಒಣಗಿಸಿದ ಬಾಳಕ / ಸಂಡಿಗೆ",
  "camphor": "ಕರ್ಪೂರ"
};

// Merged 103-item mill price sheet (INR per kg):
// Includes all 74 items from your mill price list + the remaining South Indian dry staples.
// defaultQty4 = monthly ration (kg) for a family of 4.
const DEFAULT_PRODUCTS = [
  // 1. Rice, Millets & Grains
  { id: "rice-regular", name: "RICE", category: "rice", millName: "Kaveri Paddy Mill", stepKg: 1, defaultQty4: 10, millPricePerKg: 45, retailPricePerKg: 56 },
  { id: "sona-masoori-rice", name: "SONA MASOORI RAW RICE", category: "rice", millName: "Kaveri Paddy Mill", stepKg: 1, defaultQty4: 8, millPricePerKg: 52, retailPricePerKg: 65 },
  { id: "ponni-raw-rice", name: "PONNI RAW RICE", category: "rice", millName: "Kaveri Paddy Mill", stepKg: 1, defaultQty4: 4, millPricePerKg: 55, retailPricePerKg: 69 },
  { id: "boiled-rice", name: "BOILED RICE", category: "rice", millName: "Kaveri Paddy Mill", stepKg: 1, defaultQty4: 6, millPricePerKg: 53, retailPricePerKg: 66 },
  { id: "idli-rice", name: "IDLI RICE", category: "rice", millName: "Thanjavur Rice Mill", stepKg: 1, defaultQty4: 5, millPricePerKg: 50, retailPricePerKg: 62 },
  { id: "red-rice", name: "RED RICE", category: "rice", millName: "Palakkad Heritage Mill", stepKg: 1, defaultQty4: 2, millPricePerKg: 65, retailPricePerKg: 81 },
  { id: "basmati-rice", name: "BASMATI RICE", category: "rice", millName: "Riverbend Rice Mill", stepKg: 1, defaultQty4: 2, millPricePerKg: 95, retailPricePerKg: 119 },
  { id: "poha-aval", name: "BEATEN RICE / POHA (AVAL)", category: "rice", millName: "Kaveri Paddy Mill", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 54, retailPricePerKg: 68 },
  { id: "wheat", name: "WHEAT", category: "rice", millName: "Valley Chakki Mill", stepKg: 1, defaultQty4: 4, millPricePerKg: 35, retailPricePerKg: 44 },
  { id: "idli-rava", name: "IDLI RAVA", category: "rice", millName: "Thanjavur Rice Mill", stepKg: 1, defaultQty4: 2, millPricePerKg: 45, retailPricePerKg: 56 },
  { id: "rava", name: "RAVA", category: "rice", millName: "Midlands Roller Mill", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 40, retailPricePerKg: 50 },
  { id: "bombay-rava-fine", name: "BOMBAY RAVA (FINE SOOJI)", category: "rice", millName: "Midlands Roller Mill", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 46, retailPricePerKg: 58 },
  { id: "bansi-rava", name: "BANSI RAVA (BROKEN WHEAT)", category: "rice", millName: "Midlands Roller Mill", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 52, retailPricePerKg: 65 },
  { id: "ragi", name: "RAGI", category: "rice", millName: "Deccan Millet Co-op", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 50, retailPricePerKg: 62 },
  { id: "foxtail-millet", name: "FOXTAIL MILLET", category: "rice", millName: "Deccan Millet Co-op", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 120, retailPricePerKg: 150 },
  { id: "kodo-millet", name: "KODO MILLET", category: "rice", millName: "Deccan Millet Co-op", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 95, retailPricePerKg: 119 },
  { id: "little-millet", name: "LITTLE MILLET (SAMAI)", category: "rice", millName: "Deccan Millet Co-op", stepKg: 0.5, defaultQty4: 0.5, millPricePerKg: 92, retailPricePerKg: 115 },
  { id: "barnyard-millet", name: "BARNYARD MILLET (KUTHIRAIVALI)", category: "rice", millName: "Deccan Millet Co-op", stepKg: 0.5, defaultQty4: 0.5, millPricePerKg: 94, retailPricePerKg: 118 },
  { id: "pearl-millet", name: "PEARL MILLET", category: "rice", millName: "Deccan Millet Co-op", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 35, retailPricePerKg: 44 },
  { id: "sorghum", name: "SORGHUM", category: "rice", millName: "Deccan Millet Co-op", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 60, retailPricePerKg: 75 },
  { id: "barley", name: "BARLEY", category: "rice", millName: "Highland Grain Co-op", stepKg: 0.25, defaultQty4: 0.5, millPricePerKg: 75, retailPricePerKg: 94 },
  { id: "rolled-oats", name: "ROLLED OATS", category: "rice", millName: "Highland Grain Co-op", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 120, retailPricePerKg: 150 },

  // 2. Lentils, Pulses & Flours
  { id: "toor-dhal", name: "TOOR DHAL", category: "pulses", millName: "Deccan Dal Mill", stepKg: 0.5, defaultQty4: 3, millPricePerKg: 144, retailPricePerKg: 180 },
  { id: "urad-dal", name: "URAD DAL", category: "pulses", millName: "Greenfield Pulse Mill", stepKg: 0.5, defaultQty4: 2, millPricePerKg: 130, retailPricePerKg: 162 },
  { id: "split-urad-dal", name: "SPLIT URAD DAL", category: "pulses", millName: "Greenfield Pulse Mill", stepKg: 0.5, defaultQty4: 0.5, millPricePerKg: 130, retailPricePerKg: 162 },
  { id: "bg-dal", name: "BG DAL", category: "pulses", millName: "Deccan Dal Mill", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 97, retailPricePerKg: 121 },
  { id: "yellow-moong-dal", name: "YELLOW MOONG DAL (PASI PARUPPU)", category: "pulses", millName: "Deccan Dal Mill", stepKg: 0.5, defaultQty4: 1.5, millPricePerKg: 112, retailPricePerKg: 140 },
  { id: "mung-bean", name: "MUNG BEAN", category: "pulses", millName: "Greenfield Pulse Mill", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 120, retailPricePerKg: 150 },
  { id: "chickpeas", name: "CHICKPEAS", category: "pulses", millName: "Greenfield Pulse Mill", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 80, retailPricePerKg: 100 },
  { id: "kala-chana", name: "KALA CHANA (BLACK CHICKPEAS)", category: "pulses", millName: "Greenfield Pulse Mill", stepKg: 0.5, defaultQty4: 0.5, millPricePerKg: 82, retailPricePerKg: 102 },
  { id: "karamani-lobia", name: "KARAMANI / BLACK-EYED PEAS", category: "pulses", millName: "Greenfield Pulse Mill", stepKg: 0.5, defaultQty4: 0.5, millPricePerKg: 92, retailPricePerKg: 115 },
  { id: "red-rajma", name: "RED RAJMA (KIDNEY BEANS)", category: "pulses", millName: "Greenfield Pulse Mill", stepKg: 0.5, defaultQty4: 0.5, millPricePerKg: 125, retailPricePerKg: 156 },
  { id: "horse-gram", name: "HORSE GRAM (KOLLU)", category: "pulses", millName: "Deccan Millet Co-op", stepKg: 0.25, defaultQty4: 0.25, millPricePerKg: 78, retailPricePerKg: 98 },
  { id: "fried-gram", name: "FRIED GRAM", category: "pulses", millName: "Deccan Dal Mill", stepKg: 0.25, defaultQty4: 0.5, millPricePerKg: 110, retailPricePerKg: 138 },
  { id: "whole-wheat-atta", name: "WHOLE WHEAT FLOUR (ATTA)", category: "pulses", millName: "Valley Chakki Mill", stepKg: 1, defaultQty4: 4, millPricePerKg: 38, retailPricePerKg: 48 },
  { id: "idiyappam-flour", name: "IDIYAPPAM / ROASTED RICE FLOUR", category: "pulses", millName: "Valley Chakki Mill", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 58, retailPricePerKg: 72 },
  { id: "raw-rice-flour", name: "RAW RICE FLOUR (ARISI MAAVU)", category: "pulses", millName: "Valley Chakki Mill", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 54, retailPricePerKg: 68 },
  { id: "ragi-flour", name: "RAGI FLOUR", category: "pulses", millName: "Deccan Millet Co-op", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 52, retailPricePerKg: 65 },
  { id: "besan-gram-flour", name: "BESAN / GRAM FLOUR", category: "pulses", millName: "Deccan Dal Mill", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 82, retailPricePerKg: 102 },
  { id: "roasted-gram-flour", name: "ROASTED GRAM FLOUR", category: "pulses", millName: "Deccan Dal Mill", stepKg: 0.25, defaultQty4: 0.5, millPricePerKg: 95, retailPricePerKg: 119 },
  { id: "corn-flour", name: "CORN FLOUR", category: "pulses", millName: "Midlands Roller Mill", stepKg: 0.25, defaultQty4: 0.5, millPricePerKg: 60, retailPricePerKg: 75 },

  // 3. Spices, Herbs & Seasonings
  { id: "amchur", name: "AMCHUR", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 540, retailPricePerKg: 810 },
  { id: "anar-dhana", name: "ANAR DHANA", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 350, retailPricePerKg: 525 },
  { id: "arisi-thippili", name: "ARISI THIPPILI", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.05, defaultQty4: 0.05, millPricePerKg: 0, retailPricePerKg: 0 },
  { id: "asafoetida", name: "ASAFOETIDA", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 2000, retailPricePerKg: 3000 },
  { id: "bay-leaf", name: "BAY LEAF", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 110, retailPricePerKg: 165 },
  { id: "black-salt", name: "BLACK SALT", category: "spices", millName: "Coastline Salt Pans", stepKg: 0.1, defaultQty4: 0.2, millPricePerKg: 28, retailPricePerKg: 42 },
  { id: "cardamom-black", name: "CARDAMOM BLACK", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 2000, retailPricePerKg: 3000 },
  { id: "cardamom-green", name: "CARDAMOM GREEN", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 3000, retailPricePerKg: 4500 },
  { id: "carrom-seeds", name: "CARROM SEEDS", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 210, retailPricePerKg: 315 },
  { id: "chilli-byadagi", name: "CHILLI BYADAGI", category: "spices", millName: "Guntur Spice Exchange", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 450, retailPricePerKg: 675 },
  { id: "chilli-green", name: "CHILLI GREEN", category: "spices", millName: "Local Farm Direct", stepKg: 0.25, defaultQty4: 1, millPricePerKg: 60, retailPricePerKg: 90 },
  { id: "chilli-guntur", name: "CHILLI GUNTUR", category: "spices", millName: "Guntur Spice Exchange", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 265, retailPricePerKg: 398 },
  { id: "chilli-powder-byadige", name: "CHILLI POWDER BYADIGE", category: "spices", millName: "Guntur Spice Exchange", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 540, retailPricePerKg: 810 },
  { id: "chilli-powder-guntur", name: "CHILLI POWDER GUNTUR", category: "spices", millName: "Guntur Spice Exchange", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 300, retailPricePerKg: 450 },
  { id: "cinnamon", name: "CINNAMON", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 260, retailPricePerKg: 390 },
  { id: "citric-acid", name: "CITRIC ACID", category: "spices", millName: "Pantry Bulk Co-op", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 200, retailPricePerKg: 300 },
  { id: "cloves", name: "CLOVES", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 900, retailPricePerKg: 1350 },
  { id: "coriander-leaves", name: "CORIANDER LEAVES", category: "spices", millName: "Local Farm Direct", stepKg: 0.25, defaultQty4: 1, millPricePerKg: 60, retailPricePerKg: 90 },
  { id: "coriander-seeds", name: "CORIANDER SEEDS", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.25, defaultQty4: 0.5, millPricePerKg: 195, retailPricePerKg: 292 },
  { id: "cumin", name: "CUMIN", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 300, retailPricePerKg: 450 },
  { id: "curry-leaves-dry", name: "CURRY LEAVES DRY", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 800, retailPricePerKg: 1200 },
  { id: "fennel-seeds", name: "FENNEL SEEDS", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 240, retailPricePerKg: 360 },
  { id: "fenugreek-seeds", name: "FENUGREEK SEEDS", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 80, retailPricePerKg: 120 },
  { id: "garlic", name: "GARLIC", category: "spices", millName: "Local Farm Direct", stepKg: 0.25, defaultQty4: 1, millPricePerKg: 60, retailPricePerKg: 90 },
  { id: "ginger-dry", name: "GINGER(DRY)", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 360, retailPricePerKg: 540 },
  { id: "ginger-fresh", name: "GINGER(FRESH)", category: "spices", millName: "Local Farm Direct", stepKg: 0.25, defaultQty4: 1, millPricePerKg: 60, retailPricePerKg: 90 },
  { id: "kasuri-methi", name: "KASURI METHI", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 200, retailPricePerKg: 300 },
  { id: "mace", name: "MACE", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 2100, retailPricePerKg: 3150 },
  { id: "mustard", name: "MUSTARD", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 90, retailPricePerKg: 135 },
  { id: "nutmeg", name: "NUTMEG", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 780, retailPricePerKg: 1170 },
  { id: "pepper", name: "PEPPER", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.05, defaultQty4: 0.2, millPricePerKg: 850, retailPricePerKg: 1275 },
  { id: "poppy-seeds", name: "POPPY SEEDS (KHAS KHAS)", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 980, retailPricePerKg: 1470 },
  { id: "pudhina-dry", name: "PUDHINA DRY", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 160, retailPricePerKg: 240 },
  { id: "salt", name: "SALT", category: "spices", millName: "Coastline Salt Pans", stepKg: 0.5, defaultQty4: 2, millPricePerKg: 10, retailPricePerKg: 15 },
  { id: "crystal-sea-salt", name: "CRYSTAL SEA SALT (KALLU UPPU)", category: "spices", millName: "Coastline Salt Pans", stepKg: 1, defaultQty4: 1, millPricePerKg: 18, retailPricePerKg: 27 },
  { id: "soda", name: "SODA", category: "spices", millName: "Pantry Bulk Co-op", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 60, retailPricePerKg: 90 },
  { id: "star-anise", name: "STAR ANISE", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 800, retailPricePerKg: 1200 },
  { id: "stone-flower", name: "STONE FLOWER", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 540, retailPricePerKg: 810 },
  { id: "turmeric", name: "TURMERIC", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.2, millPricePerKg: 200, retailPricePerKg: 300 },
  { id: "turmeric-powder", name: "TURMERIC POWDER", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 240, retailPricePerKg: 360 },
  { id: "yellow-mustard", name: "YELLOW MUSTARD", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 110, retailPricePerKg: 165 },
  { id: "shahi-jeera", name: "SHAHI JEERA", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 900, retailPricePerKg: 1350 },

  // 4. Cooking Oils & Dairy
  { id: "gingelly-oil", name: "GINGELLY OIL", category: "oils", millName: "Sunpress Village Oilery", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 300, retailPricePerKg: 420 },
  { id: "sunflower-oil", name: "SUNFLOWER OIL", category: "oils", millName: "Sunpress Village Oilery", stepKg: 0.5, defaultQty4: 3, millPricePerKg: 180, retailPricePerKg: 252 },
  { id: "milk-powder", name: "MILK POWDER", category: "oils", millName: "Dairy Co-op", stepKg: 0.25, defaultQty4: 0.5, millPricePerKg: 450, retailPricePerKg: 630 },

  // 5. Nuts, Sweeteners, Tamarind & Pantry
  { id: "badam", name: "BADAM", category: "pantry", millName: "Dry Fruit Co-op", stepKg: 0.25, defaultQty4: 0.5, millPricePerKg: 700, retailPricePerKg: 1050 },
  { id: "cashew", name: "CASHEW", category: "pantry", millName: "Konkan Cashew Co-op", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 700, retailPricePerKg: 1050 },
  { id: "golden-raisins", name: "GOLDEN RAISINS", category: "pantry", millName: "Sangli Vineyard Co-op", stepKg: 0.25, defaultQty4: 0.25, millPricePerKg: 320, retailPricePerKg: 480 },
  { id: "ground-nut", name: "GROUND NUT", category: "pantry", millName: "Sunpress Village Oilery", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 158, retailPricePerKg: 237 },
  { id: "coconut-dry", name: "COCONUT DRY", category: "pantry", millName: "Pollachi Coconut Collective", stepKg: 0.25, defaultQty4: 0.5, millPricePerKg: 380, retailPricePerKg: 570 },
  { id: "sesame-seeds", name: "SESAME SEEDS", category: "pantry", millName: "Sunpress Village Oilery", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 155, retailPricePerKg: 232 },
  { id: "white-sesame-seeds", name: "WHITE SESAME SEEDS", category: "pantry", millName: "Sunpress Village Oilery", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 145, retailPricePerKg: 218 },
  { id: "black-sesame-seeds", name: "BLACK SESAME SEEDS", category: "pantry", millName: "Sunpress Village Oilery", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 195, retailPricePerKg: 292 },
  { id: "jaggery", name: "JAGGERY", category: "pantry", millName: "CanePress Cooperative", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 70, retailPricePerKg: 105 },
  { id: "palm-jaggery", name: "PALM JAGGERY (KARUPATTI)", category: "pantry", millName: "Tirunelveli Palm Co-op", stepKg: 0.5, defaultQty4: 0.5, millPricePerKg: 190, retailPricePerKg: 285 },
  { id: "sugar", name: "SUGAR", category: "pantry", millName: "CanePress Cooperative", stepKg: 0.5, defaultQty4: 1.5, millPricePerKg: 60, retailPricePerKg: 90 },
  { id: "tamarind", name: "TAMARIND", category: "pantry", millName: "Dharmapuri Tamarind Co-op", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 140, retailPricePerKg: 210 },
  { id: "tamarind-paste", name: "TAMARIND PASTE", category: "pantry", millName: "Dharmapuri Tamarind Co-op", stepKg: 0.25, defaultQty4: 0.5, millPricePerKg: 100, retailPricePerKg: 150 },
  { id: "roasted-vermicelli", name: "ROASTED VERMICELLI (SEMIYA)", category: "pantry", millName: "Midlands Roller Mill", stepKg: 0.5, defaultQty4: 0.5, millPricePerKg: 68, retailPricePerKg: 102 },
  { id: "sago-sabudana", name: "SAGO / SABUDANA", category: "pantry", millName: "Salem Tapioca Mill", stepKg: 0.5, defaultQty4: 0.5, millPricePerKg: 72, retailPricePerKg: 108 },
  { id: "urad-appalam", name: "URAD APPALAM (PAPAD)", category: "pantry", millName: "Madurai Home Collective", stepKg: 0.25, defaultQty4: 0.25, millPricePerKg: 180, retailPricePerKg: 270 },
  { id: "sundried-vathal", name: "SUN-DRIED VATHAL", category: "pantry", millName: "Madurai Home Collective", stepKg: 0.25, defaultQty4: 0.25, millPricePerKg: 240, retailPricePerKg: 360 },
  { id: "camphor", name: "CAMPHOR", category: "pantry", millName: "Pantry Bulk Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 2000, retailPricePerKg: 3000 }
];

const DROP_HUBS = [
  {
    name: "Oakwood Community Porch",
    zone: "North Oakwood · 14 Oakwood Ave",
    window: "Saturdays, 8:00 AM – 12:00 PM",
    steward: "Meera & Dan (Stewards)",
    capacity: "58 / 70 family slots filled"
  },
  {
    name: "Maple Street Co-op Garage",
    zone: "Central Maple · 218 Maple St",
    window: "Saturdays, 4:00 PM – 7:00 PM",
    steward: "Tariq H. (Steward)",
    capacity: "49 / 60 family slots filled"
  },
  {
    name: "Riverside School Gate",
    zone: "East Riverside · 90 River Rd",
    window: "Sundays, 9:00 AM – 1:00 PM",
    steward: "Elena & Sam (Stewards)",
    capacity: "35 / 50 family slots filled"
  }
];

// Shared live store backed by localStorage so Admin edits reflect immediately on the Storefront
const VGroStore = {
  KEYS: {
    CATALOG: "vgro_admin_catalog_v2",
    SETTINGS: "vgro_admin_settings_v2"
  },
  getCatalog() {
    try {
      const raw = localStorage.getItem(this.KEYS.CATALOG);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to defaults
    }
    return DEFAULT_PRODUCTS.map((p) => ({ ...p }));
  },
  saveCatalog(products) {
    localStorage.setItem(this.KEYS.CATALOG, JSON.stringify(products));
  },
  getSettings() {
    try {
      const raw = localStorage.getItem(this.KEYS.SETTINGS);
      if (raw) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
      }
    } catch {
      // Fallback to defaults
    }
    return { ...DEFAULT_SETTINGS };
  },
  saveSettings(settings) {
    localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(settings));
  },
  resetAll() {
    localStorage.removeItem(this.KEYS.CATALOG);
    localStorage.removeItem(this.KEYS.SETTINGS);
  }
};
