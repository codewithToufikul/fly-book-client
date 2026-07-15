// Book Journey Demo Data — Onindo Books only
// All journey locations are within Dhaka metro area (max ~15–20 km apart)
// Phase 1: Frontend demo. Phase 2: Replace with API call to /books/journey/:bookId

// Haversine distance calculator
const haversineKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

export const DEMO_ONINDO_BOOKS = [
  {
    _id: "onindo_001",
    bookName: "আগুনের পরশমণি",
    writer: "হুমায়ূন আহমেদ",
    publisher: "অনিন্দ্য প্রকাশ",
    coverImage:
      "https://upload.wikimedia.org/wikipedia/en/thumb/5/5e/Aguner_Poroshmoni.jpg/220px-Aguner_Poroshmoni.jpg",
    category: "উপন্যাস",
    journey: [
      {
        step: 1,
        ownerName: "রাফি আহমেদ",
        ownerAvatar: "https://i.pravatar.cc/80?img=11",
        phone: "017XXXXXXX",
        location: "Dhanmondi, Dhaka",
        coordinates: { lat: 23.7461, lng: 90.3742 },
        transferDate: "2023-11-10",
        note: "প্রথম মালিক — বইমেলা থেকে কিনেছিলেন",
      },
      {
        step: 2,
        ownerName: "নাদিয়া ইসলাম",
        ownerAvatar: "https://i.pravatar.cc/80?img=47",
        phone: "018XXXXXXX",
        location: "Mohammadpur, Dhaka",
        coordinates: { lat: 23.7635, lng: 90.3563 },
        transferDate: "2024-01-22",
        note: "দ্বিতীয় মালিক — পাশের এলাকায় বই গেল",
      },
      {
        step: 3,
        ownerName: "করিম হোসেন",
        ownerAvatar: "https://i.pravatar.cc/80?img=33",
        phone: "019XXXXXXX",
        location: "Mirpur-10, Dhaka",
        coordinates: { lat: 23.8065, lng: 90.3690 },
        transferDate: "2024-04-05",
        note: "তৃতীয় মালিক — বর্তমান মালিক",
      },
    ],
  },
  {
    _id: "onindo_002",
    bookName: "মিসির আলির অপূর্ব সব কেস",
    writer: "হুমায়ূন আহমেদ",
    publisher: "অনিন্দ্য প্রকাশ",
    coverImage: "https://covers.openlibrary.org/b/id/8739161-L.jpg",
    category: "রহস্য",
    journey: [
      {
        step: 1,
        ownerName: "তানভীর রহমান",
        ownerAvatar: "https://i.pravatar.cc/80?img=12",
        phone: "017XXXXXXX",
        location: "Gulshan-1, Dhaka",
        coordinates: { lat: 23.7925, lng: 90.4078 },
        transferDate: "2023-08-15",
        note: "প্রথম মালিক",
      },
      {
        step: 2,
        ownerName: "সানজিদা আক্তার",
        ownerAvatar: "https://i.pravatar.cc/80?img=48",
        phone: "018XXXXXXX",
        location: "Banani, Dhaka",
        coordinates: { lat: 23.7937, lng: 90.4066 },
        transferDate: "2023-10-30",
        note: "গুলশান থেকে বনানীতে",
      },
      {
        step: 3,
        ownerName: "মেহেদী হাসান",
        ownerAvatar: "https://i.pravatar.cc/80?img=25",
        phone: "019XXXXXXX",
        location: "Uttara Sector-7, Dhaka",
        coordinates: { lat: 23.8752, lng: 90.3973 },
        transferDate: "2024-02-18",
        note: "বনানী থেকে উত্তরা",
      },
      {
        step: 4,
        ownerName: "রিমা বেগম",
        ownerAvatar: "https://i.pravatar.cc/80?img=49",
        phone: "015XXXXXXX",
        location: "Tongi, Gazipur",
        coordinates: { lat: 23.9066, lng: 90.4021 },
        transferDate: "2024-05-12",
        note: "বর্তমান মালিক — উত্তরা থেকে টঙ্গী",
      },
    ],
  },
  {
    _id: "onindo_003",
    bookName: "নন্দিত নরকে",
    writer: "হুমায়ূন আহমেদ",
    publisher: "অনিন্দ্য প্রকাশ",
    coverImage: "https://covers.openlibrary.org/b/id/8311907-L.jpg",
    category: "উপন্যাস",
    journey: [
      {
        step: 1,
        ownerName: "আরিফ হোসেন",
        ownerAvatar: "https://i.pravatar.cc/80?img=14",
        phone: "017XXXXXXX",
        location: "Farmgate, Dhaka",
        coordinates: { lat: 23.7589, lng: 90.3888 },
        transferDate: "2024-01-05",
        note: "প্রথম মালিক",
      },
      {
        step: 2,
        ownerName: "ফারহানা খান",
        ownerAvatar: "https://i.pravatar.cc/80?img=50",
        phone: "018XXXXXXX",
        location: "Tejgaon, Dhaka",
        coordinates: { lat: 23.7710, lng: 90.3956 },
        transferDate: "2024-03-20",
        note: "ফার্মগেট থেকে তেজগাঁও",
      },
    ],
  },
  {
    _id: "onindo_004",
    bookName: "শ্রীকান্ত",
    writer: "শরৎচন্দ্র চট্টোপাধ্যায়",
    publisher: "অনিন্দ্য প্রকাশ",
    coverImage: "https://covers.openlibrary.org/b/id/10739011-L.jpg",
    category: "ক্লাসিক",
    journey: [
      {
        step: 1,
        ownerName: "প্রিয়া দাস",
        ownerAvatar: "https://i.pravatar.cc/80?img=44",
        phone: "017XXXXXXX",
        location: "Rayer Bazar, Dhaka",
        coordinates: { lat: 23.7381, lng: 90.3678 },
        transferDate: "2023-06-01",
        note: "প্রথম মালিক",
      },
      {
        step: 2,
        ownerName: "সাকিব আল হাসান",
        ownerAvatar: "https://i.pravatar.cc/80?img=8",
        phone: "018XXXXXXX",
        location: "Shyamoli, Dhaka",
        coordinates: { lat: 23.7703, lng: 90.3594 },
        transferDate: "2023-09-14",
        note: "রায়ের বাজার থেকে শ্যামলী",
      },
      {
        step: 3,
        ownerName: "মারিয়া সুলতানা",
        ownerAvatar: "https://i.pravatar.cc/80?img=45",
        phone: "019XXXXXXX",
        location: "Adabar, Dhaka",
        coordinates: { lat: 23.7771, lng: 90.3430 },
        transferDate: "2024-01-07",
        note: "শ্যামলী থেকে আদাবর",
      },
      {
        step: 4,
        ownerName: "জুবায়ের হোসেন",
        ownerAvatar: "https://i.pravatar.cc/80?img=15",
        phone: "016XXXXXXX",
        location: "Savar, Dhaka",
        coordinates: { lat: 23.8582, lng: 90.2673 },
        transferDate: "2024-04-19",
        note: "আদাবর থেকে সাভার",
      },
      {
        step: 5,
        ownerName: "লায়লা আহমেদ",
        ownerAvatar: "https://i.pravatar.cc/80?img=46",
        phone: "013XXXXXXX",
        location: "Hemayetpur, Savar",
        coordinates: { lat: 23.8712, lng: 90.2447 },
        transferDate: "2024-06-30",
        note: "বর্তমান মালিক",
      },
    ],
  },
  {
    _id: "onindo_005",
    bookName: "পথের পাঁচালী",
    writer: "বিভূতিভূষণ বন্দ্যোপাধ্যায়",
    publisher: "অনিন্দ্য প্রকাশ",
    coverImage: "https://covers.openlibrary.org/b/id/8310494-L.jpg",
    category: "ক্লাসিক",
    journey: [
      {
        step: 1,
        ownerName: "ইমরান খান",
        ownerAvatar: "https://i.pravatar.cc/80?img=17",
        phone: "017XXXXXXX",
        location: "Motijheel, Dhaka",
        coordinates: { lat: 23.7298, lng: 90.4179 },
        transferDate: "2023-12-01",
        note: "প্রথম মালিক",
      },
      {
        step: 2,
        ownerName: "শাপলা রানী",
        ownerAvatar: "https://i.pravatar.cc/80?img=42",
        phone: "018XXXXXXX",
        location: "Khilgaon, Dhaka",
        coordinates: { lat: 23.7475, lng: 90.4290 },
        transferDate: "2024-02-10",
        note: "মতিঝিল থেকে খিলগাঁও",
      },
      {
        step: 3,
        ownerName: "নূরুল আমিন",
        ownerAvatar: "https://i.pravatar.cc/80?img=22",
        phone: "019XXXXXXX",
        location: "Rampura, Dhaka",
        coordinates: { lat: 23.7625, lng: 90.4338 },
        transferDate: "2024-05-22",
        note: "বর্তমান মালিক — খিলগাঁও থেকে রামপুরা",
      },
    ],
  },
];

// Compute derived stats dynamically from journey array
export const computeBookStats = (book) => {
  const journey = book.journey;
  const totalOwners = journey.length;
  const totalTransactions = totalOwners - 1;

  let totalDistance = 0;
  const segmentDistances = [];

  for (let i = 0; i < journey.length - 1; i++) {
    const from = journey[i].coordinates;
    const to = journey[i + 1].coordinates;
    const d = haversineKm(from.lat, from.lng, to.lat, to.lng);
    segmentDistances.push(parseFloat(d.toFixed(1)));
    totalDistance += d;
  }

  const firstDate = new Date(journey[0].transferDate);
  const lastDate = new Date(journey[journey.length - 1].transferDate);
  const journeyDays = Math.round(
    (lastDate - firstDate) / (1000 * 60 * 60 * 24)
  );

  return {
    totalOwners,
    totalTransactions,
    totalDistance: parseFloat(totalDistance.toFixed(1)),
    journeyDays,
    segmentDistances,
    currentOwner: journey[journey.length - 1],
    firstOwner: journey[0],
  };
};
