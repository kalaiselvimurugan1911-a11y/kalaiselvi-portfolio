import type { Restaurant } from "../types";

/**
 * Illustrative rows for the in-browser dashboard.
 * The 51,717-record Zomato extract is not in this workspace.
 * Do not quote these figures as findings from that dataset.
 */
export const zomatoDataMode = "illustrative" as const;

export const zomatoSample: Restaurant[] = [
  { id: 1, name: "Amber Leaf", rating: 4.2, votes: 640, location: "Indiranagar", cuisines: ["North Indian", "Chinese"], costForTwo: 800, onlineOrder: true },
  { id: 2, name: "Coastal Bowl", rating: 4.4, votes: 910, location: "Koramangala", cuisines: ["South Indian"], costForTwo: 500, onlineOrder: true },
  { id: 3, name: "Third Bell Cafe", rating: 3.8, votes: 220, location: "HSR Layout", cuisines: ["Cafe", "Desserts"], costForTwo: 600, onlineOrder: true },
  { id: 4, name: "Stone Pot Kitchen", rating: 4.1, votes: 480, location: "Jayanagar", cuisines: ["South Indian", "Biryani"], costForTwo: 450, onlineOrder: false },
  { id: 5, name: "Whitefield Social Table", rating: 3.6, votes: 150, location: "Whitefield", cuisines: ["North Indian", "Cafe"], costForTwo: 900, onlineOrder: true },
  { id: 6, name: "Lantern Noodles", rating: 3.9, votes: 310, location: "Indiranagar", cuisines: ["Chinese"], costForTwo: 700, onlineOrder: true },
  { id: 7, name: "Courtyard Biryani", rating: 4.5, votes: 1200, location: "Koramangala", cuisines: ["Biryani"], costForTwo: 650, onlineOrder: true },
  { id: 8, name: "Paper Plane Pizza", rating: 3.4, votes: 98, location: "Whitefield", cuisines: ["Italian"], costForTwo: 1100, onlineOrder: false },
  { id: 9, name: "HSR Tiffin Room", rating: 4.0, votes: 540, location: "HSR Layout", cuisines: ["South Indian"], costForTwo: 300, onlineOrder: true },
  { id: 10, name: "Blue Door Grill", rating: 3.2, votes: 76, location: "Jayanagar", cuisines: ["North Indian"], costForTwo: 750, onlineOrder: false },
  { id: 11, name: "Saffron Minute", rating: 4.3, votes: 830, location: "Indiranagar", cuisines: ["North Indian", "Desserts"], costForTwo: 950, onlineOrder: true },
  { id: 12, name: "Filter House", rating: 4.6, votes: 1500, location: "Jayanagar", cuisines: ["South Indian", "Cafe"], costForTwo: 350, onlineOrder: false },
  { id: 13, name: "Night Market Bao", rating: 3.7, votes: 260, location: "Koramangala", cuisines: ["Chinese"], costForTwo: 800, onlineOrder: true },
  { id: 14, name: "Orchard Oven", rating: 4.0, votes: 410, location: "Whitefield", cuisines: ["Italian", "Desserts"], costForTwo: 1400, onlineOrder: true },
  { id: 15, name: "Platform 5 Meals", rating: 3.1, votes: 64, location: "HSR Layout", cuisines: ["North Indian", "Chinese"], costForTwo: 500, onlineOrder: true },
  { id: 16, name: "Temple Street Mess", rating: 4.2, votes: 700, location: "Jayanagar", cuisines: ["South Indian"], costForTwo: 280, onlineOrder: false },
  { id: 17, name: "Copper Pan", rating: 3.5, votes: 188, location: "Indiranagar", cuisines: ["North Indian"], costForTwo: 1200, onlineOrder: false },
  { id: 18, name: "Little Muster", rating: 4.1, votes: 355, location: "Koramangala", cuisines: ["Cafe"], costForTwo: 700, onlineOrder: true },
  { id: 19, name: "Rice & Rain", rating: 4.4, votes: 990, location: "HSR Layout", cuisines: ["Biryani", "South Indian"], costForTwo: 550, onlineOrder: true },
  { id: 20, name: "East Deck", rating: 2.9, votes: 41, location: "Whitefield", cuisines: ["Chinese", "North Indian"], costForTwo: 650, onlineOrder: false },
  { id: 21, name: "Marrow & Mint", rating: 4.3, votes: 620, location: "Indiranagar", cuisines: ["Italian"], costForTwo: 1600, onlineOrder: true },
  { id: 22, name: "Second Cupboard", rating: 3.8, votes: 275, location: "Koramangala", cuisines: ["Desserts", "Cafe"], costForTwo: 450, onlineOrder: true },
  { id: 23, name: "Hallimane Corner", rating: 4.5, votes: 860, location: "Jayanagar", cuisines: ["South Indian"], costForTwo: 400, onlineOrder: false },
  { id: 24, name: "Signal Cafe", rating: 3.3, votes: 120, location: "HSR Layout", cuisines: ["Cafe"], costForTwo: 500, onlineOrder: true },
  { id: 25, name: "Yard Biryani", rating: 3.9, votes: 505, location: "Whitefield", cuisines: ["Biryani"], costForTwo: 600, onlineOrder: true },
  { id: 26, name: "Inkpot Diner", rating: 3.6, votes: 210, location: "Koramangala", cuisines: ["North Indian", "Italian"], costForTwo: 1000, onlineOrder: false },
  { id: 27, name: "Palm Leaf Meals", rating: 4.0, votes: 430, location: "Jayanagar", cuisines: ["South Indian", "North Indian"], costForTwo: 380, onlineOrder: true },
  { id: 28, name: "Neon Wok", rating: 3.4, votes: 142, location: "Indiranagar", cuisines: ["Chinese"], costForTwo: 850, onlineOrder: true },
  { id: 29, name: "Quiet Spoon", rating: 4.2, votes: 318, location: "Whitefield", cuisines: ["Cafe", "Desserts"], costForTwo: 750, onlineOrder: false },
  { id: 30, name: "Meter Biryani", rating: 4.1, votes: 770, location: "HSR Layout", cuisines: ["Biryani"], costForTwo: 480, onlineOrder: true },
  { id: 31, name: "Gallery Supper", rating: 4.6, votes: 540, location: "Indiranagar", cuisines: ["Italian", "North Indian"], costForTwo: 1500, onlineOrder: false },
  { id: 32, name: "Friday Tiffin", rating: 3.7, votes: 260, location: "Koramangala", cuisines: ["South Indian"], costForTwo: 320, onlineOrder: true },
  { id: 33, name: "Red Clay Pot", rating: 2.8, votes: 55, location: "Whitefield", cuisines: ["South Indian"], costForTwo: 300, onlineOrder: true },
  { id: 34, name: "Bookmark Bakery", rating: 4.3, votes: 390, location: "Jayanagar", cuisines: ["Desserts", "Cafe"], costForTwo: 400, onlineOrder: true },
  { id: 35, name: "Crossroad Chinese", rating: 3.5, votes: 175, location: "HSR Layout", cuisines: ["Chinese"], costForTwo: 600, onlineOrder: false },
  { id: 36, name: "August Thali", rating: 4.4, votes: 680, location: "Koramangala", cuisines: ["North Indian", "South Indian"], costForTwo: 700, onlineOrder: true },
];
