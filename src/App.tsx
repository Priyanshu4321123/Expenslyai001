/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, type ChangeEvent } from 'react';
import { Calendar as CalendarIcon, Package, Sparkles, Plus, Search, ChevronLeft, ChevronRight, Star, History, TrendingDown, Trash2, Edit3, Check, X } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { useExpenseStore } from './useExpenseStore.ts';
import { CATEGORIES, EXPENSE_THRESHOLDS } from './constants.ts';
import { Category, ExpenseItemEntry, Item } from './types.ts';
import { GoogleGenAI } from "@google/genai";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

function Header({ activeTab, onTabChange }: { activeTab: string, onTabChange: (tab: string) => void }) {
  return (
    <header className="fixed top-0 left-0 right-0 h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 z-50 flex items-center justify-between px-8">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Expensly <span className="text-indigo-600">AI</span></h1>
      </div>
      <nav className="flex items-center bg-slate-100 p-1.5 rounded-2xl border border-slate-200/50">
        {[
          { id: 'calendar', icon: CalendarIcon, label: 'Tracker' },
          { id: 'items', icon: Package, label: 'Catalog' },
          { id: 'insights', icon: Sparkles, label: 'AI Coach' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              "flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold transition-all duration-300",
              activeTab === tab.id 
                ? "bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200" 
                : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
            )}
          >
            <tab.icon className="w-4 h-4" />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </nav>
    </header>
  );
}

// --- Predictive Input Component ---

function PredictiveInput({ 
  items, 
  onSelect 
}: { 
  items: Item[], 
  onSelect: (item: Item) => void 
}) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Item[]>([]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);

    if (val.trim()) {
      const filtered = items.filter(i => 
        i.name.toLowerCase().includes(val.toLowerCase())
      ).slice(0, 5);
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  };

  const handleSelect = (item: Item) => {
    onSelect(item);
    setQuery('');
    setSuggestions([]);
  };

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={handleChange}
          placeholder="Search items..."
          className="w-full pl-11 pr-4 py-3 bg-slate-50/50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-sm transition-all placeholder:text-slate-400"
        />
      </div>
      <AnimatePresence>
        {suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-3 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-[100] ring-1 ring-black/5"
          >
            {suggestions.map((item) => (
              <button
                key={item.id}
                onClick={() => handleSelect(item)}
                className="w-full text-left px-5 py-4 hover:bg-slate-50 flex items-center justify-between border-b last:border-0 border-slate-100 transition-colors"
              >
                <div>
                  <div className="text-sm font-bold text-slate-900">{item.name}</div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{item.category}</div>
                </div>
                <div className="text-indigo-600 font-black text-sm">₹{item.currentPrice}/{item.unit}</div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Calendar Highlight Logic ---
const getExpenseColor = (total: number) => {
  if (total === 0) return '';
  if (total < EXPENSE_THRESHOLDS.LOW) return 'bg-emerald-50 border-emerald-200 text-emerald-700';
  if (total < EXPENSE_THRESHOLDS.MEDIUM) return 'bg-amber-50 border-amber-200 text-amber-700';
  return 'bg-rose-50 border-rose-200 text-rose-700';
};

// --- Main App ---

export default function App() {
  const { state, addItem, updateItemPrice, updateItemDetails, toggleFavourite, deleteItem, saveExpense } = useExpenseStore();
  const [activeTab, setActiveTab] = useState('calendar');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

  // Month navigation
  const daysInMonth = eachDayOfInterval({
    start: startOfMonth(currentDate),
    end: endOfMonth(currentDate)
  });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  // Day Modal Logic
  const handleDayClick = (day: Date) => setSelectedDay(day);
  const closeDayModal = () => setSelectedDay(null);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900 overflow-x-hidden">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="pt-28 pb-12 max-w-7xl mx-auto px-8">
        <AnimatePresence mode="wait">
          {activeTab === 'calendar' && (
            <motion.div
              key="calendar"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="grid grid-cols-1 md:grid-cols-12 gap-6"
            >
              {/* Main Calendar Bento */}
              <div className="md:col-span-8 bg-white rounded-[40px] border border-slate-200 p-8 shadow-sm">
                <div className="flex items-center justify-between mb-10">
                  <div>
                    <h2 className="text-4xl font-black text-slate-900 tracking-tight">{format(currentDate, 'MMMM yyyy')}</h2>
                    <p className="text-slate-400 text-sm font-medium mt-1">Daily expenditure heat-map overview.</p>
                  </div>
                  <div className="flex bg-slate-100 rounded-2xl border border-slate-200/50 p-1.5">
                    <button onClick={prevMonth} className="p-2.5 hover:bg-white hover:shadow-sm rounded-xl text-slate-500 transition-all"><ChevronLeft className="w-5 h-5" /></button>
                    <button onClick={nextMonth} className="p-2.5 hover:bg-white hover:shadow-sm rounded-xl text-slate-500 transition-all"><ChevronRight className="w-5 h-5" /></button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-4">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="text-center text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4">
                      {day}
                    </div>
                  ))}
                  {Array.from({ length: startOfMonth(currentDate).getDay() }).map((_, i) => (
                    <div key={`empty-${i}`} className="aspect-square opacity-0" />
                  ))}
                  {daysInMonth.map(day => {
                    const dateKey = format(day, 'yyyy-MM-dd');
                    const expense = state.expenses[dateKey];
                    const colorClass = getExpenseColor(expense?.total || 0);

                    return (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        key={dateKey}
                        onClick={() => handleDayClick(day)}
                        className={cn(
                          "aspect-square rounded-3xl border flex flex-col p-4 text-left relative transition-all group",
                          colorClass ? colorClass : "bg-slate-50/50 border-slate-100 hover:border-indigo-300 hover:shadow-xl hover:bg-white"
                        )}
                      >
                        <span className="text-base font-black opacity-30 group-hover:opacity-100 transition-opacity">{format(day, 'd')}</span>
                        {expense && (
                          <div className="mt-auto">
                            <div className="text-xs font-black tracking-tight mb-1">₹{expense.total.toLocaleString()}</div>
                            <div className="w-full bg-black/5 h-1 rounded-full overflow-hidden">
                               <div className="h-full bg-current opacity-40" style={{ width: `${Math.min(100, (expense.total / EXPENSE_THRESHOLDS.MEDIUM) * 100)}%` }} />
                            </div>
                          </div>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Sidebar Bento Column */}
              <div className="md:col-span-4 space-y-6">
                 <div className="bg-slate-900 rounded-[40px] p-8 text-white shadow-2xl shadow-slate-200 border border-slate-800">
                    <div className="flex justify-between items-start mb-12">
                      <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center">
                        <TrendingDown className="w-6 h-6 text-white" />
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Month Total</p>
                        <p className="text-3xl font-black text-indigo-400">₹{Object.values(state.expenses).reduce((acc: number, curr: any) => acc + curr.total, 0).toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="space-y-6">
                      <h3 className="text-lg font-bold">Quick Legend</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50">
                          <span className="text-sm font-bold flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-400" /> Low</span>
                          <span className="text-xs text-slate-500">{'<'}₹{EXPENSE_THRESHOLDS.LOW}</span>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50">
                          <span className="text-sm font-bold flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-amber-400" /> Medium</span>
                          <span className="text-xs text-slate-500">{'<'}₹{EXPENSE_THRESHOLDS.MEDIUM}</span>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50">
                          <span className="text-sm font-bold flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-rose-500" /> Heavy</span>
                          <span className="text-xs text-slate-500">{'≥'}₹{EXPENSE_THRESHOLDS.MEDIUM}</span>
                        </div>
                      </div>
                    </div>
                 </div>

                 {/* Favourites Small Bento */}
                 <div className="bg-white rounded-[40px] border border-slate-200 p-8 shadow-sm">
                    <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6">Shelf Favorites</h3>
                    <div className="flex flex-wrap gap-2">
                       {state.items.filter((i: Item) => i.isFavourite).slice(0, 8).map((fav: Item) => (
                         <div key={fav.id} className="px-4 py-2.5 bg-slate-50 rounded-2xl text-[11px] font-bold text-slate-600 border border-slate-100">
                           {fav.name}
                         </div>
                       ))}
                       {state.items.filter((i: Item) => i.isFavourite).length === 0 && (
                         <p className="text-xs text-slate-300 italic">No starred items.</p>
                       )}
                    </div>
                 </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'items' && <ItemsView state={state} addItem={addItem} updatePrice={updateItemPrice} updateDetails={updateItemDetails} toggleFav={toggleFavourite} deleteItem={deleteItem} />}
          {activeTab === 'insights' && <InsightsView state={state} />}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {selectedDay && (
          <DayModal 
            date={selectedDay} 
            onClose={closeDayModal} 
            state={state} 
            saveExpense={saveExpense} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Sub-components for Items ---

function ItemCard({ item, updatePrice, updateDetails, toggleFav, deleteItem, setHistoryItem }: { item: Item, updatePrice: any, updateDetails: any, toggleFav: any, deleteItem: any, setHistoryItem: any }) {
  const [localPrice, setLocalPrice] = useState(item.currentPrice.toString());
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [editName, setEditName] = useState(item.name);
  const [editCategory, setEditCategory] = useState(item.category);
  const [editUnit, setEditUnit] = useState(item.unit);

  const handleUpdate = () => {
    const val = parseFloat(localPrice);
    if (!isNaN(val) && val !== item.currentPrice) {
      updatePrice(item.id, val);
    }
  };

  const handleDetailsUpdate = () => {
    updateDetails(item.id, editName, editCategory, editUnit);
    setIsEditingDetails(false);
  };

  if (isDeleting) {
    return (
      <div className="bg-rose-50 p-8 rounded-[40px] border border-rose-200 shadow-sm flex flex-col items-center justify-center text-center space-y-4 animate-in fade-in zoom-in duration-300">
        <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center">
          <Trash2 className="w-8 h-8 text-rose-600" />
        </div>
        <div>
          <h3 className="text-lg font-black text-rose-900">Delete Item?</h3>
          <p className="text-xs text-rose-600 font-medium">This cannot be undone.</p>
        </div>
        <div className="flex gap-2 w-full">
          <button 
            onClick={() => setIsDeleting(false)}
            className="flex-1 py-3 bg-white border border-rose-200 text-rose-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-50 transition-all"
          >
            Cancel
          </button>
          <button 
            onClick={() => deleteItem(item.id)}
            className="flex-1 py-3 bg-rose-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-700 transition-all shadow-lg shadow-rose-200"
          >
            Delete
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden">
      <div className="flex justify-between items-start mb-6">
        <div className="min-w-0 flex-1">
          {isEditingDetails ? (
            <div className="space-y-2 pr-4">
              <input 
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full text-lg font-black bg-slate-50 border border-slate-200 px-3 py-1 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <div className="flex gap-2">
                <select 
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value as Category)}
                  className="text-[10px] font-black bg-slate-50 border border-slate-200 px-2 py-1 rounded-lg uppercase"
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <select 
                  value={editUnit}
                  onChange={(e) => setEditUnit(e.target.value as any)}
                  className="text-[10px] font-black bg-slate-50 border border-slate-200 px-2 py-1 rounded-lg uppercase"
                >
                  <option value="pc">pc</option>
                  <option value="kg">kg</option>
                  <option value="gm">gm</option>
                  <option value="ltr">ltr</option>
                  <option value="pkt">pkt</option>
                </select>
              </div>
            </div>
          ) : (
            <>
              <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em]">{item.category}</span>
              <h3 className="text-2xl font-black text-slate-900 mt-1 truncate">{item.name}</h3>
            </>
          )}
        </div>
        <div className="flex gap-2 shrink-0">
          {isEditingDetails ? (
            <>
              <button 
                onClick={handleDetailsUpdate}
                className="p-2.5 rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-all"
                title="Save Changes"
              >
                <Check className="w-5 h-5" />
              </button>
              <button 
                onClick={() => {
                  setIsEditingDetails(false);
                  setEditName(item.name);
                  setEditCategory(item.category);
                  setEditUnit(item.unit);
                }}
                className="p-2.5 rounded-xl border border-slate-100 bg-slate-50 text-slate-400 hover:bg-rose-50 hover:text-rose-500 transition-all"
                title="Cancel"
              >
                <X className="w-5 h-5" />
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={() => setIsEditingDetails(true)}
                className="p-2.5 rounded-xl border border-slate-100 hover:border-indigo-200 text-slate-300 hover:text-indigo-500 transition-all"
                title="Edit Details"
              >
                <Edit3 className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setIsDeleting(true)}
                className="p-2.5 rounded-xl border border-slate-100 hover:border-rose-200 text-slate-300 hover:text-rose-500 transition-all"
                title="Delete from Catalog"
              >
                <Trash2 className="w-5 h-5" />
              </button>
              <button 
                onClick={() => toggleFav(item.id)}
                className="p-2.5 rounded-xl border border-slate-100 hover:border-amber-200 transition-all"
              >
                <Star className={cn("w-5 h-5 transition-all", item.isFavourite ? "text-amber-400 fill-amber-400 scale-110" : "text-slate-300 hover:text-amber-200")} />
              </button>
            </>
          )}
        </div>
      </div>
      
      <div className="flex items-center justify-between mb-8">
        <div className="text-4xl font-black text-indigo-600 tracking-tight">₹{item.currentPrice}<span className="text-lg opacity-40 ml-1">/{item.unit}</span></div>
        <button 
          onClick={() => setHistoryItem(item)}
          className="flex items-center gap-2 text-[10px] text-slate-400 font-black uppercase tracking-widest hover:text-indigo-500 transition-colors bg-slate-50 px-4 py-2 rounded-full"
        >
          <History className="w-3 h-3" />
          Product Log
        </button>
      </div>

      <div className="space-y-4">
        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Set New Price</div>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">₹</div>
            <input
              type="number"
              value={localPrice}
              onChange={(e) => setLocalPrice(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 pl-8 pr-4 py-3 rounded-2xl text-sm font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all"
            />
          </div>
          <button 
            onClick={handleUpdate}
            disabled={parseFloat(localPrice) === item.currentPrice || isNaN(parseFloat(localPrice))}
            className="px-4 py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Update
          </button>
        </div>
      </div>
    </div>
  );
}

function ItemsView({ state, addItem, updatePrice, updateDetails, toggleFav, deleteItem }: { 
  state: any, 
  addItem: any, 
  updatePrice: any, 
  updateDetails: any,
  toggleFav: any,
  deleteItem: any
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', category: 'FMCG' as Category, price: 0, unit: 'pc' as Item['unit'] });
  const [search, setSearch] = useState('');
  const [historyItem, setHistoryItem] = useState<Item | null>(null);

  const filteredItems = state.items.filter((i: Item) => 
    i.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-5xl font-black text-slate-900 tracking-tighter">Item Database</h2>
          <p className="text-slate-400 text-sm font-medium mt-2">Manage global prices and transaction history logs.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-3 bg-indigo-600 text-white px-8 py-4 rounded-[20px] text-sm font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
        >
          <Plus className="w-5 h-5" /> New Master Item
        </button>
      </div>

      <div className="relative group">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400 transition-colors group-focus-within:text-indigo-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search catalog for price updates..."
          className="w-full pl-16 pr-6 py-5 bg-white border border-slate-200 rounded-[32px] focus:outline-none focus:ring-4 focus:ring-indigo-500/10 shadow-sm transition-all text-lg font-medium"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredItems.map((item: Item) => (
          <ItemCard 
            key={item.id} 
            item={item} 
            updatePrice={updatePrice} 
            updateDetails={updateDetails}
            toggleFav={toggleFav} 
            deleteItem={deleteItem}
            setHistoryItem={setHistoryItem} 
          />
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[101] p-6">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white max-w-md w-full rounded-3xl p-8 space-y-6 shadow-2xl"
          >
            <h3 className="text-2xl font-bold">New Item</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Item Name</label>
                <input 
                  autoFocus
                  className="w-full bg-gray-50 border border-gray-200 p-3 rounded-2xl text-sm"
                  placeholder="e.g. Avocado"
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Category</label>
                <select 
                  className="w-full bg-gray-50 border border-gray-200 p-3 rounded-2xl text-sm"
                  onChange={(e) => setNewItem({ ...newItem, category: e.target.value as Category })}
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Unit</span>
                  <select 
                    value={newItem.unit}
                    onChange={(e) => setNewItem({ ...newItem, unit: e.target.value as any })}
                    className="w-full bg-gray-50 border border-gray-200 px-4 py-3 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="pc">Piece (pc)</option>
                    <option value="kg">Kilogram (kg)</option>
                    <option value="gm">Gram (gm)</option>
                    <option value="ltr">Litre (ltr)</option>
                    <option value="pkt">Packet (pkt)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Base Price / Unit</span>
                  <input 
                    type="number" 
                    value={newItem.price} 
                    onChange={(e) => setNewItem({ ...newItem, price: parseFloat(e.target.value) })}
                    placeholder="₹0"
                    className="w-full bg-gray-50 border border-gray-200 px-4 py-3 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => setShowAdd(false)}
                className="flex-1 px-4 py-3 border border-gray-200 rounded-2xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  addItem(newItem.name, newItem.category, newItem.price, newItem.unit);
                  setShowAdd(false);
                }}
                className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-2xl text-sm font-semibold hover:bg-indigo-700 transition-all"
              >
                Create Item
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {historyItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[101] p-6">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white max-w-md w-full rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[70vh]"
          >
            <div className="p-8 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-black text-gray-900">{historyItem.name}</h3>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Product History Log</p>
              </div>
              <button onClick={() => setHistoryItem(null)} className="p-2 hover:bg-gray-100 rounded-full">
                <Plus className="rotate-45 w-6 h-6 text-gray-400" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-8 space-y-4 custom-scrollbar">
              {historyItem.history.slice().reverse().map((h, i) => (
                <div key={i} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{format(h.updatedAt, 'MMM d, yyyy HH:mm')}</div>
                    <div className="text-lg font-black text-indigo-600">₹{h.price}</div>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-[9px] font-black bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full uppercase tracking-tighter">{h.name}</span>
                    <span className="text-[9px] font-black bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full uppercase tracking-tighter">{h.category}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-8 bg-indigo-50 border-t border-indigo-100">
              <p className="text-xs text-indigo-600 font-medium italic">Updates to name, category, or price are logged here.</p>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}

function DayModal({ date, onClose, state, saveExpense }: { 
  date: Date, 
  onClose: () => void, 
  state: any, 
  saveExpense: any 
}) {
  const dateKey = format(date, 'yyyy-MM-dd');
  const existing = state.expenses[dateKey];
  const [entries, setEntries] = useState<ExpenseItemEntry[]>(existing?.items || []);

  const favourites = state.items.filter((i: Item) => i.isFavourite);

  const addEntry = (item: Item) => {
    const existingIdx = entries.findIndex(e => e.itemId === item.id);
    if (existingIdx > -1) {
      const newEntries = [...entries];
      newEntries[existingIdx].quantity += 1;
      setEntries(newEntries);
    } else {
      setEntries([...entries, { 
        itemId: item.id, 
        name: item.name, 
        quantity: 1, 
        unit: item.unit,
        priceAtTime: item.currentPrice 
      }]);
    }
  };

  const updateEntryQuantity = (idx: number, qty: number) => {
    if (qty <= 0) return;
    const newEntries = [...entries];
    newEntries[idx].quantity = qty;
    setEntries(newEntries);
  };

  const removeEntry = (idx: number) => {
    setEntries(entries.filter((_, i) => i !== idx));
  };

  const total = entries.reduce((acc, curr) => acc + (curr.priceAtTime * curr.quantity), 0);

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl flex items-center justify-center z-[200] p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 40 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 40 }}
        className="bg-white w-full max-w-5xl rounded-[48px] overflow-hidden flex flex-col md:flex-row h-[90vh] md:h-[85vh] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)] border border-white/20"
      >
        {/* Left Side: Entry Form */}
        <div className="flex-1 p-10 flex flex-col min-h-0 border-b md:border-b-0 md:border-r border-slate-100">
          <div className="flex justify-between items-start mb-10">
            <div>
              <p className="text-[12px] font-black text-indigo-500 uppercase tracking-[0.3em]">{format(date, 'EEEE')}</p>
              <h3 className="text-5xl font-black text-slate-900 mt-2 tracking-tighter">{format(date, 'MMM do')}</h3>
            </div>
            <button 
              onClick={onClose}
              className="p-4 hover:bg-slate-100 rounded-[20px] transition-all text-slate-400 hover:text-slate-900 ring-1 ring-slate-100 hover:ring-slate-300 shadow-sm"
            >
              <Plus className="w-6 h-6 rotate-45" />
            </button>
          </div>

          <div className="space-y-8 flex-1 overflow-y-auto pr-4 custom-scrollbar">
            <div className="bg-indigo-50 border border-indigo-100 p-6 rounded-[32px] space-y-4">
              <div className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] px-1">Quick Search & Add</div>
              <PredictiveInput items={state.items} onSelect={addEntry} />
            </div>

            <div className="space-y-4">
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Favorite Items</div>
              <div className="flex flex-wrap gap-3">
                {favourites.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No favorites starred yet.</p>
                ) : (
                  favourites.map((fav: Item) => (
                    <button
                      key={fav.id}
                      onClick={() => addEntry(fav)}
                      className="px-5 py-3 bg-white border border-slate-200 rounded-2xl text-[11px] font-black text-slate-600 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 transition-all flex items-center gap-2 group shadow-sm"
                    >
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 group-hover:scale-125 transition-transform" />
                      {fav.name}
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Slots/Summary - Dark Theme */}
        <div className="w-full md:w-[420px] bg-slate-900 p-10 flex flex-col text-slate-100">
          <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-10">Expenditure Overview</div>
          
          <div className="flex-1 overflow-y-auto space-y-4 pr-3 custom-scrollbar">
            {entries.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 opacity-20 text-indigo-400">
                <Package className="w-16 h-16 mb-4" />
                <p className="text-sm font-black tracking-widest uppercase">Empty Slot</p>
              </div>
            ) : (
              entries.map((entry, idx) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key={`${entry.itemId}-${idx}`}
                  className="bg-slate-800/80 p-5 rounded-3xl flex items-center justify-between group border border-slate-700/50 hover:bg-slate-800 transition-colors"
                >
                  <div className="min-w-0 flex-1 mr-4">
                    <div className="text-sm font-black text-white truncate">{entry.name}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <input 
                        type="number" 
                        step="0.01"
                        value={entry.quantity}
                        onChange={(e) => updateEntryQuantity(idx, parseFloat(e.target.value))}
                        className="w-16 bg-white/10 border border-white/10 rounded-lg px-2 py-1 text-[10px] font-black text-indigo-300"
                      />
                      <span className="text-[10px] text-slate-500 font-black tracking-widest uppercase">{entry.unit} • ₹{entry.priceAtTime}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-base font-black text-indigo-400">₹{(entry.priceAtTime * entry.quantity).toLocaleString()}</div>
                    <button 
                      onClick={() => removeEntry(idx)}
                      className="p-2.5 hover:bg-white/10 hover:text-rose-400 rounded-xl opacity-0 group-hover:opacity-100 transition-all border border-transparent hover:border-slate-600"
                    >
                      <Plus className="w-4 h-4 rotate-45" />
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          <div className="mt-10 pt-10 border-t border-slate-800">
            <div className="flex justify-between items-end mb-10">
              <div>
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] inline-block mb-2">Grand Total</span>
                <div className="text-5xl font-black text-white tracking-tighter">₹{total.toLocaleString()}</div>
              </div>
              <div className={cn(
                "px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest",
                total < EXPENSE_THRESHOLDS.LOW ? "bg-emerald-500/20 text-emerald-400" :
                total < EXPENSE_THRESHOLDS.MEDIUM ? "bg-amber-500/20 text-amber-400" :
                "bg-rose-500/20 text-rose-400"
              )}>
                {total < EXPENSE_THRESHOLDS.LOW ? 'Efficient' : total < EXPENSE_THRESHOLDS.MEDIUM ? 'Average' : 'Critical'}
              </div>
            </div>
            <button 
              onClick={() => {
                saveExpense(dateKey, entries);
                onClose();
              }}
              className="w-full bg-indigo-500 text-white py-6 rounded-[32px] font-black tracking-[0.2em] text-sm hover:bg-indigo-400 active:scale-[0.98] transition-all shadow-2xl shadow-indigo-500/20 uppercase"
            >
              Confirm Entry
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function InsightsView({ state }: { state: any }) {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const now = new Date();
  const currentMonthStr = format(now, 'yyyy-MM');
  const lastMonthStr = format(subMonths(now, 1), 'yyyy-MM');

  const getCategoryStats = (monthStr: string) => {
    const stats: Record<string, number> = {};
    Object.entries(state.expenses).forEach(([date, dayExp]: [string, any]) => {
      if (date.startsWith(monthStr)) {
        dayExp.items.forEach((entry: any) => {
          // Look up category from state.items because entry might not have it
          const item = state.items.find((i: any) => i.id === entry.itemId);
          const category = item ? item.category : 'Other';
          stats[category] = (stats[category] || 0) + (entry.priceAtTime * entry.quantity);
        });
      }
    });
    return stats;
  };

  const currentStats = getCategoryStats(currentMonthStr);
  const lastStats = getCategoryStats(lastMonthStr);

  const totalSpent = Object.values(currentStats).reduce((acc, curr) => acc + curr, 0);
  const lastTotalSpent = Object.values(lastStats).reduce((acc, curr) => acc + curr, 0);

  const comparisons = CATEGORIES.map(cat => {
    const curr = currentStats[cat] || 0;
    const prev = lastStats[cat] || 0;
    let diffPercent = 0;
    if (prev > 0) {
      diffPercent = ((curr - prev) / prev) * 100;
    } else if (curr > 0) {
      diffPercent = 100; // 100% increase if there was nothing before
    }
    return { category: cat, current: curr, previous: prev, diff: diffPercent };
  }).filter(c => c.current > 0 || c.previous > 0);

  const getAIAnalysis = async () => {
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `
        Analyze these monthly expenses and provide actionable tips to reduce spending.
        Focus on identifying "wants" vs "needs".
        
        MONTH OVER MONTH COMPARISON:
        ${comparisons.map(c => `- ${c.category}: ₹${c.current} (vs ₹${c.previous} last month, ${c.diff > 0 ? '+' : ''}${c.diff.toFixed(1)}%)`).join('\n')}
        
        Total Spent This Month: ₹${totalSpent}
        Total Spent Last Month: ₹${lastTotalSpent}
        
        Items List: ${JSON.stringify(Object.values(state.expenses).filter((e: any, i: number, arr: any) => {
          // just a heuristic to get current month items
          const d = (e as any).date;
          return d && d.startsWith(currentMonthStr);
        }).flatMap((e: any) => e.items.map((i: any) => i.name)))}

        Instructions:
        1. Mention specific categories that saw a significant increase.
        2. Provide 3-4 concise, professional tips.
        3. Include practical "smart hacks" for cost saving:
           - Suggest units vs bulk (e.g., "Consider 1rs/2rs sachets for shampoo instead of bottles if it helps control usage").
           - Suggest local vs brands (e.g., "Shift from premium branded Aata/spices to local Chakki/Mandi options").
           - Generic alternatives for FMCG products.
        4. Keep the tone encouraging but direct.
        5. Use short bullet points.
      `;
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      setInsight(response.text || 'No data available');
    } catch (e) {
      console.error(e);
      setInsight("Encountered an issue. Check your Gemini API Secrets.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-4 bg-white p-12 rounded-[48px] shadow-sm border border-slate-200 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4 block">Monthly Velocity</span>
            <div className="text-7xl font-black text-slate-900 tracking-tighter">₹{totalSpent.toLocaleString()}</div>
            <div className="mt-4 flex items-center gap-2">
              <span className={cn(
                "text-xs font-black px-3 py-1 rounded-full",
                totalSpent <= lastTotalSpent ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
              )}>
                {totalSpent <= lastTotalSpent ? '↓' : '↑'} {Math.abs(lastTotalSpent === 0 ? 0 : ((totalSpent - lastTotalSpent) / lastTotalSpent) * 100).toFixed(1)}%
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">vs last month</span>
            </div>
          </div>
          <div className="mt-16 flex items-center gap-4 text-emerald-600 bg-emerald-50 px-6 py-4 rounded-3xl w-fit ring-1 ring-emerald-100">
            <TrendingDown className="w-6 h-6" />
            <span className="text-xs font-black uppercase tracking-widest italic">{totalSpent < lastTotalSpent ? 'Saving Trend' : 'Budget Alert'}</span>
          </div>
        </div>

        <div className="md:col-span-8 bg-indigo-600 p-12 rounded-[48px] shadow-2xl shadow-indigo-200 text-white relative overflow-hidden group">
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div>
              <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-8 border border-white/20 group-hover:rotate-12 transition-transform duration-500">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-5xl font-black leading-none tracking-tighter mb-6">AI Spend Optimization</h3>
              <p className="text-indigo-100 text-lg opacity-80 leading-relaxed max-w-xl font-medium">
                Get intelligent suggestions on what to reduce based on your daily grocery habits and consumption logs.
              </p>
            </div>
            <button 
              onClick={getAIAnalysis}
              disabled={loading}
              className="mt-12 bg-white text-indigo-600 px-10 py-5 rounded-[24px] font-black uppercase text-xs tracking-[0.2em] hover:scale-105 active:scale-95 transition-all w-fit disabled:opacity-50 shadow-xl"
            >
              {loading ? 'Analyzing Data...' : 'Perform Audit'}
            </button>
          </div>
          
          {/* Background Decorations */}
          <div className="absolute -right-10 -bottom-10 w-96 h-96 bg-indigo-500 rounded-full blur-[120px] opacity-40 animate-pulse" />
          <div className="absolute top-10 right-10 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-10 rounded-[48px] border border-slate-200 shadow-sm">
          <h3 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3">
             <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center"><Package className="w-4 h-4" /></div>
             Category Breakdown
          </h3>
          <div className="space-y-6">
            {comparisons.sort((a,b) => b.current - a.current).map(c => (
              <div key={c.category} className="space-y-2">
                <div className="flex justify-between items-end">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-slate-700">{c.category}</span>
                    <span className={cn(
                      "text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter",
                      c.diff > 0 ? "bg-rose-50 text-rose-600" : c.diff < 0 ? "bg-emerald-50 text-emerald-600" : "bg-slate-50 text-slate-400"
                    )}>
                      {c.diff > 0 ? '+' : ''}{c.diff.toFixed(0)}%
                    </span>
                  </div>
                  <span className="text-sm font-black text-slate-900">₹{c.current.toLocaleString()}</span>
                </div>
                <div className="h-2 bg-slate-50 rounded-full overflow-hidden flex">
                  <div className="bg-indigo-500 h-full transition-all duration-500" style={{ width: `${(c.current / totalSpent) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <AnimatePresence>
          {insight ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-indigo-50/50 p-12 rounded-[48px] border border-indigo-100/50 shadow-inner relative overflow-hidden"
            >
              <div className="absolute top-0 right-12 -translate-y-1/2 bg-amber-400 text-white px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.3em] shadow-lg">
                Strategy Report
              </div>
              <div className="relative z-10 prose prose-indigo max-w-none">
                <div className="whitespace-pre-wrap font-bold text-slate-700 leading-relaxed text-sm md:text-lg tracking-tight">
                  {insight}
                </div>
              </div>
              <div className="absolute left-0 bottom-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-amber-400" />
            </motion.div>
          ) : (
             <div className="bg-slate-50 rounded-[48px] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-12 text-slate-400 text-center">
                <Sparkles className="w-12 h-12 mb-4 opacity-20" />
                <p className="text-sm font-black uppercase tracking-widest leading-relaxed">Run a spending audit to get <br/> personalized AI insights</p>
             </div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

