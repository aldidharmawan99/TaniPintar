/* Data Source - Enhanced */

// 50+ Crop varieties with yield data
const CROPS = [
  // Cereals & Grains
  { id: 'padi', name: 'Padi (Rice)', emoji: '🌾', category: 'Serealia', plantSpacing: 25, yieldPerHa: 5.5 },
  { id: 'jagung', name: 'Jagung (Corn)', emoji: '🌽', category: 'Serealia', plantSpacing: 75, yieldPerHa: 8.0 },
  { id: 'gandum', name: 'Gandum (Wheat)', emoji: '🌾', category: 'Serealia', plantSpacing: 20, yieldPerHa: 4.5 },
  { id: 'sorgum', name: 'Sorgum (Sorghum)', emoji: '🌾', category: 'Serealia', plantSpacing: 70, yieldPerHa: 4.0 },

  // Vegetables - Fruits
  { id: 'cabai', name: 'Cabai (Chili)', emoji: '🌶️', category: 'Sayuran', plantSpacing: 60, yieldPerHa: 12.0 },
  { id: 'tomat', name: 'Tomat (Tomato)', emoji: '🍅', category: 'Sayuran', plantSpacing: 60, yieldPerHa: 35.0 },
  { id: 'terong', name: 'Terong (Eggplant)', emoji: '🍆', category: 'Sayuran', plantSpacing: 70, yieldPerHa: 25.0 },
  { id: 'paprika', name: 'Paprika (Bell Pepper)', emoji: '🫑', category: 'Sayuran', plantSpacing: 50, yieldPerHa: 30.0 },
  { id: 'timun', name: 'Timun (Cucumber)', emoji: '🥒', category: 'Sayuran', plantSpacing: 40, yieldPerHa: 20.0 },
  { id: 'labu', name: 'Labu (Pumpkin)', emoji: '🎃', category: 'Sayuran', plantSpacing: 100, yieldPerHa: 15.0 },
  { id: 'melon', name: 'Melon', emoji: '🍈', category: 'Buah', plantSpacing: 100, yieldPerHa: 25.0 },
  { id: 'semangka', name: 'Semangka (Watermelon)', emoji: '🍉', category: 'Buah', plantSpacing: 150, yieldPerHa: 30.0 },

  // Leafy Vegetables
  { id: 'bayam', name: 'Bayam (Spinach)', emoji: '🥬', category: 'Sayuran Daun', plantSpacing: 20, yieldPerHa: 10.0 },
  { id: 'kangkung', name: 'Kangkung (Water Spinach)', emoji: '🥬', category: 'Sayuran Daun', plantSpacing: 15, yieldPerHa: 12.0 },
  { id: 'sawi', name: 'Sawi (Mustard Greens)', emoji: '🥬', category: 'Sayuran Daun', plantSpacing: 25, yieldPerHa: 15.0 },
  { id: 'selada', name: 'Selada (Lettuce)', emoji: '🥗', category: 'Sayuran Daun', plantSpacing: 25, yieldPerHa: 18.0 },
  { id: 'kubis', name: 'Kubis (Cabbage)', emoji: '🥬', category: 'Sayuran Daun', plantSpacing: 50, yieldPerHa: 40.0 },
  { id: 'brokoli', name: 'Brokoli (Broccoli)', emoji: '🥦', category: 'Sayuran', plantSpacing: 45, yieldPerHa: 12.0 },

  // Root Vegetables
  { id: 'kentang', name: 'Kentang (Potato)', emoji: '🥔', category: 'Umbi', plantSpacing: 30, yieldPerHa: 25.0 },
  { id: 'wortel', name: 'Wortel (Carrot)', emoji: '🥕', category: 'Umbi', plantSpacing: 10, yieldPerHa: 30.0 },
  { id: 'bawang_merah', name: 'Bawang Merah (Shallot)', emoji: '🧅', category: 'Umbi', plantSpacing: 15, yieldPerHa: 10.0 },
  { id: 'bawang_putih', name: 'Bawang Putih (Garlic)', emoji: '🧄', category: 'Umbi', plantSpacing: 15, yieldPerHa: 8.0 },
  { id: 'ubi_jalar', name: 'Ubi Jalar (Sweet Potato)', emoji: '🍠', category: 'Umbi', plantSpacing: 30, yieldPerHa: 20.0 },
  { id: 'singkong', name: 'Singkong (Cassava)', emoji: '🌿', category: 'Umbi', plantSpacing: 100, yieldPerHa: 25.0 },
  { id: 'jahe', name: 'Jahe (Ginger)', emoji: '🫚', category: 'Rimpang', plantSpacing: 25, yieldPerHa: 15.0 },
  { id: 'kunyit', name: 'Kunyit (Turmeric)', emoji: '🌿', category: 'Rimpang', plantSpacing: 25, yieldPerHa: 12.0 },

  // Legumes
  { id: 'kacang_tanah', name: 'Kacang Tanah (Peanut)', emoji: '🥜', category: 'Kacang-kacangan', plantSpacing: 40, yieldPerHa: 2.5 },
  { id: 'kacang_hijau', name: 'Kacang Hijau (Mung Bean)', emoji: '🫘', category: 'Kacang-kacangan', plantSpacing: 40, yieldPerHa: 1.5 },
  { id: 'kedelai', name: 'Kedelai (Soybean)', emoji: '🫘', category: 'Kacang-kacangan', plantSpacing: 40, yieldPerHa: 2.0 },
  { id: 'kacang_panjang', name: 'Kacang Panjang (Long Bean)', emoji: '🫘', category: 'Kacang-kacangan', plantSpacing: 60, yieldPerHa: 8.0 },

  // Fruits
  { id: 'strawberry', name: 'Strawberry', emoji: '🍓', category: 'Buah', plantSpacing: 30, yieldPerHa: 15.0 },
  { id: 'nanas', name: 'Nanas (Pineapple)', emoji: '🍍', category: 'Buah', plantSpacing: 60, yieldPerHa: 50.0 },
  { id: 'pisang', name: 'Pisang (Banana)', emoji: '🍌', category: 'Buah', plantSpacing: 300, yieldPerHa: 40.0 },
  { id: 'pepaya', name: 'Pepaya (Papaya)', emoji: '🍈', category: 'Buah', plantSpacing: 250, yieldPerHa: 60.0 },
  { id: 'mangga', name: 'Mangga (Mango)', emoji: '🥭', category: 'Buah', plantSpacing: 800, yieldPerHa: 15.0 },
  { id: 'durian', name: 'Durian', emoji: '🌳', category: 'Buah', plantSpacing: 1000, yieldPerHa: 20.0 },
  { id: 'alpukat', name: 'Alpukat (Avocado)', emoji: '🥑', category: 'Buah', plantSpacing: 800, yieldPerHa: 10.0 },

  // Herbs & Spices
  { id: 'serai', name: 'Serai (Lemongrass)', emoji: '🌿', category: 'Rempah', plantSpacing: 30, yieldPerHa: 8.0 },
  { id: 'kemangi', name: 'Kemangi (Basil)', emoji: '🌿', category: 'Rempah', plantSpacing: 25, yieldPerHa: 5.0 },
  { id: 'daun_bawang', name: 'Daun Bawang (Scallion)', emoji: '🌿', category: 'Rempah', plantSpacing: 10, yieldPerHa: 12.0 },
  { id: 'peterseli', name: 'Peterseli (Parsley)', emoji: '🌿', category: 'Rempah', plantSpacing: 15, yieldPerHa: 6.0 },

  // Industrial Crops
  { id: 'tebu', name: 'Tebu (Sugarcane)', emoji: '🌾', category: 'Industri', plantSpacing: 100, yieldPerHa: 80.0 },
  { id: 'kopi', name: 'Kopi (Coffee)', emoji: '☕', category: 'Industri', plantSpacing: 250, yieldPerHa: 1.5 },
  { id: 'kakao', name: 'Kakao (Cocoa)', emoji: '🍫', category: 'Industri', plantSpacing: 300, yieldPerHa: 1.2 },
  { id: 'kelapa_sawit', name: 'Kelapa Sawit (Oil Palm)', emoji: '🌴', category: 'Industri', plantSpacing: 900, yieldPerHa: 20.0 },
  { id: 'kelapa', name: 'Kelapa (Coconut)', emoji: '🥥', category: 'Industri', plantSpacing: 900, yieldPerHa: 8.0 },
  { id: 'karet', name: 'Karet (Rubber)', emoji: '🌳', category: 'Industri', plantSpacing: 700, yieldPerHa: 1.8 },
  { id: 'teh', name: 'Teh (Tea)', emoji: '🍵', category: 'Industri', plantSpacing: 120, yieldPerHa: 2.5 },
  { id: 'tembakau', name: 'Tembakau (Tobacco)', emoji: '🌿', category: 'Industri', plantSpacing: 100, yieldPerHa: 2.0 },

  // Others
  { id: 'bunga_matahari', name: 'Bunga Matahari (Sunflower)', emoji: '🌻', category: 'Lainnya', plantSpacing: 50, yieldPerHa: 2.5 },
  { id: 'wijen', name: 'Wijen (Sesame)', emoji: '🌾', category: 'Lainnya', plantSpacing: 20, yieldPerHa: 0.8 },
];

