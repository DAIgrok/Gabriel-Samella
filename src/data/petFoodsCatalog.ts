export interface PetFoodCatalogItem {
  id: string;
  name: string;
  category: 'peixes' | 'frutas' | 'bebidas' | 'doces';
  price: number;
  hungerBoost: number;
  thirstBoost: number;
  happyBoost: number;
  artKind: string;
  accentHex: string;
  secondaryHex: string;
}

export const PET_FOODS_CATALOG: PetFoodCatalogItem[] = [
  {
    id: 'food-sardinha',
    name: 'Sardinha',
    category: 'peixes',
    price: 2,
    hungerBoost: 30,
    thirstBoost: 0,
    happyBoost: 10,
    artKind: 'fish',
    accentHex: '#60a5fa',
    secondaryHex: '#e2e8f0',
  },
  {
    id: 'food-morango',
    name: 'Morango',
    category: 'frutas',
    price: 2,
    hungerBoost: 22,
    thirstBoost: 10,
    happyBoost: 14,
    artKind: 'berry',
    accentHex: '#f43f5e',
    secondaryHex: '#fda4af',
  },
  {
    id: 'food-agua',
    name: 'Água Fresquinha',
    category: 'bebidas',
    price: 1,
    hungerBoost: 0,
    thirstBoost: 38,
    happyBoost: 8,
    artKind: 'water',
    accentHex: '#38bdf8',
    secondaryHex: '#bae6fd',
  },
  {
    id: 'food-bolo-aniversario',
    name: 'Bolo de Aniversário',
    category: 'doces',
    price: 4,
    hungerBoost: 42,
    thirstBoost: 0,
    happyBoost: 30,
    artKind: 'cake',
    accentHex: '#fbcfe8',
    secondaryHex: '#ec4899',
  },
];

export function findPetFoodById(id?: string): PetFoodCatalogItem | undefined {
  if (!id) return undefined;
  return PET_FOODS_CATALOG.find((item) => item.id === id);
}
