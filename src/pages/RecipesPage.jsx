import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useRecipes } from '../contexts/RecipesContext';
import { getFridgeItems } from '../utils/api/consumer';

export default function RecipesPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const {
    recipes,
    loading,
    generating,
    error,
    message,
    fetchRecipesContext,
    generateRecipesContext,
    saveRecipeContext
  } = useRecipes();

  const [activeTab, setActiveTab] = useState('fridge'); // fridge, saved
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  // Custom Generation State
  const [showCustomGen, setShowCustomGen] = useState(false);
  const [fridgeItems, setFridgeItems] = useState([]);
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [loadingItems, setLoadingItems] = useState(false);

  useEffect(() => {
    fetchRecipesContext(activeTab);
  }, [fetchRecipesContext, activeTab]);

  // Fetch fridge items for custom selection
  const handleOpenCustomGen = async () => {
    setShowCustomGen(true);
    setLoadingItems(true);
    try {
      const response = await getFridgeItems();
      // API returns {items: [...]} or array directly
      const itemsArray = response?.items || response || [];
      // Extract unique product names
      const uniqueItems = [...new Set(itemsArray.map(i => i.product_name))];
      setFridgeItems(uniqueItems);
    } catch (err) {
      console.error("Error fetching fridge items", err);
      console.error("Error fetching fridge items", err);
      // We don't want to set global error just for item fetch failure, keep it local or just log
    } finally {
      setLoadingItems(false);
    }
  };

  const handleToggleIngredient = (item) => {
    if (selectedIngredients.includes(item)) {
      setSelectedIngredients(prev => prev.filter(i => i !== item));
    } else {
      setSelectedIngredients(prev => [...prev, item]);
    }
  };

  const handleGenerateCustom = () => {
    if (selectedIngredients.length === 0) return;
    setShowCustomGen(false); // Close selection
    generateRecipesContext({
      useFridgeItems: false,
      custom_ingredients: selectedIngredients,
      maxRecipes: 3,
      provider: 'chatgpt'
    });
  };

  const handleGenerateNew = () => {
    generateRecipesContext({
      useFridgeItems: true,
      maxRecipes: 3,
      provider: 'chatgpt'
    });
  };

  const handleSaveRecipe = async (recipe) => {
    try {
      const success = await saveRecipeContext(recipe);
      if (success) {
        alert('تم حفظ الوصفة بنجاح!');
      } else {
        alert('فشل في حفظ الوصفة');
      }
    } catch (err) {
      console.error('Error saving recipe:', err);
      alert('فشل في حفظ الوصفة');
    }
  };

  const getDifficultyLabel = (difficulty) => {
    const labels = { easy: 'سهل', medium: 'متوسط', hard: 'صعب' };
    return labels[difficulty] || difficulty;
  };

  const getDifficultyColor = (difficulty) => {
    const colors = {
      easy: 'text-green-500 bg-green-50 dark:bg-green-900/20',
      medium: 'text-orange-500 bg-orange-50 dark:bg-orange-900/20',
      hard: 'text-red-500 bg-red-50 dark:bg-red-900/20'
    };
    return colors[difficulty] || 'text-slate-500 bg-slate-50';
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] pb-28">
      {/* Header */}
      <header
        className="bg-gradient-to-b from-[#429EBD] to-[#2D8BA6] px-6 pb-16 rounded-b-[3.5rem] relative z-0 shadow-2xl shadow-[#429EBD]/20"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 2.5rem)' }}
      >
        <div className="relative flex justify-center items-center mb-6 min-h-[56px]">
          <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center absolute left-0 shadow-lg border border-white/30">
            <img src="logo_name.png" alt="Logo" className="h-10 w-auto object-contain" style={{ filter: 'brightness(0) invert(1)' }} />
          </div>
          <div className="text-center">
            <h1 className="text-4xl font-white tracking-tight leading-tight mb-1 ">
              <svg className="w-8 h-8 inline-block mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              الوصفات
            </h1>
            <p className="text-white/70 text-xl font-bold">اطبخ من منتجات ثلاجتك</p>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="px-5 -mt-8 relative z-10">
        <div className="bg-white rounded-2xl p-1.5 shadow-xl shadow-slate-200/50 flex gap-2 mb-4 border border-slate-100">
          <button
            onClick={() => setActiveTab('fridge')}
            className={`flex-1 py-3 rounded-xl font-white text-sm transition-all ${activeTab === 'fridge'
              ? 'bg-[#429EBD] font-white text-white shadow-lg shadow-[#429EBD]/20'
              : 'text-slate-400 active:scale-95'
              }`}
          >
            <svg className="w-4 h-4 inline-block mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            من ثلاجتي
          </button>
          <button
            onClick={() => setActiveTab('saved')}
            className={`flex-1 py-3 rounded-xl font-black text-sm transition-all ${activeTab === 'saved'
              ? 'bg-[#429EBD] text-white shadow-lg shadow-[#429EBD]/20'
              : 'text-slate-400 active:scale-95'
              }`}
          >
            <svg className="w-4 h-4 inline-block mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
            المحفوظة
          </button>
        </div>

        {/* Generate Buttons */}
        {activeTab === 'fridge' && !showCustomGen && (
          <div className="grid grid-cols-2 gap-3 mb-4">
            <button
              onClick={handleGenerateNew}
              disabled={generating}
              className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-4 shadow-lg flex flex-col items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="white">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
              <span className="text-xs text-center !text-white">توليد تلقائي</span>
            </button>
            <button
              onClick={handleOpenCustomGen}
              disabled={generating}
              className="bg-white border-2 border-[#429EBD] rounded-2xl p-4 shadow-lg flex flex-col items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              <svg className="w-6 h-6 text-[#429EBD]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              <span className="font-black text-[#429EBD] text-xs text-center">اختيار منتجات</span>
            </button>
          </div>
        )}

        {/* Custom Generation View */}
        {showCustomGen && (
          <div className="bg-white rounded-2xl p-4 shadow-2xl border-2 border-[#429EBD] mb-4 animate-in slide-in-from-top-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-slate-800">اختر مكونات للوصفة:</h3>
              <button onClick={() => setShowCustomGen(false)} className="text-red-500 text-sm font-bold">إلغاء</button>
            </div>

            {loadingItems ? (
              <div className="text-center py-4 text-slate-400">جاري تحميل المنتجات...</div>
            ) : (
              <div className="max-h-40 overflow-y-auto mb-4 space-y-2 pr-1">
                {fridgeItems.map(item => (
                  <label key={item} className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 cursor-pointer active:bg-slate-100 transition-colors">
                    <input
                      type="checkbox"
                      checked={selectedIngredients.includes(item)}
                      onChange={() => handleToggleIngredient(item)}
                      className="w-4 h-4 rounded text-[#429EBD] focus:ring-[#429EBD]"
                    />
                    <span className="text-sm font-bold text-slate-700">{item}</span>
                  </label>
                ))}
                {fridgeItems.length === 0 && <p className="text-center text-sm text-slate-400">لا توجد منتجات في الثلاجة</p>}
              </div>
            )}

            <button
              onClick={handleGenerateCustom}
              disabled={selectedIngredients.length === 0}
              className="w-full bg-[#429EBD] text-white py-3 rounded-xl font-bold disabled:opacity-50 shadow-lg shadow-[#429EBD]/20"
            >
              توليد وصفات ({selectedIngredients.length})
            </button>
          </div>
        )}

        {generating && (
          <div className="bg-[#429EBD]/5 border border-[#429EBD]/10 rounded-xl p-4 mb-4 flex items-center justify-center gap-3">
            <div className="w-5 h-5 border-2 border-[#429EBD] border-t-transparent rounded-full animate-spin"></div>
            <span className="font-bold text-[#429EBD]">جاري إعداد وصفات شهية...</span>
          </div>
        )}

        {/* Message Banner */}
        {message && !generating && (
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 mb-4">
            <p className="text-blue-600 text-sm font-bold text-center">{message}</p>
          </div>
        )}
      </div>

      {/* Content */}
      <main className="px-5 pt-2">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-[#429EBD]/20 border-t-[#429EBD] rounded-full animate-spin mb-4"></div>
            <p className="text-slate-400 font-bold">جاري التحميل...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-red-500 font-bold mb-4">{error}</p>
            <button onClick={() => fetchRecipesContext(activeTab, true)} className="px-6 py-3 bg-[#429EBD] text-white font-bold rounded-xl">
              إعادة المحاولة
            </button>
          </div>
        ) : recipes.length === 0 ? (
          <div className="text-center py-16">
            <svg className="w-16 h-16 mx-auto mb-4 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <h2 className="text-xl font-black text-slate-700 dark:text-white mb-2">
              {activeTab === 'fridge' ? 'لا توجد وصفات' : 'لا توجد وصفات محفوظة'}
            </h2>
            <p className="text-slate-400 mb-6">
              {activeTab === 'fridge' ? 'أضف منتجات لثلاجتك لاقتراح وصفات' : 'احفظ وصفاتك المفضلة لتجدها هنا'}
            </p>
            {activeTab === 'fridge' && (
              <button
                onClick={() => navigate('/fridge')}
                className="px-8 py-4 bg-[#429EBD] font-black rounded-2xl shadow-lg"
                style={{ color: '#FFFFFF' }}
              >
                افتح ثلاجتي
              </button>
            )}
          </div>
        ) : selectedRecipe ? (
          // Recipe Detail View
          <div className="animate-in slide-in-from-right">
            <button
              onClick={() => setSelectedRecipe(null)}
              className="w-full bg-white text-slate-600 py-3 rounded-xl font-bold mb-6 flex items-center justify-center gap-2 active:scale-95 transition-transform border border-slate-100 shadow-sm"
              style={{ minHeight: '48px' }}
            >
              <span className="rtl:rotate-180 text-xl">➜</span>
              <span>رجوع للقائمة</span>
            </button>

            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
              <div className="bg-gradient-to-br from-[#429EBD] to-[#2D8BA6] p-6 text-center">
                <h2 className="text-2xl font-black text-white mb-2">{selectedRecipe.title}</h2>
                <p className="text-white/80 text-sm">{selectedRecipe.description}</p>
              </div>

              <div className="p-6 space-y-6">
                {/* Info Row */}
                <div className="flex justify-center gap-4 text-sm">
                  <div className="flex items-center gap-1 text-slate-500">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{(selectedRecipe.prep_time_minutes || 0) + (selectedRecipe.cook_time_minutes || 0)} دقيقة</span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-500">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <span>{selectedRecipe.servings} حصص</span>
                  </div>
                  <div className={`px-2 py-0.5 rounded-full text-xs font-bold ${getDifficultyColor(selectedRecipe.difficulty)}`}>
                    {getDifficultyLabel(selectedRecipe.difficulty)}
                  </div>
                </div>

                {/* Ingredients */}
                <div>
                  <h3 className="font-black text-slate-800 dark:text-white mb-3 flex items-center gap-2">
                    <svg className="w-5 h-5 text-[#429EBD]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    المكونات
                  </h3>
                  <ul className="space-y-2">
                    {selectedRecipe.ingredients?.map((ing, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-slate-600 font-bold">
                        <span className="w-2 h-2 bg-[#429EBD] rounded-full"></span>
                        <span>{ing.quantity} {ing.unit} {ing.name}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Instructions */}
                <div>
                  <h3 className="font-black text-slate-800 dark:text-white mb-3 flex items-center gap-2">
                    <svg className="w-5 h-5 text-[#429EBD]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                    طريقة التحضير
                  </h3>
                  <ol className="space-y-3">
                    {selectedRecipe.instructions?.map((step, idx) => (
                      <li key={idx} className="flex gap-3">
                        <span className="w-6 h-6 bg-[#429EBD] text-white rounded-full flex items-center justify-center text-sm font-black flex-shrink-0 shadow-lg shadow-[#429EBD]/20">
                          {idx + 1}
                        </span>
                        <span className="text-slate-600 font-bold">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Save Button */}
                {activeTab === 'fridge' && (
                  <button
                    onClick={() => handleSaveRecipe(selectedRecipe)}
                    className="w-full bg-[#429EBD] py-4 rounded-2xl font-black flex items-center justify-center gap-2 shadow-lg shadow-[#429EBD]/20"
                    style={{ color: '#FFFFFF' }}
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                    حفظ الوصفة
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          // Recipe Grid
          <div className="grid grid-cols-1 gap-4">
            {recipes.map((recipe, idx) => (
              <button
                key={recipe.id || idx}
                onClick={() => setSelectedRecipe(recipe)}
                className="bg-white rounded-2xl overflow-hidden shadow-xl shadow-slate-200/50 border border-slate-100 active:scale-[0.98] transition-all text-right"
              >
                <div className="h-32 bg-gradient-to-br from-[#429EBD] to-[#2D8BA6] flex items-center justify-center">
                  <svg className="w-16 h-16 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <div className="p-4">
                  <h3 className="font-black text-slate-800 text-base mb-2">{recipe.title}</h3>
                  <p className="text-slate-400 text-xs mb-3 line-clamp-2">{recipe.description}</p>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="text-slate-400 flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {(recipe.prep_time_minutes || 0) + (recipe.cook_time_minutes || 0)} دقيقة
                    </span>
                    <span className={`px-2 py-0.5 rounded-full font-bold ${getDifficultyColor(recipe.difficulty)}`}>
                      {getDifficultyLabel(recipe.difficulty)}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
