import { Category, Item } from './types.ts';

export const CATEGORIES: Category[] = [
  'FMCG',
  'Grooming',
  'E-commerce',
  'Food',
  'Transport',
  'Bills',
  'Fast Food',
  'Packaged Food',
  'Utilities',
  'Health',
  'Education',
  'Other'
];

export const INITIAL_ITEMS: Item[] = [
  { id: '1', name: 'Milk', category: 'Food', unit: 'ltr', currentPrice: 30, history: [{ name: 'Milk', category: 'Food', price: 30, updatedAt: Date.now() }], isFavourite: true },
  { id: '2', name: 'Bread', category: 'Food', unit: 'pc', currentPrice: 40, history: [{ name: 'Bread', category: 'Food', price: 40, updatedAt: Date.now() }], isFavourite: true },
  { id: '3', name: 'Shampoo', category: 'Grooming', unit: 'pkt', currentPrice: 150, history: [{ name: 'Shampoo', category: 'Grooming', price: 150, updatedAt: Date.now() }], isFavourite: false },
  { id: '4', name: 'Rice (Chawal)', category: 'FMCG', unit: 'kg', currentPrice: 60, history: [{ name: 'Rice (Chawal)', category: 'FMCG', price: 60, updatedAt: Date.now() }], isFavourite: true },
  { id: '5', name: 'Soap', category: 'Grooming', unit: 'pc', currentPrice: 45, history: [{ name: 'Soap', category: 'Grooming', price: 45, updatedAt: Date.now() }], isFavourite: false },
  { id: '6', name: 'Aata (Wheat Flour)', category: 'Food', unit: 'kg', currentPrice: 450, history: [{ name: 'Aata (Wheat Flour)', category: 'Food', price: 450, updatedAt: Date.now() }], isFavourite: true },
  { id: '7', name: 'Gehu (Wheat)', category: 'Food', unit: 'kg', currentPrice: 35, history: [{ name: 'Gehu (Wheat)', category: 'Food', price: 35, updatedAt: Date.now() }], isFavourite: false },
  { id: '8', name: 'Dal (Lentils)', category: 'Food', unit: 'kg', currentPrice: 120, history: [{ name: 'Dal (Lentils)', category: 'Food', price: 120, updatedAt: Date.now() }], isFavourite: true },
  { id: '9', name: 'Cooking Oil', category: 'FMCG', unit: 'ltr', currentPrice: 180, history: [{ name: 'Cooking Oil', category: 'FMCG', price: 180, updatedAt: Date.now() }], isFavourite: true },
  { id: '10', name: 'Sugar (Cheeni)', category: 'FMCG', unit: 'kg', currentPrice: 45, history: [{ name: 'Sugar (Cheeni)', category: 'FMCG', price: 45, updatedAt: Date.now() }], isFavourite: true },
  { id: '11', name: 'Salt (Namak)', category: 'FMCG', unit: 'pkt', currentPrice: 20, history: [{ name: 'Salt (Namak)', category: 'FMCG', price: 20, updatedAt: Date.now() }], isFavourite: true },
  { id: '12', name: 'Tea (Chai Patti)', category: 'FMCG', unit: 'pkt', currentPrice: 150, history: [{ name: 'Tea (Chai Patti)', category: 'FMCG', price: 150, updatedAt: Date.now() }], isFavourite: true },
  { id: '13', name: 'Coffee', category: 'FMCG', unit: 'pkt', currentPrice: 250, history: [{ name: 'Coffee', category: 'FMCG', price: 250, updatedAt: Date.now() }], isFavourite: false },
  { id: '14', name: 'Toothpaste', category: 'Grooming', unit: 'pkt', currentPrice: 90, history: [{ name: 'Toothpaste', category: 'Grooming', price: 90, updatedAt: Date.now() }], isFavourite: true },
  { id: '15', name: 'Turmeric (Haldi)', category: 'FMCG', unit: 'pkt', currentPrice: 40, history: [{ name: 'Turmeric (Haldi)', category: 'FMCG', price: 40, updatedAt: Date.now() }], isFavourite: false },
  { id: '16', name: 'Red Chili Powder', category: 'FMCG', unit: 'pkt', currentPrice: 50, history: [{ name: 'Red Chili Powder', category: 'FMCG', price: 50, updatedAt: Date.now() }], isFavourite: false },
  { id: '17', name: 'Coriander Powder', category: 'FMCG', unit: 'pkt', currentPrice: 35, history: [{ name: 'Coriander Powder', category: 'FMCG', price: 35, updatedAt: Date.now() }], isFavourite: false },
  { id: '18', name: 'Cumin (Jeera)', category: 'FMCG', unit: 'pkt', currentPrice: 80, history: [{ name: 'Cumin (Jeera)', category: 'FMCG', price: 80, updatedAt: Date.now() }], isFavourite: false },
  { id: '19', name: 'Mustard Seeds (Rai)', category: 'FMCG', unit: 'pkt', currentPrice: 30, history: [{ name: 'Mustard Seeds (Rai)', category: 'FMCG', price: 30, updatedAt: Date.now() }], isFavourite: false },
  { id: '20', name: 'Garlic (Lahsun)', category: 'Food', unit: 'kg', currentPrice: 200, history: [{ name: 'Garlic (Lahsun)', category: 'Food', price: 200, updatedAt: Date.now() }], isFavourite: false },
  { id: '21', name: 'Ginger (Adrak)', category: 'Food', unit: 'kg', currentPrice: 100, history: [{ name: 'Ginger (Adrak)', category: 'Food', price: 100, updatedAt: Date.now() }], isFavourite: false },
  { id: '22', name: 'Onion (Pyaz)', category: 'Food', unit: 'kg', currentPrice: 40, history: [{ name: 'Onion (Pyaz)', category: 'Food', price: 40, updatedAt: Date.now() }], isFavourite: true },
  { id: '23', name: 'Potato (Aloo)', category: 'Food', unit: 'kg', currentPrice: 30, history: [{ name: 'Potato (Aloo)', category: 'Food', price: 30, updatedAt: Date.now() }], isFavourite: true },
  { id: '24', name: 'Tomato (Tamatar)', category: 'Food', unit: 'kg', currentPrice: 40, history: [{ name: 'Tomato (Tamatar)', category: 'Food', price: 40, updatedAt: Date.now() }], isFavourite: true },
  { id: '25', name: 'Ghee', category: 'Food', unit: 'ltr', currentPrice: 650, history: [{ name: 'Ghee', category: 'Food', price: 650, updatedAt: Date.now() }], isFavourite: true },
  { id: '26', name: 'Paneer', category: 'Food', unit: 'kg', currentPrice: 400, history: [{ name: 'Paneer', category: 'Food', price: 400, updatedAt: Date.now() }], isFavourite: false },
  { id: '27', name: 'Curd (Dahi)', category: 'Food', unit: 'pkt', currentPrice: 35, history: [{ name: 'Curd (Dahi)', category: 'Food', price: 35, updatedAt: Date.now() }], isFavourite: true },
  { id: '28', name: 'Besan', category: 'Food', unit: 'pkt', currentPrice: 100, history: [{ name: 'Besan', category: 'Food', price: 100, updatedAt: Date.now() }], isFavourite: false },
  { id: '29', name: 'Maida', category: 'Food', unit: 'pkt', currentPrice: 50, history: [{ name: 'Maida', category: 'Food', price: 50, updatedAt: Date.now() }], isFavourite: false },
  { id: '30', name: 'Suji', category: 'Food', unit: 'pkt', currentPrice: 60, history: [{ name: 'Suji', category: 'Food', price: 60, updatedAt: Date.now() }], isFavourite: false },
  { id: '31', name: 'Poha', category: 'Food', unit: 'pkt', currentPrice: 70, history: [{ name: 'Poha', category: 'Food', price: 70, updatedAt: Date.now() }], isFavourite: false },
  { id: '32', name: 'Eggs', category: 'Food', unit: 'pc', currentPrice: 7, history: [{ name: 'Eggs', category: 'Food', price: 7, updatedAt: Date.now() }], isFavourite: true },
  { id: '33', name: 'Detergent Powder', category: 'FMCG', unit: 'pkt', currentPrice: 120, history: [{ name: 'Detergent Powder', category: 'FMCG', price: 120, updatedAt: Date.now() }], isFavourite: true },
  { id: '34', name: 'Dishwash Bar', category: 'FMCG', unit: 'pc', currentPrice: 15, history: [{ name: 'Dishwash Bar', category: 'FMCG', price: 15, updatedAt: Date.now() }], isFavourite: true },
  { id: '35', name: 'Biscuits', category: 'FMCG', unit: 'pkt', currentPrice: 20, history: [{ name: 'Biscuits', category: 'FMCG', price: 20, updatedAt: Date.now() }], isFavourite: true },
  { id: '36', name: 'Namkeen', category: 'FMCG', unit: 'pkt', currentPrice: 50, history: [{ name: 'Namkeen', category: 'FMCG', price: 50, updatedAt: Date.now() }], isFavourite: false },
  { id: '37', name: 'Butter', category: 'Food', unit: 'pkt', currentPrice: 60, history: [{ name: 'Butter', category: 'Food', price: 60, updatedAt: Date.now() }], isFavourite: true },
  { id: '38', name: 'Honey', category: 'Food', unit: 'pkt', currentPrice: 150, history: [{ name: 'Honey', category: 'Food', price: 150, updatedAt: Date.now() }], isFavourite: false },
  { id: '39', name: 'Jam', category: 'Food', unit: 'pkt', currentPrice: 100, history: [{ name: 'Jam', category: 'Food', price: 100, updatedAt: Date.now() }], isFavourite: false },
  { id: '40', name: 'Ketchup', category: 'Food', unit: 'pkt', currentPrice: 120, history: [{ name: 'Ketchup', category: 'Food', price: 120, updatedAt: Date.now() }], isFavourite: false },
  { id: '41', name: 'Pickle', category: 'Food', unit: 'pkt', currentPrice: 90, history: [{ name: 'Pickle', category: 'Food', price: 90, updatedAt: Date.now() }], isFavourite: false },
  { id: '42', name: 'Handwash', category: 'Grooming', unit: 'pkt', currentPrice: 40, history: [{ name: 'Handwash', category: 'Grooming', price: 40, updatedAt: Date.now() }], isFavourite: true },
  { id: '43', name: 'Shaving Cream', category: 'Grooming', unit: 'pkt', currentPrice: 100, history: [{ name: 'Shaving Cream', category: 'Grooming', price: 100, updatedAt: Date.now() }], isFavourite: false },
  { id: '44', name: 'Deodorant', category: 'Grooming', unit: 'pkt', currentPrice: 200, history: [{ name: 'Deodorant', category: 'Grooming', price: 200, updatedAt: Date.now() }], isFavourite: false },
  { id: '45', name: 'Moisturizer', category: 'Grooming', unit: 'pkt', currentPrice: 150, history: [{ name: 'Moisturizer', category: 'Grooming', price: 150, updatedAt: Date.now() }], isFavourite: false },
  { id: '46', name: 'Toilet Cleaner', category: 'FMCG', unit: 'pkt', currentPrice: 100, history: [{ name: 'Toilet Cleaner', category: 'FMCG', price: 100, updatedAt: Date.now() }], isFavourite: true },
  { id: '47', name: 'Floor Cleaner', category: 'FMCG', unit: 'pkt', currentPrice: 120, history: [{ name: 'Floor Cleaner', category: 'FMCG', price: 120, updatedAt: Date.now() }], isFavourite: true },
  { id: '48', name: 'Napkins/Tissues', category: 'FMCG', unit: 'pkt', currentPrice: 50, history: [{ name: 'Napkins/Tissues', category: 'FMCG', price: 50, updatedAt: Date.now() }], isFavourite: false },
  { id: '49', name: 'Garbage Bags', category: 'FMCG', unit: 'pkt', currentPrice: 60, history: [{ name: 'Garbage Bags', category: 'FMCG', price: 60, updatedAt: Date.now() }], isFavourite: false },
  { id: '50', name: 'Matchbox', category: 'FMCG', unit: 'pc', currentPrice: 1, history: [{ name: 'Matchbox', category: 'FMCG', price: 1, updatedAt: Date.now() }], isFavourite: false },
  ...Array.from({ length: 200 }, (_, i) => {
    const name = `Grocery Item ${i + 51}`;
    const category = i % 3 === 0 ? 'FMCG' : i % 3 === 1 ? 'Food' : 'Grooming';
    const price = (i % 50) + 10;
    return {
      id: `item-${i + 51}`,
      name,
      category,
      unit: i % 4 === 0 ? 'kg' : i % 4 === 1 ? 'ltr' : i % 4 === 2 ? 'pkt' : 'pc',
      currentPrice: price,
      history: [{ name, category, price, updatedAt: Date.now() }],
      isFavourite: false,
    };
  }) as any
];

export const EXPENSE_THRESHOLDS = {
  LOW: 500,
  MEDIUM: 1500,
};
