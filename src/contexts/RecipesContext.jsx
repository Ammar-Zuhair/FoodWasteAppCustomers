import { createContext, useContext, useState, useCallback } from 'react';
import { getRecipes, getRecipesFromFridge, generateRecipes, saveRecipe } from '../utils/api/consumer';

const RecipesContext = createContext();

export const useRecipes = () => {
    const context = useContext(RecipesContext);
    if (!context) {
        throw new Error('useRecipes must be used within a RecipesProvider');
    }
    return context;
};

export function RecipesProvider({ children }) {
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [error, setError] = useState(null);
    const [message, setMessage] = useState(null);
    const [lastTab, setLastTab] = useState('fridge'); // Remember last active tab

    const fetchRecipesContext = useCallback(async (activeTab, force = false) => {
        // If not forced and we already have recipes for this tab, don't refetch
        // This assumes recipes state is consistent with the tab. 
        // Ideally we might want separate state for saved vs fridge recipes, 
        // but for now we'll just persist whatever was last loaded/generated.
        if (!force && recipes.length > 0 && activeTab === lastTab) return;

        setLoading(true);
        setError(null);
        setLastTab(activeTab);

        try {
            if (activeTab === 'fridge') {
                // Cached read for initial load
                const data = await getRecipesFromFridge(3, 'chatgpt', true);
                setRecipes(data?.recipes || []);
                setMessage(data?.message || null);
            } else {
                const data = await getRecipes(null, false);
                setRecipes(data?.recipes || []);
                setMessage(null);
            }
        } catch (err) {
            console.error('Error fetching recipes:', err);
            setError('فشل في تحميل الوصفات');
        } finally {
            setLoading(false);
        }
    }, [recipes.length, lastTab]);

    const generateRecipesContext = async (params) => {
        setGenerating(true);
        setError(null);
        setRecipes([]); // Clear previous while generating? Or keep? Let's clear to show fresh state or keep old?
        // User expects to see "Generating" state.

        try {
            // This promise continues even if component unmounts because state is here in Context
            const data = await generateRecipes(params);
            setRecipes(data?.recipes || []);
            setMessage(data?.message || '✨ تم توليد وصفات جديدة!');
        } catch (err) {
            console.error('Error generating recipes:', err);
            setError('فشل في توليد الوصفات. حاول مرة أخرى.');
        } finally {
            setGenerating(false);
        }
    };

    const saveRecipeContext = async (recipe) => {
        try {
            await saveRecipe({
                ...recipe,
                is_ai_generated: true
            });
            return true;
        } catch (err) {
            console.error('Error saving recipe:', err);
            return false;
        }
    };

    const clearRecipes = () => {
        setRecipes([]);
        setMessage(null);
        setError(null);
    };

    const value = {
        recipes,
        loading,
        generating,
        error,
        message,
        fetchRecipesContext,
        generateRecipesContext,
        saveRecipeContext,
        clearRecipes,
        setRecipes // Allow manual override if needed
    };

    return (
        <RecipesContext.Provider value={value}>
            {children}
        </RecipesContext.Provider>
    );
}
