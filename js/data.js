// Default settings & transparent flat handling charge per kg (in INR)
const DEFAULT_SETTINGS = {
  handlingFeePerKg: 10,
  whatsappPhone: "",
  googleSheetWebhookUrl: ""
};

const CATEGORY_LABELS = {
  rice: "1. Rice, Millets & Grains",
  pulses: "2. Lentils, Pulses & Flours",
  spices: "3. Spices, Herbs & Seasonings",
  oils: "4. Cooking Oils & Dairy",
  pantry: "5. Nuts, Sweeteners, Tamarind & Pantry"
};

// Merged 103-item mill price sheet (INR per kg):
// Includes all 74 items from your mill price list + the remaining South Indian dry staples.
// defaultQty4 = monthly ration (kg) for a family of 4.
const DEFAULT_PRODUCTS = [
  // 1. Rice, Millets & Grains
  { id: "rice-regular", name: "RICE", category: "rice", millName: "Kaveri Paddy Mill", stepKg: 1, defaultQty4: 10, millPricePerKg: 45, retailPricePerKg: 68 },
  { id: "sona-masoori-rice", name: "SONA MASOORI RAW RICE", category: "rice", millName: "Kaveri Paddy Mill", stepKg: 1, defaultQty4: 8, millPricePerKg: 52, retailPricePerKg: 78 },
  { id: "ponni-raw-rice", name: "PONNI RAW RICE", category: "rice", millName: "Kaveri Paddy Mill", stepKg: 1, defaultQty4: 4, millPricePerKg: 55, retailPricePerKg: 82 },
  { id: "boiled-rice", name: "BOILED RICE", category: "rice", millName: "Kaveri Paddy Mill", stepKg: 1, defaultQty4: 6, millPricePerKg: 53, retailPricePerKg: 78 },
  { id: "idli-rice", name: "IDLI RICE", category: "rice", millName: "Thanjavur Rice Mill", stepKg: 1, defaultQty4: 5, millPricePerKg: 50, retailPricePerKg: 75 },
  { id: "red-rice", name: "RED RICE", category: "rice", millName: "Palakkad Heritage Mill", stepKg: 1, defaultQty4: 2, millPricePerKg: 65, retailPricePerKg: 95 },
  { id: "basmati-rice", name: "BASMATI RICE", category: "rice", millName: "Riverbend Rice Mill", stepKg: 1, defaultQty4: 2, millPricePerKg: 95, retailPricePerKg: 145 },
  { id: "poha-aval", name: "BEATEN RICE / POHA (AVAL)", category: "rice", millName: "Kaveri Paddy Mill", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 54, retailPricePerKg: 85 },
  { id: "wheat", name: "WHEAT", category: "rice", millName: "Valley Chakki Mill", stepKg: 1, defaultQty4: 4, millPricePerKg: 35, retailPricePerKg: 54 },
  { id: "idli-rava", name: "IDLI RAVA", category: "rice", millName: "Thanjavur Rice Mill", stepKg: 1, defaultQty4: 2, millPricePerKg: 45, retailPricePerKg: 68 },
  { id: "rava", name: "RAVA", category: "rice", millName: "Midlands Roller Mill", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 40, retailPricePerKg: 62 },
  { id: "bombay-rava-fine", name: "BOMBAY RAVA (FINE SOOJI)", category: "rice", millName: "Midlands Roller Mill", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 46, retailPricePerKg: 72 },
  { id: "bansi-rava", name: "BANSI RAVA (BROKEN WHEAT)", category: "rice", millName: "Midlands Roller Mill", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 52, retailPricePerKg: 80 },
  { id: "ragi", name: "RAGI", category: "rice", millName: "Deccan Millet Co-op", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 50, retailPricePerKg: 78 },
  { id: "foxtail-millet", name: "FOXTAIL MILLET", category: "rice", millName: "Deccan Millet Co-op", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 120, retailPricePerKg: 175 },
  { id: "kodo-millet", name: "KODO MILLET", category: "rice", millName: "Deccan Millet Co-op", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 95, retailPricePerKg: 145 },
  { id: "little-millet", name: "LITTLE MILLET (SAMAI)", category: "rice", millName: "Deccan Millet Co-op", stepKg: 0.5, defaultQty4: 0.5, millPricePerKg: 92, retailPricePerKg: 148 },
  { id: "barnyard-millet", name: "BARNYARD MILLET (KUTHIRAIVALI)", category: "rice", millName: "Deccan Millet Co-op", stepKg: 0.5, defaultQty4: 0.5, millPricePerKg: 94, retailPricePerKg: 152 },
  { id: "pearl-millet", name: "PEARL MILLET", category: "rice", millName: "Deccan Millet Co-op", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 35, retailPricePerKg: 58 },
  { id: "sorghum", name: "SORGHUM", category: "rice", millName: "Deccan Millet Co-op", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 60, retailPricePerKg: 92 },
  { id: "barley", name: "BARLEY", category: "rice", millName: "Highland Grain Co-op", stepKg: 0.25, defaultQty4: 0.5, millPricePerKg: 75, retailPricePerKg: 115 },
  { id: "rolled-oats", name: "ROLLED OATS", category: "rice", millName: "Highland Grain Co-op", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 120, retailPricePerKg: 185 },

  // 2. Lentils, Pulses & Flours
  { id: "toor-dhal", name: "TOOR DHAL", category: "pulses", millName: "Deccan Dal Mill", stepKg: 0.5, defaultQty4: 3, millPricePerKg: 144, retailPricePerKg: 205 },
  { id: "urad-dal", name: "URAD DAL", category: "pulses", millName: "Greenfield Pulse Mill", stepKg: 0.5, defaultQty4: 2, millPricePerKg: 130, retailPricePerKg: 190 },
  { id: "split-urad-dal", name: "SPLIT URAD DAL", category: "pulses", millName: "Greenfield Pulse Mill", stepKg: 0.5, defaultQty4: 0.5, millPricePerKg: 130, retailPricePerKg: 190 },
  { id: "bg-dal", name: "BG DAL", category: "pulses", millName: "Deccan Dal Mill", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 97, retailPricePerKg: 145 },
  { id: "yellow-moong-dal", name: "YELLOW MOONG DAL (PASI PARUPPU)", category: "pulses", millName: "Deccan Dal Mill", stepKg: 0.5, defaultQty4: 1.5, millPricePerKg: 112, retailPricePerKg: 165 },
  { id: "mung-bean", name: "MUNG BEAN", category: "pulses", millName: "Greenfield Pulse Mill", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 120, retailPricePerKg: 175 },
  { id: "chickpeas", name: "CHICKPEAS", category: "pulses", millName: "Greenfield Pulse Mill", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 80, retailPricePerKg: 125 },
  { id: "kala-chana", name: "KALA CHANA (BLACK CHICKPEAS)", category: "pulses", millName: "Greenfield Pulse Mill", stepKg: 0.5, defaultQty4: 0.5, millPricePerKg: 82, retailPricePerKg: 125 },
  { id: "karamani-lobia", name: "KARAMANI / BLACK-EYED PEAS", category: "pulses", millName: "Greenfield Pulse Mill", stepKg: 0.5, defaultQty4: 0.5, millPricePerKg: 92, retailPricePerKg: 140 },
  { id: "red-rajma", name: "RED RAJMA (KIDNEY BEANS)", category: "pulses", millName: "Greenfield Pulse Mill", stepKg: 0.5, defaultQty4: 0.5, millPricePerKg: 125, retailPricePerKg: 185 },
  { id: "horse-gram", name: "HORSE GRAM (KOLLU)", category: "pulses", millName: "Deccan Millet Co-op", stepKg: 0.25, defaultQty4: 0.25, millPricePerKg: 78, retailPricePerKg: 120 },
  { id: "fried-gram", name: "FRIED GRAM", category: "pulses", millName: "Deccan Dal Mill", stepKg: 0.25, defaultQty4: 0.5, millPricePerKg: 110, retailPricePerKg: 165 },
  { id: "whole-wheat-atta", name: "WHOLE WHEAT FLOUR (ATTA)", category: "pulses", millName: "Valley Chakki Mill", stepKg: 1, defaultQty4: 4, millPricePerKg: 38, retailPricePerKg: 58 },
  { id: "idiyappam-flour", name: "IDIYAPPAM / ROASTED RICE FLOUR", category: "pulses", millName: "Valley Chakki Mill", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 58, retailPricePerKg: 90 },
  { id: "raw-rice-flour", name: "RAW RICE FLOUR (ARISI MAAVU)", category: "pulses", millName: "Valley Chakki Mill", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 54, retailPricePerKg: 84 },
  { id: "ragi-flour", name: "RAGI FLOUR", category: "pulses", millName: "Deccan Millet Co-op", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 52, retailPricePerKg: 82 },
  { id: "besan-gram-flour", name: "BESAN / GRAM FLOUR", category: "pulses", millName: "Deccan Dal Mill", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 82, retailPricePerKg: 125 },
  { id: "roasted-gram-flour", name: "ROASTED GRAM FLOUR", category: "pulses", millName: "Deccan Dal Mill", stepKg: 0.25, defaultQty4: 0.5, millPricePerKg: 95, retailPricePerKg: 145 },
  { id: "corn-flour", name: "CORN FLOUR", category: "pulses", millName: "Midlands Roller Mill", stepKg: 0.25, defaultQty4: 0.5, millPricePerKg: 60, retailPricePerKg: 95 },

  // 3. Spices, Herbs & Seasonings
  { id: "amchur", name: "AMCHUR", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 540, retailPricePerKg: 780 },
  { id: "anar-dhana", name: "ANAR DHANA", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 350, retailPricePerKg: 520 },
  { id: "arisi-thippili", name: "ARISI THIPPILI", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.05, defaultQty4: 0.05, millPricePerKg: 0, retailPricePerKg: 0 },
  { id: "asafoetida", name: "ASAFOETIDA", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 2000, retailPricePerKg: 2800 },
  { id: "bay-leaf", name: "BAY LEAF", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 110, retailPricePerKg: 180 },
  { id: "black-salt", name: "BLACK SALT", category: "spices", millName: "Coastline Salt Pans", stepKg: 0.1, defaultQty4: 0.2, millPricePerKg: 28, retailPricePerKg: 50 },
  { id: "cardamom-black", name: "CARDAMOM BLACK", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 2000, retailPricePerKg: 2850 },
  { id: "cardamom-green", name: "CARDAMOM GREEN", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 3000, retailPricePerKg: 4200 },
  { id: "carrom-seeds", name: "CARROM SEEDS", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 210, retailPricePerKg: 320 },
  { id: "chilli-byadagi", name: "CHILLI BYADAGI", category: "spices", millName: "Guntur Spice Exchange", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 450, retailPricePerKg: 650 },
  { id: "chilli-green", name: "CHILLI GREEN", category: "spices", millName: "Local Farm Direct", stepKg: 0.25, defaultQty4: 1, millPricePerKg: 60, retailPricePerKg: 95 },
  { id: "chilli-guntur", name: "CHILLI GUNTUR", category: "spices", millName: "Guntur Spice Exchange", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 265, retailPricePerKg: 390 },
  { id: "chilli-powder-byadige", name: "CHILLI POWDER BYADIGE", category: "spices", millName: "Guntur Spice Exchange", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 540, retailPricePerKg: 780 },
  { id: "chilli-powder-guntur", name: "CHILLI POWDER GUNTUR", category: "spices", millName: "Guntur Spice Exchange", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 300, retailPricePerKg: 450 },
  { id: "cinnamon", name: "CINNAMON", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 260, retailPricePerKg: 400 },
  { id: "citric-acid", name: "CITRIC ACID", category: "spices", millName: "Pantry Bulk Co-op", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 200, retailPricePerKg: 310 },
  { id: "cloves", name: "CLOVES", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 900, retailPricePerKg: 1320 },
  { id: "coriander-leaves", name: "CORIANDER LEAVES", category: "spices", millName: "Local Farm Direct", stepKg: 0.25, defaultQty4: 1, millPricePerKg: 60, retailPricePerKg: 95 },
  { id: "coriander-seeds", name: "CORIANDER SEEDS", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.25, defaultQty4: 0.5, millPricePerKg: 195, retailPricePerKg: 295 },
  { id: "cumin", name: "CUMIN", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 300, retailPricePerKg: 450 },
  { id: "curry-leaves-dry", name: "CURRY LEAVES DRY", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 800, retailPricePerKg: 1150 },
  { id: "fennel-seeds", name: "FENNEL SEEDS", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 240, retailPricePerKg: 360 },
  { id: "fenugreek-seeds", name: "FENUGREEK SEEDS", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 80, retailPricePerKg: 130 },
  { id: "garlic", name: "GARLIC", category: "spices", millName: "Local Farm Direct", stepKg: 0.25, defaultQty4: 1, millPricePerKg: 60, retailPricePerKg: 110 },
  { id: "ginger-dry", name: "GINGER(DRY)", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 360, retailPricePerKg: 540 },
  { id: "ginger-fresh", name: "GINGER(FRESH)", category: "spices", millName: "Local Farm Direct", stepKg: 0.25, defaultQty4: 1, millPricePerKg: 60, retailPricePerKg: 100 },
  { id: "kasuri-methi", name: "KASURI METHI", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 200, retailPricePerKg: 320 },
  { id: "mace", name: "MACE", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 2100, retailPricePerKg: 2950 },
  { id: "mustard", name: "MUSTARD", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 90, retailPricePerKg: 145 },
  { id: "nutmeg", name: "NUTMEG", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 780, retailPricePerKg: 1150 },
  { id: "pepper", name: "PEPPER", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.05, defaultQty4: 0.2, millPricePerKg: 850, retailPricePerKg: 1220 },
  { id: "poppy-seeds", name: "POPPY SEEDS (KHAS KHAS)", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 980, retailPricePerKg: 1450 },
  { id: "pudhina-dry", name: "PUDHINA DRY", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 160, retailPricePerKg: 250 },
  { id: "salt", name: "SALT", category: "spices", millName: "Coastline Salt Pans", stepKg: 0.5, defaultQty4: 2, millPricePerKg: 10, retailPricePerKg: 25 },
  { id: "crystal-sea-salt", name: "CRYSTAL SEA SALT (KALLU UPPU)", category: "spices", millName: "Coastline Salt Pans", stepKg: 1, defaultQty4: 1, millPricePerKg: 18, retailPricePerKg: 35 },
  { id: "soda", name: "SODA", category: "spices", millName: "Pantry Bulk Co-op", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 60, retailPricePerKg: 95 },
  { id: "star-anise", name: "STAR ANISE", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 800, retailPricePerKg: 1180 },
  { id: "stone-flower", name: "STONE FLOWER", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 540, retailPricePerKg: 790 },
  { id: "turmeric", name: "TURMERIC", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.2, millPricePerKg: 200, retailPricePerKg: 310 },
  { id: "turmeric-powder", name: "TURMERIC POWDER", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 240, retailPricePerKg: 360 },
  { id: "yellow-mustard", name: "YELLOW MUSTARD", category: "spices", millName: "SpiceHill Grinder", stepKg: 0.05, defaultQty4: 0.1, millPricePerKg: 110, retailPricePerKg: 175 },
  { id: "shahi-jeera", name: "SHAHI JEERA", category: "spices", millName: "Western Ghats Spice Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 900, retailPricePerKg: 1320 },

  // 4. Cooking Oils & Dairy
  { id: "gingelly-oil", name: "GINGELLY OIL", category: "oils", millName: "Sunpress Village Oilery", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 300, retailPricePerKg: 430 },
  { id: "sunflower-oil", name: "SUNFLOWER OIL", category: "oils", millName: "Sunpress Village Oilery", stepKg: 0.5, defaultQty4: 3, millPricePerKg: 180, retailPricePerKg: 260 },
  { id: "milk-powder", name: "MILK POWDER", category: "oils", millName: "Dairy Co-op", stepKg: 0.25, defaultQty4: 0.5, millPricePerKg: 450, retailPricePerKg: 640 },

  // 5. Nuts, Sweeteners, Tamarind & Pantry
  { id: "badam", name: "BADAM", category: "pantry", millName: "Dry Fruit Co-op", stepKg: 0.25, defaultQty4: 0.5, millPricePerKg: 700, retailPricePerKg: 1020 },
  { id: "cashew", name: "CASHEW", category: "pantry", millName: "Konkan Cashew Co-op", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 700, retailPricePerKg: 1050 },
  { id: "golden-raisins", name: "GOLDEN RAISINS", category: "pantry", millName: "Sangli Vineyard Co-op", stepKg: 0.25, defaultQty4: 0.25, millPricePerKg: 320, retailPricePerKg: 480 },
  { id: "ground-nut", name: "GROUND NUT", category: "pantry", millName: "Sunpress Village Oilery", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 158, retailPricePerKg: 230 },
  { id: "coconut-dry", name: "COCONUT DRY", category: "pantry", millName: "Pollachi Coconut Collective", stepKg: 0.25, defaultQty4: 0.5, millPricePerKg: 380, retailPricePerKg: 540 },
  { id: "sesame-seeds", name: "SESAME SEEDS", category: "pantry", millName: "Sunpress Village Oilery", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 155, retailPricePerKg: 240 },
  { id: "white-sesame-seeds", name: "WHITE SESAME SEEDS", category: "pantry", millName: "Sunpress Village Oilery", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 145, retailPricePerKg: 225 },
  { id: "black-sesame-seeds", name: "BLACK SESAME SEEDS", category: "pantry", millName: "Sunpress Village Oilery", stepKg: 0.05, defaultQty4: 0.25, millPricePerKg: 195, retailPricePerKg: 300 },
  { id: "jaggery", name: "JAGGERY", category: "pantry", millName: "CanePress Cooperative", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 70, retailPricePerKg: 110 },
  { id: "palm-jaggery", name: "PALM JAGGERY (KARUPATTI)", category: "pantry", millName: "Tirunelveli Palm Co-op", stepKg: 0.5, defaultQty4: 0.5, millPricePerKg: 190, retailPricePerKg: 295 },
  { id: "sugar", name: "SUGAR", category: "pantry", millName: "CanePress Cooperative", stepKg: 0.5, defaultQty4: 1.5, millPricePerKg: 60, retailPricePerKg: 85 },
  { id: "tamarind", name: "TAMARIND", category: "pantry", millName: "Dharmapuri Tamarind Co-op", stepKg: 0.5, defaultQty4: 1, millPricePerKg: 140, retailPricePerKg: 215 },
  { id: "tamarind-paste", name: "TAMARIND PASTE", category: "pantry", millName: "Dharmapuri Tamarind Co-op", stepKg: 0.25, defaultQty4: 0.5, millPricePerKg: 100, retailPricePerKg: 160 },
  { id: "roasted-vermicelli", name: "ROASTED VERMICELLI (SEMIYA)", category: "pantry", millName: "Midlands Roller Mill", stepKg: 0.5, defaultQty4: 0.5, millPricePerKg: 68, retailPricePerKg: 110 },
  { id: "sago-sabudana", name: "SAGO / SABUDANA", category: "pantry", millName: "Salem Tapioca Mill", stepKg: 0.5, defaultQty4: 0.5, millPricePerKg: 72, retailPricePerKg: 115 },
  { id: "urad-appalam", name: "URAD APPALAM (PAPAD)", category: "pantry", millName: "Madurai Home Collective", stepKg: 0.25, defaultQty4: 0.25, millPricePerKg: 180, retailPricePerKg: 280 },
  { id: "sundried-vathal", name: "SUN-DRIED VATHAL", category: "pantry", millName: "Madurai Home Collective", stepKg: 0.25, defaultQty4: 0.25, millPricePerKg: 240, retailPricePerKg: 380 },
  { id: "camphor", name: "CAMPHOR", category: "pantry", millName: "Pantry Bulk Co-op", stepKg: 0.025, defaultQty4: 0.05, millPricePerKg: 2000, retailPricePerKg: 2800 }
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