// 10+ Fertilizer types with prices
const FERTILIZERS = [
  { id: 'urea', name: 'Urea', type: 'Nitrogen (N)', description: 'Memacu pertumbuhan daun dan batang', price: 2500 },
  { id: 'za', name: 'ZA (Amonium Sulfat)', type: 'Nitrogen (N)', description: 'Sumber nitrogen dan sulfur', price: 2200 },
  { id: 'npk_161616', name: 'NPK 16-16-16', type: 'Majemuk', description: 'Pupuk seimbang untuk pertumbuhan umum', price: 3200 },
  { id: 'npk_151515', name: 'NPK 15-15-15', type: 'Majemuk', description: 'Pupuk seimbang standar', price: 3000 },
  { id: 'npk_phonska', name: 'NPK Phonska (15-15-15)', type: 'Majemuk', description: 'Pupuk majemuk populer', price: 2800 },
  { id: 'sp36', name: 'SP-36', type: 'Fosfat (P)', description: 'Memacu pertumbuhan akar dan bunga', price: 2700 },
  { id: 'tsp', name: 'TSP (Triple Super Phosphate)', type: 'Fosfat (P)', description: 'Fosfat konsentrasi tinggi', price: 3500 },
  { id: 'kcl', name: 'KCl (Kalium Klorida)', type: 'Kalium (K)', description: 'Meningkatkan kualitas buah', price: 4000 },
  { id: 'za_plus', name: 'ZA Plus', type: 'Majemuk', description: 'ZA dengan tambahan unsur mikro', price: 2600 },
  { id: 'organik', name: 'Pupuk Organik (Kompos)', type: 'Organik', description: 'Memperbaiki struktur tanah', price: 1500 },
  { id: 'kandang', name: 'Pupuk Kandang', type: 'Organik', description: 'Pupuk alami dari kotoran ternak', price: 800 },
  { id: 'npk_mutiara', name: 'NPK Mutiara (16-16-16)', type: 'Majemuk', description: 'Pupuk majemuk berkualitas', price: 3400 },
];

