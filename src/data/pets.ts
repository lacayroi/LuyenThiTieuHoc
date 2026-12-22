/** Companions unlocked by the total number of stars; artwork lives in src/art/Character.tsx. */
export interface Pet {
  id: string;
  name: string;
  stars: number;
}

export const PETS: Pet[] = [
  { id: 'owl', name: 'Cú Tí', stars: 0 },
  { id: 'chick', name: 'Gà Bông', stars: 3 },
  { id: 'rabbit', name: 'Thỏ Mây', stars: 6 },
  { id: 'cat', name: 'Mèo Mun', stars: 10 },
  { id: 'dog', name: 'Cún Vàng', stars: 15 },
  { id: 'panda', name: 'Gấu Trúc', stars: 21 },
  { id: 'fox', name: 'Cáo Lửa', stars: 28 },
  { id: 'penguin', name: 'Cánh Cụt', stars: 36 },
  { id: 'dolphin', name: 'Cá Heo', stars: 45 },
  { id: 'lion', name: 'Sư Tử', stars: 60 },
  { id: 'unicorn', name: 'Kỳ Lân', stars: 80 },
  { id: 'dragon', name: 'Rồng Con', stars: 100 },
];

/** The chosen companion, falling back to Cú Tí when it is not unlocked. */
export function activePet(id: string | undefined, stars: number): Pet {
  const pet = PETS.find((p) => p.id === id);
  return pet && pet.stars <= stars ? pet : PETS[0];
}
