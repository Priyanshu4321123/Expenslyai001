import { useEffect, useState } from 'react';
import { AppState, Item, Category, DayExpense, ExpenseItemEntry } from './types.ts';
import { INITIAL_ITEMS } from './constants.ts';

export function useExpenseStore() {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('expensly_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Migration for items structure changes
        const migratedItems = parsed.items.map((item: any) => {
          const migrated = { ...item };
          
          // Migrate priceHistory to history
          if (item.priceHistory && !item.history) {
            migrated.history = item.priceHistory.map((h: any) => ({
              ...h,
              name: item.name,
              category: item.category
            }));
            delete migrated.priceHistory;
          } else if (!item.history) {
            migrated.history = [{ 
              name: item.name, 
              category: item.category, 
              price: item.currentPrice, 
              updatedAt: Date.now() 
            }];
          }

          // Ensure unit exists
          if (!migrated.unit) {
            migrated.unit = 'pc';
          }

          return migrated;
        });

        return {
          ...parsed,
          items: migratedItems
        };
      } catch (e) {
        console.error("Failed to parse saved state", e);
      }
    }
    return {
      items: INITIAL_ITEMS,
      expenses: {},
    };
  });

  useEffect(() => {
    localStorage.setItem('expensly_state', JSON.stringify(state));
  }, [state]);

  const addItem = (name: string, category: Category, price: number, unit: Item['unit'] = 'pc') => {
    const newItem: Item = {
      id: crypto.randomUUID(),
      name,
      category,
      unit,
      currentPrice: price,
      history: [{ name, category, price, updatedAt: Date.now() }],
      isFavourite: false,
    };
    setState(prev => ({
      ...prev,
      items: [...prev.items, newItem],
    }));
    return newItem;
  };

  const updateItemPrice = (itemId: string, newPrice: number) => {
    setState(prev => ({
      ...prev,
      items: prev.items.map(item => {
        if (item.id === itemId) {
          return {
            ...item,
            currentPrice: newPrice,
            history: [...item.history, { name: item.name, category: item.category, price: newPrice, updatedAt: Date.now() }],
          };
        }
        return item;
      }),
    }));
  };

  const updateItemDetails = (itemId: string, name: string, category: Category, unit: Item['unit']) => {
    setState(prev => ({
      ...prev,
      items: prev.items.map(item => {
        if (item.id === itemId) {
          return {
            ...item,
            name,
            category,
            unit,
            history: [...item.history, { name, category, price: item.currentPrice, updatedAt: Date.now() }],
          };
        }
        return item;
      }),
    }));
  };

  const toggleFavourite = (itemId: string) => {
    setState(prev => ({
      ...prev,
      items: prev.items.map(item => 
        item.id === itemId ? { ...item, isFavourite: !item.isFavourite } : item
      ),
    }));
  };

  const deleteItem = (itemId: string) => {
    setState(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== itemId),
    }));
  };

  const saveExpense = (date: string, entries: ExpenseItemEntry[]) => {
    const total = entries.reduce((acc, curr) => acc + (curr.priceAtTime * curr.quantity), 0);
    setState(prev => ({
      ...prev,
      expenses: {
        ...prev.expenses,
        [date]: { date, items: entries, total },
      },
    }));
  };

  return {
    state,
    addItem,
    updateItemPrice,
    updateItemDetails,
    toggleFavourite,
    deleteItem,
    saveExpense,
  };
}
