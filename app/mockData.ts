export type ForSale = "ja" | "nej" | "kanske";

export type MockMember = {
  id: string;
  name: string;
  model: string;
  lengthMeters: number;
  yearModel: number;
  ownedSince: number;
  boatImages: string[];
  favorites: [string, string, string];
  forSale: ForSale;
  dagensBAT: boolean;
};

const BOAT_IMG_URLS = [
  "https://image-resizer.skippo.io?w=800&h=600&c=true&file=images%2F8d151557-91a5-40d9-82d5-c1d9390b88d8.jpg",
  "https://image-resizer.skippo.io?w=800&h=600&c=true&file=images%2Fad909ad3-3d58-4bf0-8508-495910ae3afe.jpg",
  "https://image-resizer.skippo.io?w=800&h=600&c=true&file=images%2F655b7e94-00f7-4374-b3c0-7dcab380a794.jpg",
  "https://image-resizer.skippo.io?w=800&h=600&c=true&file=images%2F5b7f8428-5728-4593-a3c2-04c87540c49a.jpg",
  "https://image-resizer.skippo.io?w=800&h=600&c=true&file=images%2F6169539d-8b24-4157-bc33-eeec6d9c6232.jpg",
];

const MODELS: [string, number][] = [
  ["23 Sport", 7.0],
  ["25 OC", 7.5],
  ["25 S", 7.5],
  ["26 Sport", 7.8],
  ["27 Cabin", 8.1],
  ["28 OC", 8.6],
  ["30 OC", 9.0],
  ["31 OC", 9.2],
];

const NAMES = [
  "Anders Johansson", "Björn Karlsson", "Carl Svensson", "David Nilsson",
  "Erik Pettersson", "Fredrik Gustafsson", "Gunnar Larsson", "Hans Lindberg",
  "Ivar Andersson", "Johan Persson", "Karl Eriksson", "Lars Olsson",
  "Magnus Lundgren", "Niklas Jonsson", "Oskar Hansson", "Patrik Bengtsson",
  "Rolf Bergström", "Stefan Lindqvist", "Thomas Jönsson", "Ulf Jansson",
  "Viktor Lindström", "Wilhelm Lund", "Axel Berg", "Bertil Holm",
  "Christian Nyström", "Daniel Söderberg", "Emil Engström", "Filip Strand",
  "Gustav Ström", "Henrik Sjögren",
];

const FAVORITES_POOL: [string, string, string][] = [
  ["Takluckan", "Aktersoffan", "Stabiliteten"],
  ["Farten", "Sitsen", "Manövreringsegenskaperna"],
  ["Vattenlinjerna", "Hyttutrymmet", "Motorn"],
  ["Skroget", "Cockpiten", "Förvaringsutrymmet"],
  ["Designen", "Prestandan", "Komforten"],
  ["Boven", "Badplattformen", "Rattstolen"],
];

const FOR_SALE_OPTIONS: ForSale[] = ["nej", "nej", "nej", "kanske", "ja"];

export const MOCK_MEMBERS: MockMember[] = NAMES.map((name, i) => {
  const [model, length] = MODELS[i % MODELS.length];
  return {
    id: String(i),
    name,
    model,
    lengthMeters: length,
    yearModel: 2015 + (i % 8),
    ownedSince: 2017 + (i % 7),
    boatImages: [
      BOAT_IMG_URLS[i % BOAT_IMG_URLS.length],
      BOAT_IMG_URLS[(i + 1) % BOAT_IMG_URLS.length],
      BOAT_IMG_URLS[(i + 2) % BOAT_IMG_URLS.length],
    ],
    favorites: FAVORITES_POOL[i % FAVORITES_POOL.length],
    forSale: FOR_SALE_OPTIONS[i % FOR_SALE_OPTIONS.length],
    dagensBAT: i % 7 === 0,
  };
});
