
export type Category = 'FMCG' | 'Grooming' | 'E-commerce' | 'Food' | 'Transport' | 'Bills' | 'Fast Food' | 'Packaged Food' | 'Utilities' | 'Health' | 'Education' | 'Other';

export interface LogEntry {
  price: number;
  name: string;
  category: Category;
  updatedAt: number;
}

export interface Item {
  id: string;
  name: string;
  category: Category;
  unit: 'kg' | 'pc' | 'ltr' | 'gm' | 'pkt'; 
  currentPrice: number;
  history: LogEntry[];
  isFavourite: boolean;
}

export interface ExpenseItemEntry {
  itemId: string;
  name: string;
  quantity: number;
  unit: string;
  priceAtTime: number;
}

export interface DayExpense {
  date: string; // ISO format
  items: ExpenseItemEntry[];
  total: number;
}

export interface AppState {
  items: Item[];
  expenses: Record<string, DayExpense>; // key is YYYY-MM-DD
}