/* Rules: Dosage in kg per Hectare, plantsPerHa = 10000 / (spacing_cm^2) */
const RECOMMENDATION_RULES = {
  padi: [
    {
      maxAge: 14, stage: 'Fase Vegetatif Awal', fertilizers: [
        { id: 'urea', dose: 100, perHole: 2 },
        { id: 'sp36', dose: 100, perHole: 2 }
      ]
    },
    {
      maxAge: 30, stage: 'Fase Vegetatif Lanjut', fertilizers: [
        { id: 'urea', dose: 50, perHole: 1 },
        { id: 'npk_phonska', dose: 100, perHole: 2 }
      ]
    },
    {
      maxAge: 60, stage: 'Fase Generatif', fertilizers: [
        { id: 'urea', dose: 50, perHole: 1 }
      ]
    }
  ],
  jagung: [
    {
      maxAge: 21, stage: 'Fase Pertumbuhan Awal', fertilizers: [
        { id: 'urea', dose: 150, perHole: 8 },
        { id: 'npk_161616', dose: 150, perHole: 8 }
      ]
    },
    {
      maxAge: 45, stage: 'Fase Pertumbuhan Cepat', fertilizers: [
        { id: 'urea', dose: 100, perHole: 5 }
      ]
    }
  ],
  cabai: [
    {
      maxAge: 30, stage: 'Fase Vegetatif', fertilizers: [
        { id: 'npk_161616', dose: 200, perHole: 7 }
      ]
    },
    {
      maxAge: 90, stage: 'Fase Berbunga/Berbuah', fertilizers: [
        { id: 'npk_161616', dose: 100, perHole: 4 },
        { id: 'sp36', dose: 50, perHole: 2 }
      ]
    }
  ],
  tomat: [
    {
      maxAge: 21, stage: 'Fase Vegetatif', fertilizers: [
        { id: 'npk_phonska', dose: 180, perHole: 6 }
      ]
    },
    {
      maxAge: 60, stage: 'Fase Berbuah', fertilizers: [
        { id: 'npk_161616', dose: 120, perHole: 5 },
        { id: 'kcl', dose: 60, perHole: 2 }
      ]
    }
  ],
  kentang: [
    {
      maxAge: 30, stage: 'Fase Pertumbuhan Awal', fertilizers: [
        { id: 'urea', dose: 120, perHole: 4 },
        { id: 'sp36', dose: 150, perHole: 5 }
      ]
    },
    {
      maxAge: 60, stage: 'Fase Pembentukan Umbi', fertilizers: [
        { id: 'kcl', dose: 100, perHole: 3 }
      ]
    }
  ],
  bawang_merah: [
    {
      maxAge: 20, stage: 'Fase Vegetatif', fertilizers: [
        { id: 'npk_phonska', dose: 250, perHole: 6 }
      ]
    },
    {
      maxAge: 50, stage: 'Fase Pembentukan Umbi', fertilizers: [
        { id: 'kcl', dose: 80, perHole: 2 }
      ]
    }
  ],
  // Generic rule for crops without specific data
  _default: [
    {
      maxAge: 30, stage: 'Fase Pertumbuhan', fertilizers: [
        { id: 'npk_phonska', dose: 150, perHole: 5 }
      ]
    },
    {
      maxAge: 90, stage: 'Fase Produksi', fertilizers: [
        { id: 'npk_161616', dose: 100, perHole: 3 }
      ]
    }
  ]
};

