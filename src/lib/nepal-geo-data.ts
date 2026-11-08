/**
 * BharosaCOD Nepal — Nepal Geographic Data
 * 7 Provinces → Districts → Municipalities → Ward ranges → Courier Hub mappings
 */

export type CourierZone = "KTM_VALLEY" | "OUT_OF_VALLEY_HUB" | "RURAL";
export type CourierName = "PATHAO" | "UPAYA" | "NCM" | "DASH" | "GAUBESI";

export interface MunicipalityData {
  name: string;
  nameNp: string;
  wardRange: [number, number]; // [min, max]
  courierZone: CourierZone;
  courierHub: string; // hub city/branch name
  recommendedCourier: CourierName;
}

export interface DistrictData {
  name: string;
  nameNp: string;
  municipalities: MunicipalityData[];
}

export interface ProvinceData {
  id: string;
  name: string;
  nameNp: string;
  capital: string;
  districts: DistrictData[];
}

export const NEPAL_PROVINCES: ProvinceData[] = [
  // ── PROVINCE 1: KOSHI ──────────────────────────────────────────────────────
  {
    id: "P1",
    name: "Koshi",
    nameNp: "कोशी",
    capital: "Biratnagar",
    districts: [
      {
        name: "Morang",
        nameNp: "मोरङ",
        municipalities: [
          { name: "Biratnagar Metropolitan City", nameNp: "विराटनगर महानगरपालिका", wardRange: [1, 19], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Biratnagar Hub", recommendedCourier: "NCM" },
          { name: "Sundarharaicha Municipality", nameNp: "सुन्दरहरैचा नगरपालिका", wardRange: [1, 13], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Biratnagar Hub", recommendedCourier: "NCM" },
          { name: "Letang Municipality", nameNp: "लेटाङ नगरपालिका", wardRange: [1, 10], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Biratnagar Hub", recommendedCourier: "NCM" },
          { name: "Patahrishanishchare Municipality", nameNp: "पथरी-शनिश्चरे नगरपालिका", wardRange: [1, 10], courierZone: "RURAL", courierHub: "Biratnagar Hub", recommendedCourier: "GAUBESI" },
          { name: "Rangeli Municipality", nameNp: "रंगेली नगरपालिका", wardRange: [1, 9], courierZone: "RURAL", courierHub: "Biratnagar Hub", recommendedCourier: "GAUBESI" },
        ],
      },
      {
        name: "Sunsari",
        nameNp: "सुनसरी",
        municipalities: [
          { name: "Itahari Sub-Metropolitan City", nameNp: "इटहरी उपमहानगरपालिका", wardRange: [1, 13], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Itahari Hub", recommendedCourier: "NCM" },
          { name: "Dharan Sub-Metropolitan City", nameNp: "धरान उपमहानगरपालिका", wardRange: [1, 19], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Dharan Hub", recommendedCourier: "NCM" },
          { name: "Inaruwa Municipality", nameNp: "इनरुवा नगरपालिका", wardRange: [1, 9], courierZone: "RURAL", courierHub: "Itahari Hub", recommendedCourier: "GAUBESI" },
        ],
      },
      {
        name: "Jhapa",
        nameNp: "झापा",
        municipalities: [
          { name: "Mechinagar Municipality", nameNp: "मेचीनगर नगरपालिका", wardRange: [1, 10], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Birtamod Hub", recommendedCourier: "NCM" },
          { name: "Birtamod Municipality", nameNp: "बिर्तामोड नगरपालिका", wardRange: [1, 9], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Birtamod Hub", recommendedCourier: "NCM" },
          { name: "Damak Municipality", nameNp: "दमक नगरपालिका", wardRange: [1, 10], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Birtamod Hub", recommendedCourier: "NCM" },
          { name: "Kankai Municipality", nameNp: "कन्काई नगरपालिका", wardRange: [1, 9], courierZone: "RURAL", courierHub: "Birtamod Hub", recommendedCourier: "GAUBESI" },
        ],
      },
      {
        name: "Ilam",
        nameNp: "इलाम",
        municipalities: [
          { name: "Ilam Municipality", nameNp: "इलाम नगरपालिका", wardRange: [1, 10], courierZone: "RURAL", courierHub: "Birtamod Hub", recommendedCourier: "GAUBESI" },
        ],
      },
      {
        name: "Taplejung",
        nameNp: "ताप्लेजुङ",
        municipalities: [
          { name: "Phungling Municipality", nameNp: "फुङलिङ नगरपालिका", wardRange: [1, 9], courierZone: "RURAL", courierHub: "Dharan Hub", recommendedCourier: "GAUBESI" },
        ],
      },
    ],
  },

  // ── PROVINCE 2: MADHESH ────────────────────────────────────────────────────
  {
    id: "P2",
    name: "Madhesh",
    nameNp: "मधेश",
    capital: "Janakpur",
    districts: [
      {
        name: "Dhanusha",
        nameNp: "धनुषा",
        municipalities: [
          { name: "Janakpur Sub-Metropolitan City", nameNp: "जनकपुर उपमहानगरपालिका", wardRange: [1, 20], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Janakpur Hub", recommendedCourier: "NCM" },
          { name: "Mithila Municipality", nameNp: "मिथिला नगरपालिका", wardRange: [1, 10], courierZone: "RURAL", courierHub: "Janakpur Hub", recommendedCourier: "GAUBESI" },
        ],
      },
      {
        name: "Mahottari",
        nameNp: "महोत्तरी",
        municipalities: [
          { name: "Jaleshwar Municipality", nameNp: "जलेश्वर नगरपालिका", wardRange: [1, 10], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Janakpur Hub", recommendedCourier: "NCM" },
        ],
      },
      {
        name: "Sarlahi",
        nameNp: "सर्लाही",
        municipalities: [
          { name: "Malangwa Municipality", nameNp: "मलङ्वा नगरपालिका", wardRange: [1, 9], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Janakpur Hub", recommendedCourier: "NCM" },
        ],
      },
      {
        name: "Bara",
        nameNp: "बारा",
        municipalities: [
          { name: "Kalaiya Sub-Metropolitan City", nameNp: "कलैया उपमहानगरपालिका", wardRange: [1, 14], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Birgunj Hub", recommendedCourier: "NCM" },
        ],
      },
      {
        name: "Parsa",
        nameNp: "पर्सा",
        municipalities: [
          { name: "Birgunj Metropolitan City", nameNp: "वीरगञ्ज महानगरपालिका", wardRange: [1, 19], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Birgunj Hub", recommendedCourier: "NCM" },
          { name: "Bahudarmai Municipality", nameNp: "बहुदरमाई नगरपालिका", wardRange: [1, 9], courierZone: "RURAL", courierHub: "Birgunj Hub", recommendedCourier: "DASH" },
        ],
      },
    ],
  },

  // ── PROVINCE 3: BAGMATI (Kathmandu Valley + surrounding) ──────────────────
  {
    id: "P3",
    name: "Bagmati",
    nameNp: "बागमती",
    capital: "Hetauda",
    districts: [
      {
        name: "Kathmandu",
        nameNp: "काठमाडौं",
        municipalities: [
          { name: "Kathmandu Metropolitan City", nameNp: "काठमाडौं महानगरपालिका", wardRange: [1, 32], courierZone: "KTM_VALLEY", courierHub: "Kathmandu Valley", recommendedCourier: "PATHAO" },
          { name: "Kageshwori Manohara Municipality", nameNp: "कागेश्वरी मनोहरा नगरपालिका", wardRange: [1, 10], courierZone: "KTM_VALLEY", courierHub: "Kathmandu Valley", recommendedCourier: "PATHAO" },
          { name: "Gokarneshwar Municipality", nameNp: "गोकर्णेश्वर नगरपालिका", wardRange: [1, 10], courierZone: "KTM_VALLEY", courierHub: "Kathmandu Valley", recommendedCourier: "PATHAO" },
          { name: "Chandragiri Municipality", nameNp: "चन्द्रागिरी नगरपालिका", wardRange: [1, 15], courierZone: "KTM_VALLEY", courierHub: "Kathmandu Valley", recommendedCourier: "PATHAO" },
          { name: "Tarakeshwar Municipality", nameNp: "तारकेश्वर नगरपालिका", wardRange: [1, 11], courierZone: "KTM_VALLEY", courierHub: "Kathmandu Valley", recommendedCourier: "PATHAO" },
          { name: "Tokha Municipality", nameNp: "टोखा नगरपालिका", wardRange: [1, 10], courierZone: "KTM_VALLEY", courierHub: "Kathmandu Valley", recommendedCourier: "PATHAO" },
          { name: "Budhanilkantha Municipality", nameNp: "बुढानीलकण्ठ नगरपालिका", wardRange: [1, 13], courierZone: "KTM_VALLEY", courierHub: "Kathmandu Valley", recommendedCourier: "PATHAO" },
          { name: "Shankharapur Municipality", nameNp: "शङ्खरापुर नगरपालिका", wardRange: [1, 9], courierZone: "KTM_VALLEY", courierHub: "Kathmandu Valley", recommendedCourier: "PATHAO" },
          { name: "Nagarjun Municipality", nameNp: "नागार्जुन नगरपालिका", wardRange: [1, 10], courierZone: "KTM_VALLEY", courierHub: "Kathmandu Valley", recommendedCourier: "PATHAO" },
          { name: "Dakshinkali Municipality", nameNp: "दक्षिणकाली नगरपालिका", wardRange: [1, 10], courierZone: "KTM_VALLEY", courierHub: "Kathmandu Valley", recommendedCourier: "UPAYA" },
          { name: "Kirtipur Municipality", nameNp: "कीर्तिपुर नगरपालिका", wardRange: [1, 10], courierZone: "KTM_VALLEY", courierHub: "Kathmandu Valley", recommendedCourier: "PATHAO" },
        ],
      },
      {
        name: "Lalitpur",
        nameNp: "ललितपुर",
        municipalities: [
          { name: "Lalitpur Metropolitan City", nameNp: "ललितपुर महानगरपालिका", wardRange: [1, 29], courierZone: "KTM_VALLEY", courierHub: "Kathmandu Valley", recommendedCourier: "PATHAO" },
          { name: "Godawari Municipality", nameNp: "गोदावरी नगरपालिका", wardRange: [1, 14], courierZone: "KTM_VALLEY", courierHub: "Kathmandu Valley", recommendedCourier: "PATHAO" },
          { name: "Mahalaxmi Municipality", nameNp: "महालक्ष्मी नगरपालिका", wardRange: [1, 10], courierZone: "KTM_VALLEY", courierHub: "Kathmandu Valley", recommendedCourier: "PATHAO" },
          { name: "Konjyosom Rural Municipality", nameNp: "कोन्ज्योसोम गाउँपालिका", wardRange: [1, 5], courierZone: "RURAL", courierHub: "Kathmandu Valley", recommendedCourier: "UPAYA" },
        ],
      },
      {
        name: "Bhaktapur",
        nameNp: "भक्तपुर",
        municipalities: [
          { name: "Bhaktapur Municipality", nameNp: "भक्तपुर नगरपालिका", wardRange: [1, 10], courierZone: "KTM_VALLEY", courierHub: "Kathmandu Valley", recommendedCourier: "PATHAO" },
          { name: "Madhyapur Thimi Municipality", nameNp: "मध्यपुर थिमी नगरपालिका", wardRange: [1, 9], courierZone: "KTM_VALLEY", courierHub: "Kathmandu Valley", recommendedCourier: "PATHAO" },
          { name: "Changunarayan Municipality", nameNp: "चाँगुनारायण नगरपालिका", wardRange: [1, 9], courierZone: "KTM_VALLEY", courierHub: "Kathmandu Valley", recommendedCourier: "PATHAO" },
          { name: "Suryabinayak Municipality", nameNp: "सूर्यबिनायक नगरपालिका", wardRange: [1, 9], courierZone: "KTM_VALLEY", courierHub: "Kathmandu Valley", recommendedCourier: "PATHAO" },
        ],
      },
      {
        name: "Makwanpur",
        nameNp: "मकवानपुर",
        municipalities: [
          { name: "Hetauda Sub-Metropolitan City", nameNp: "हेटौँडा उपमहानगरपालिका", wardRange: [1, 14], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Hetauda Hub", recommendedCourier: "NCM" },
          { name: "Thaha Municipality", nameNp: "थाहा नगरपालिका", wardRange: [1, 9], courierZone: "RURAL", courierHub: "Hetauda Hub", recommendedCourier: "GAUBESI" },
        ],
      },
      {
        name: "Sindhupalchok",
        nameNp: "सिन्धुपाल्चोक",
        municipalities: [
          { name: "Chautara Sangachokgadhi Municipality", nameNp: "चौतारा साँगाचोकगढी नगरपालिका", wardRange: [1, 10], courierZone: "RURAL", courierHub: "Kathmandu Valley", recommendedCourier: "GAUBESI" },
          { name: "Melamchi Municipality", nameNp: "मेलम्ची नगरपालिका", wardRange: [1, 10], courierZone: "RURAL", courierHub: "Kathmandu Valley", recommendedCourier: "GAUBESI" },
        ],
      },
      {
        name: "Kavrepalanchok",
        nameNp: "काभ्रेपलाञ्चोक",
        municipalities: [
          { name: "Dhulikhel Municipality", nameNp: "धुलिखेल नगरपालिका", wardRange: [1, 9], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Dhulikhel Hub", recommendedCourier: "NCM" },
          { name: "Banepa Municipality", nameNp: "बनेपा नगरपालिका", wardRange: [1, 9], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Dhulikhel Hub", recommendedCourier: "NCM" },
          { name: "Panauti Municipality", nameNp: "पनौती नगरपालिका", wardRange: [1, 10], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Dhulikhel Hub", recommendedCourier: "NCM" },
        ],
      },
      {
        name: "Chitwan",
        nameNp: "चितवन",
        municipalities: [
          { name: "Bharatpur Metropolitan City", nameNp: "भरतपुर महानगरपालिका", wardRange: [1, 29], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Chitwan Hub", recommendedCourier: "NCM" },
          { name: "Ratnanagar Municipality", nameNp: "रत्ननगर नगरपालिका", wardRange: [1, 9], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Chitwan Hub", recommendedCourier: "NCM" },
          { name: "Khairahani Municipality", nameNp: "खैरहनी नगरपालिका", wardRange: [1, 9], courierZone: "RURAL", courierHub: "Chitwan Hub", recommendedCourier: "DASH" },
        ],
      },
    ],
  },

  // ── PROVINCE 4: GANDAKI ────────────────────────────────────────────────────
  {
    id: "P4",
    name: "Gandaki",
    nameNp: "गण्डकी",
    capital: "Pokhara",
    districts: [
      {
        name: "Kaski",
        nameNp: "कास्की",
        municipalities: [
          { name: "Pokhara Metropolitan City", nameNp: "पोखरा महानगरपालिका", wardRange: [1, 33], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Pokhara Hub", recommendedCourier: "NCM" },
          { name: "Annapurna Rural Municipality", nameNp: "अन्नपूर्ण गाउँपालिका", wardRange: [1, 7], courierZone: "RURAL", courierHub: "Pokhara Hub", recommendedCourier: "GAUBESI" },
        ],
      },
      {
        name: "Syangja",
        nameNp: "स्याङ्जा",
        municipalities: [
          { name: "Putalibazar Municipality", nameNp: "पुतलीबजार नगरपालिका", wardRange: [1, 9], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Pokhara Hub", recommendedCourier: "NCM" },
          { name: "Bhirkot Municipality", nameNp: "भीरकोट नगरपालिका", wardRange: [1, 9], courierZone: "RURAL", courierHub: "Pokhara Hub", recommendedCourier: "GAUBESI" },
        ],
      },
      {
        name: "Tanahun",
        nameNp: "तनहुँ",
        municipalities: [
          { name: "Vyas Municipality", nameNp: "व्यास नगरपालिका", wardRange: [1, 9], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Damauli Hub", recommendedCourier: "NCM" },
          { name: "Bhimad Municipality", nameNp: "भिमाद नगरपालिका", wardRange: [1, 9], courierZone: "RURAL", courierHub: "Damauli Hub", recommendedCourier: "GAUBESI" },
        ],
      },
      {
        name: "Lamjung",
        nameNp: "लमजुङ",
        municipalities: [
          { name: "Besisahar Municipality", nameNp: "बेसीशहर नगरपालिका", wardRange: [1, 9], courierZone: "RURAL", courierHub: "Pokhara Hub", recommendedCourier: "GAUBESI" },
        ],
      },
      {
        name: "Gorkha",
        nameNp: "गोरखा",
        municipalities: [
          { name: "Gorkha Municipality", nameNp: "गोरखा नगरपालिका", wardRange: [1, 14], courierZone: "RURAL", courierHub: "Pokhara Hub", recommendedCourier: "GAUBESI" },
        ],
      },
    ],
  },

  // ── PROVINCE 5: LUMBINI ────────────────────────────────────────────────────
  {
    id: "P5",
    name: "Lumbini",
    nameNp: "लुम्बिनी",
    capital: "Butwal",
    districts: [
      {
        name: "Rupandehi",
        nameNp: "रूपन्देही",
        municipalities: [
          { name: "Butwal Sub-Metropolitan City", nameNp: "बुटवल उपमहानगरपालिका", wardRange: [1, 19], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Butwal Hub", recommendedCourier: "NCM" },
          { name: "Siddhartha Nagar Municipality", nameNp: "सिद्धार्थनगर नगरपालिका", wardRange: [1, 10], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Butwal Hub", recommendedCourier: "NCM" },
          { name: "Tilottama Municipality", nameNp: "तिलोत्तमा नगरपालिका", wardRange: [1, 14], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Butwal Hub", recommendedCourier: "NCM" },
          { name: "Devdaha Municipality", nameNp: "देवदह नगरपालिका", wardRange: [1, 10], courierZone: "RURAL", courierHub: "Butwal Hub", recommendedCourier: "DASH" },
          { name: "Kapilvastu Municipality", nameNp: "कपिलवस्तु नगरपालिका", wardRange: [1, 9], courierZone: "RURAL", courierHub: "Butwal Hub", recommendedCourier: "DASH" },
        ],
      },
      {
        name: "Palpa",
        nameNp: "पाल्पा",
        municipalities: [
          { name: "Tansen Municipality", nameNp: "तानसेन नगरपालिका", wardRange: [1, 9], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Butwal Hub", recommendedCourier: "NCM" },
        ],
      },
      {
        name: "Dang",
        nameNp: "दाङ",
        municipalities: [
          { name: "Tulsipur Sub-Metropolitan City", nameNp: "तुलसीपुर उपमहानगरपालिका", wardRange: [1, 14], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Nepalgunj Hub", recommendedCourier: "NCM" },
          { name: "Ghorahi Sub-Metropolitan City", nameNp: "घोराही उपमहानगरपालिका", wardRange: [1, 19], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Nepalgunj Hub", recommendedCourier: "NCM" },
        ],
      },
      {
        name: "Banke",
        nameNp: "बाँके",
        municipalities: [
          { name: "Nepalgunj Sub-Metropolitan City", nameNp: "नेपालगञ्ज उपमहानगरपालिका", wardRange: [1, 20], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Nepalgunj Hub", recommendedCourier: "NCM" },
          { name: "Kohalpur Municipality", nameNp: "कोहलपुर नगरपालिका", wardRange: [1, 10], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Nepalgunj Hub", recommendedCourier: "NCM" },
        ],
      },
      {
        name: "Kapilvastu",
        nameNp: "कपिलवस्तु",
        municipalities: [
          { name: "Kapilvastu Municipality", nameNp: "कपिलवस्तु नगरपालिका", wardRange: [1, 10], courierZone: "RURAL", courierHub: "Butwal Hub", recommendedCourier: "DASH" },
          { name: "Shivaraj Municipality", nameNp: "शिवराज नगरपालिका", wardRange: [1, 9], courierZone: "RURAL", courierHub: "Butwal Hub", recommendedCourier: "DASH" },
        ],
      },
    ],
  },

  // ── PROVINCE 6: KARNALI ────────────────────────────────────────────────────
  {
    id: "P6",
    name: "Karnali",
    nameNp: "कर्णाली",
    capital: "Birendranagar",
    districts: [
      {
        name: "Surkhet",
        nameNp: "सुर्खेत",
        municipalities: [
          { name: "Birendranagar Municipality", nameNp: "वीरेन्द्रनगर नगरपालिका", wardRange: [1, 10], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Surkhet Hub", recommendedCourier: "NCM" },
          { name: "Gurbhakot Municipality", nameNp: "गुर्भाकोट नगरपालिका", wardRange: [1, 9], courierZone: "RURAL", courierHub: "Surkhet Hub", recommendedCourier: "GAUBESI" },
        ],
      },
      {
        name: "Jumla",
        nameNp: "जुम्ला",
        municipalities: [
          { name: "Chandannath Municipality", nameNp: "चन्दननाथ नगरपालिका", wardRange: [1, 9], courierZone: "RURAL", courierHub: "Surkhet Hub", recommendedCourier: "GAUBESI" },
        ],
      },
      {
        name: "Dolpa",
        nameNp: "डोल्पा",
        municipalities: [
          { name: "Thuli Bheri Municipality", nameNp: "ठूली भेरी नगरपालिका", wardRange: [1, 9], courierZone: "RURAL", courierHub: "Surkhet Hub", recommendedCourier: "GAUBESI" },
        ],
      },
    ],
  },

  // ── PROVINCE 7: SUDURPASHCHIM ──────────────────────────────────────────────
  {
    id: "P7",
    name: "Sudurpashchim",
    nameNp: "सुदूरपश्चिम",
    capital: "Godawari",
    districts: [
      {
        name: "Kailali",
        nameNp: "कैलाली",
        municipalities: [
          { name: "Dhangadhi Sub-Metropolitan City", nameNp: "धनगढी उपमहानगरपालिका", wardRange: [1, 19], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Dhangadhi Hub", recommendedCourier: "NCM" },
          { name: "Tikapur Municipality", nameNp: "टीकापुर नगरपालिका", wardRange: [1, 9], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Dhangadhi Hub", recommendedCourier: "NCM" },
          { name: "Bhajani Municipality", nameNp: "भजनी नगरपालिका", wardRange: [1, 9], courierZone: "RURAL", courierHub: "Dhangadhi Hub", recommendedCourier: "GAUBESI" },
          { name: "Ghodaghodi Municipality", nameNp: "घोडाघोडी नगरपालिका", wardRange: [1, 13], courierZone: "RURAL", courierHub: "Dhangadhi Hub", recommendedCourier: "GAUBESI" },
        ],
      },
      {
        name: "Kanchanpur",
        nameNp: "कञ्चनपुर",
        municipalities: [
          { name: "Bhimdatta Municipality", nameNp: "भीमदत्त नगरपालिका", wardRange: [1, 14], courierZone: "OUT_OF_VALLEY_HUB", courierHub: "Dhangadhi Hub", recommendedCourier: "NCM" },
          { name: "Shuklaphanta Municipality", nameNp: "शुक्लाफाँटा नगरपालिका", wardRange: [1, 9], courierZone: "RURAL", courierHub: "Dhangadhi Hub", recommendedCourier: "GAUBESI" },
        ],
      },
      {
        name: "Dadeldhura",
        nameNp: "डडेल्धुरा",
        municipalities: [
          { name: "Amargadhi Municipality", nameNp: "अमरगढी नगरपालिका", wardRange: [1, 9], courierZone: "RURAL", courierHub: "Dhangadhi Hub", recommendedCourier: "GAUBESI" },
        ],
      },
      {
        name: "Doti",
        nameNp: "डोटी",
        municipalities: [
          { name: "Dipayal Silgadhi Municipality", nameNp: "दिपायल सिलगढी नगरपालिका", wardRange: [1, 9], courierZone: "RURAL", courierHub: "Dhangadhi Hub", recommendedCourier: "GAUBESI" },
        ],
      },
      {
        name: "Bajhang",
        nameNp: "बझाङ",
        municipalities: [
          { name: "Bungal Municipality", nameNp: "बुंगल नगरपालिका", wardRange: [1, 9], courierZone: "RURAL", courierHub: "Dhangadhi Hub", recommendedCourier: "GAUBESI" },
        ],
      },
    ],
  },
];

// ─── QUICK LOOKUP HELPERS ─────────────────────────────────────────────────────

export function getProvinceNames(): { id: string; name: string; nameNp: string }[] {
  return NEPAL_PROVINCES.map(({ id, name, nameNp }) => ({ id, name, nameNp }));
}

export function getDistrictsByProvince(provinceName: string): DistrictData[] {
  return NEPAL_PROVINCES.find((p) => p.name === provinceName || p.nameNp === provinceName)?.districts ?? [];
}

export function getMunicipalitiesByDistrict(provinceName: string, districtName: string): MunicipalityData[] {
  return getDistrictsByProvince(provinceName).find(
    (d) => d.name === districtName || d.nameNp === districtName
  )?.municipalities ?? [];
}

export function getMunicipalityData(
  provinceName: string,
  districtName: string,
  municipalityName: string
): MunicipalityData | undefined {
  return getMunicipalitiesByDistrict(provinceName, districtName).find(
    (m) => m.name === municipalityName || m.nameNp === municipalityName
  );
}

/** Returns true if address is inside Kathmandu Valley */
export function isKathmanduValley(district: string): boolean {
  return ["Kathmandu", "Lalitpur", "Bhaktapur"].includes(district);
}

/** Returns courier zone for a given district */
export function getCourierZone(
  provinceName: string,
  districtName: string,
  municipalityName?: string
): CourierZone {
  if (isKathmanduValley(districtName)) return "KTM_VALLEY";
  if (municipalityName) {
    const mun = getMunicipalityData(provinceName, districtName, municipalityName);
    if (mun) return mun.courierZone;
  }
  // Major regional hubs default
  const majorHubs = ["Morang", "Sunsari", "Jhapa", "Dhanusha", "Parsa", "Kaski", "Rupandehi", "Banke", "Kailali", "Chitwan", "Makwanpur", "Kavrepalanchok"];
  return majorHubs.includes(districtName) ? "OUT_OF_VALLEY_HUB" : "RURAL";
}

/** Courier display info */
export const COURIER_INFO: Record<CourierName, { label: string; labelNp: string; sla: string; tariffNpr: number; phone: string }> = {
  PATHAO: { label: "Pathao Courier", labelNp: "पाथाओ कुरियर", sla: "Same Day / Next Day (Valley)", tariffNpr: 110, phone: "01-5970005" },
  UPAYA: { label: "Upaya City Cargo", labelNp: "उपाय सिटी कार्गो", sla: "Same Day / Next Day (Valley)", tariffNpr: 120, phone: "01-5970060" },
  NCM: { label: "Nepal Can Move (NCM)", labelNp: "नेपाल क्यान मूभ", sla: "24–72 hrs (Out of Valley)", tariffNpr: 160, phone: "9801234567" },
  DASH: { label: "Dash Logistics", labelNp: "ड्याश लजिस्टिक्स", sla: "24–48 hrs (Terai Hubs)", tariffNpr: 150, phone: "9851234567" },
  GAUBESI: { label: "Gaubesi Logistics", labelNp: "गौबेसी लजिस्टिक्स", sla: "3–7 days (Rural/Hill)", tariffNpr: 220, phone: "9841234000" },
};