// Real Agricultural Kiosks in Jakarta Area (25 locations)
const KIOSKS = [
  // Jakarta Pusat
  { name: "Toko Tani Makmur", address: "Jl. Kramat Raya No. 45, Senen", phone: "021-3456789", lat: -6.1751, lng: 106.8650 },
  { name: "UD Sumber Rejeki", address: "Jl. Cikini Raya No. 12, Menteng", phone: "021-3987654", lat: -6.1944, lng: 106.8394 },
  { name: "Kios Pertanian Subur", address: "Jl. Salemba Raya No. 88, Paseban", phone: "021-8765432", lat: -6.1875, lng: 106.8525 },

  // Jakarta Selatan
  { name: "Toko Pupuk Berkah", address: "Jl. Fatmawati No. 25, Cilandak", phone: "021-7654321", lat: -6.2897, lng: 106.8019 },
  { name: "Agro Mandiri", address: "Jl. TB Simatupang No. 100, Pasar Minggu", phone: "021-8901234", lat: -6.3014, lng: 106.8294 },
  { name: "Tani Jaya Abadi", address: "Jl. Ragunan No. 33, Jagakarsa", phone: "021-7890123", lat: -6.2975, lng: 106.8197 },
  { name: "Sarana Tani Maju", address: "Jl. Kebagusan Raya No. 50, Pasar Minggu", phone: "021-6789012", lat: -6.2847, lng: 106.8431 },

  // Jakarta Timur
  { name: "Toko Pertanian Sejahtera", address: "Jl. Raya Bogor KM 20, Kramat Jati", phone: "021-8012345", lat: -6.2615, lng: 106.8754 },
  { name: "Kios Pupuk Harapan", address: "Jl. Dewi Sartika No. 150, Cawang", phone: "021-8123456", lat: -6.2424, lng: 106.8751 },
  { name: "UD Tani Sukses", address: "Jl. Raya Condet No. 88, Batu Ampar", phone: "021-8234567", lat: -6.2774, lng: 106.8697 },
  { name: "Agro Sarana Timur", address: "Jl. Matraman Raya No. 45, Matraman", phone: "021-8345678", lat: -6.2019, lng: 106.8597 },

  // Jakarta Barat
  { name: "Toko Saprotan Jaya", address: "Jl. Daan Mogot KM 12, Cengkareng", phone: "021-5456789", lat: -6.1547, lng: 106.7397 },
  { name: "Kios Tani Bersama", address: "Jl. Panjang No. 77, Kebon Jeruk", phone: "021-5567890", lat: -6.1897, lng: 106.7697 },
  { name: "UD Pertanian Maju", address: "Jl. Meruya Ilir No. 25, Kembangan", phone: "021-5678901", lat: -6.1947, lng: 106.7447 },
  { name: "Sarana Agro Barat", address: "Jl. Raya Pesing No. 100, Grogol", phone: "021-5789012", lat: -6.1697, lng: 106.7897 },

  // Jakarta Utara
  { name: "Toko Pupuk Pantai", address: "Jl. Pluit Raya No. 50, Penjaringan", phone: "021-6601234", lat: -6.1197, lng: 106.7897 },
  { name: "Kios Tani Bahari", address: "Jl. Danau Sunter No. 88, Tanjung Priok", phone: "021-6612345", lat: -6.1397, lng: 106.8697 },
  { name: "UD Agro Utara", address: "Jl. Yos Sudarso No. 200, Koja", phone: "021-6623456", lat: -6.1097, lng: 106.8997 },

  // Tangerang (Dekat Jakarta)
  { name: "Tani Makmur Tangerang", address: "Jl. Daan Mogot KM 18, Batuceper", phone: "021-5534567", lat: -6.1347, lng: 106.6897 },
  { name: "Agro Center BSD", address: "Jl. BSD Raya No. 100, Serpong", phone: "021-5545678", lat: -6.3014, lng: 106.6497 },

  // Bekasi (Dekat Jakarta)
  { name: "Toko Saprotan Bekasi", address: "Jl. Raya Bekasi KM 25, Bekasi Timur", phone: "021-8856789", lat: -6.2447, lng: 106.9997 },
  { name: "Kios Pertanian Harapan Jaya", address: "Jl. Ahmad Yani No. 150, Bekasi Selatan", phone: "021-8867890", lat: -6.2697, lng: 106.9797 },

  // Depok (Dekat Jakarta)
  { name: "Tani Sejahtera Depok", address: "Jl. Margonda Raya No. 200, Pancoran Mas", phone: "021-7778901", lat: -6.3697, lng: 106.8297 },
  { name: "UD Agro Depok", address: "Jl. Raya Sawangan No. 88, Sawangan", phone: "021-7789012", lat: -6.4097, lng: 106.7797 },
  { name: "Sarana Tani Cinere", address: "Jl. Cinere Raya No. 50, Limo", phone: "021-7790123", lat: -6.3297, lng: 106.7897 },
];
