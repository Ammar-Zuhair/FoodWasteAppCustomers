/**
 * Consumer API Service - خدمات API للمستهلك
 * جميع الوظائف مرتبطة بالـ Backend الحقيقي
 */
import { API_CONFIG } from '../../config/api.config.js';
import { getAuthHeaders, getToken } from './auth.js';

const BASE_URL = `${API_CONFIG.baseURL}/api/v1/consumer`;
const CHATBOT_URL = `${API_CONFIG.baseURL}/api/v1/chatbot`;

// =====================================================
// Consumer Profile
// =====================================================

/**
 * Get consumer profile with stats
 */
// Get single offer details
export async function getOfferDetails(offerId) {
  try {
    const lat = localStorage.getItem('user_lat');
    const lon = localStorage.getItem('user_lon');

    let url = `${BASE_URL}/offers/${offerId}`;
    if (lat && lon) {
      url += `?latitude=${lat}&longitude=${lon}`;
    }

    const response = await fetch(url, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      throw new Error(`Error fetching offer details: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error('getOfferDetails error:', error);
    throw error;
  }
}

export async function getConsumerProfile() {
  try {
    const response = await fetch(`${BASE_URL}/profile`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching consumer profile:', error);
    throw error;
  }
}

// =====================================================
// Supermarkets (المتاجر)
// =====================================================

/**
 * Get nearby supermarkets
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @param {number} radius - Search radius in km (default 10)
 * @param {number} limit - Max results (default 50)
 * @param {number} governorateId - Optional filter by governorate ID
 */
export async function getNearbySupermarkets(lat, lng, radius = 50, limit = 50, governorateId = null) {
  try {
    const params = new URLSearchParams({
      latitude: lat,
      longitude: lng,
      radius: radius,
      limit: limit,
    });

    if (governorateId) {
      params.append('governorate_id', governorateId);
    }

    const response = await fetch(`${BASE_URL}/supermarkets?${params}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching nearby supermarkets:', error);
    throw error;
  }
}


/**
 * Get details of a specific supermarket
 * @param {string} supermarketId 
 * @param {number} lat - Optional latitude for distance
 * @param {number} lng - Optional longitude for distance
 */
// --- Location APIs ---

export async function getGovernorates() {
  try {
    const response = await fetch(`${BASE_URL}/governorates`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch governorates');
    return await response.json();
  } catch (error) {
    console.error('Error fetching governorates:', error);
    throw error;
  }
}

export async function getConsumerLocations() {
  try {
    const response = await fetch(`${BASE_URL}/locations`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch locations');
    return await response.json();
  } catch (error) {
    console.error('Error fetching locations:', error);
    throw error;
  }
}

export async function addConsumerLocation(locationData) {
  try {
    const response = await fetch(`${BASE_URL}/locations`, {
      method: 'POST',
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(locationData),
    });
    if (!response.ok) throw new Error('Failed to add location');
    return await response.json();
  } catch (error) {
    console.error('Error adding location:', error);
    throw error;
  }
}

export async function setDefaultLocation(locationId) {
  try {
    const response = await fetch(`${BASE_URL}/locations/${locationId}/set-default`, {
      method: 'PUT',
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to set default location');
    return await response.json();
  } catch (error) {
    console.error('Error setting default location:', error);
    throw error;
  }
}

export async function getSupermarket(supermarketId, lat = null, lng = null) {
  try {
    let url = `${BASE_URL}/supermarkets/${supermarketId}`;

    if (lat && lng) {
      const params = new URLSearchParams({
        latitude: lat,
        longitude: lng,
      });
      url += `?${params}`;
    }

    const response = await fetch(url, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching supermarket details:', error);
    throw error;
  }
}

/**
 * Get offers for a specific supermarket
 * @param {string} supermarketId 
 * @param {number} lat - Optional latitude for distance
 * @param {number} lng - Optional longitude for distance
 */
export async function getSupermarketOffers(supermarketId, lat = null, lng = null) {
  try {
    let url = `${BASE_URL}/supermarkets/${supermarketId}/offers`;

    if (lat && lng) {
      const params = new URLSearchParams({
        latitude: lat,
        longitude: lng,
      });
      url += `?${params}`;
    }

    const response = await fetch(url, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching supermarket offers:', error);
    throw error;
  }
}

/**
 * Get merchant offers from new MerchantOffer table
 * @param {string} merchantId 
 */
export async function getMerchantOffers(merchantId) {
  try {
    const response = await fetch(`${BASE_URL}/merchants/${merchantId}/merchant-offers`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching merchant offers:', error);
    throw error;
  }
}

/**
 * Get merchant products from new MerchantInventory table
 * @param {string} merchantId 
 */
export async function getMerchantProducts(merchantId) {
  try {
    const response = await fetch(`${BASE_URL}/merchants/${merchantId}/products`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching merchant products:', error);
    throw error;
  }
}

// =====================================================
// Offers (العروض)
// =====================================================

/**
 * Get nearby offers from all supermarkets
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @param {number} radius - Search radius in km (default 10)
 * @param {number} limit - Max results (default 50)
 */
export async function getNearbyOffers(lat, lng, radius = 10, limit = 50) {
  try {
    const params = new URLSearchParams({
      latitude: lat,
      longitude: lng,
      radius: radius,
      limit: limit,
    });

    const response = await fetch(`${BASE_URL}/offers?${params}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching nearby offers:', error);
    throw error;
  }
}

// =====================================================
// Barcode Scanner (الماسح الضوئي)
// =====================================================

/**
 * Scan product barcode and get expiry info
 * @param {string} barcode - Barcode or QR code string
 */
export async function scanProduct(barcode) {
  try {
    const response = await fetch(`${BASE_URL}/scan`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ barcode }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error scanning product:', error);
    throw error;
  }
}


// =====================================================
// Chatbot (المساعد الذكي)
// =====================================================

/**
 * Send a message to the consumer smart assistant
 * @param {string} message - User message
 * @param {string|null} sessionId - Optional session ID (not used in new endpoint)
 * @param {string} provider - AI provider (not used in new endpoint)
 * @param {Array} conversationHistory - Last 5 messages for context
 */
export async function sendChatMessage(message, sessionId = null, provider = 'chatgpt', conversationHistory = []) {
  try {
    // Get user location if available
    const lat = parseFloat(localStorage.getItem('user_lat')) || null;
    const lon = parseFloat(localStorage.getItem('user_lon')) || null;

    const body = {
      message: message,
      conversation_history: conversationHistory.slice(-5), // آخر 5 رسائل
      latitude: lat,
      longitude: lon,
    };

    const response = await fetch(`${BASE_URL}/assistant/chat`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error sending chat message:', error);
    throw error;
  }
}

/**
 * Get list of chat sessions (history)
 * @param {number} limit - Max results
 */
export async function getChatSessions(limit = 20) {
  try {
    const params = new URLSearchParams({ limit: limit });

    const response = await fetch(`${CHATBOT_URL}/sessions?${params}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching chat sessions:', error);
    throw error;
  }
}

/**
 * Get a specific chat session with its messages
 * @param {string} sessionId 
 */
export async function getChatSession(sessionId) {
  try {
    const response = await fetch(`${CHATBOT_URL}/sessions/${sessionId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching chat session:', error);
    throw error;
  }
}

/**
 * Create a new chat session
 * @param {string} title - Optional session title
 */
export async function createChatSession(title = null) {
  try {
    const response = await fetch(`${CHATBOT_URL}/sessions`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ title: title || 'محادثة جديدة' }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error creating chat session:', error);
    throw error;
  }
}

/**
 * Delete a chat session
 * @param {string} sessionId 
 */
export async function deleteChatSession(sessionId) {
  try {
    const response = await fetch(`${CHATBOT_URL}/sessions/${sessionId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error deleting chat session:', error);
    throw error;
  }
}


// =====================================================
// Recipe Suggestions (اقتراحات الوصفات) - مؤقتاً Mock
// =====================================================

/**
 * Get recipe suggestions based on products
 * NOTE: This is currently using mock data as the backend endpoint doesn't exist yet
 * @param {Array} productIds - List of product IDs
 */
export async function getRecipeSuggestions(productIds = []) {
  // Mock data - Backend endpoint not yet available
  console.warn('getRecipeSuggestions: Using mock data (backend endpoint not available)');

  return [
    {
      id: 1,
      title: 'سلطة الخضار الطازجة',
      description: 'سلطة صحية ومنعشة',
      image: null,
      ingredients: ['خيار', 'طماطم', 'بصل'],
      time: '15 دقيقة',
      difficulty: 'سهل',
    },
    {
      id: 2,
      title: 'شوربة العدس',
      description: 'شوربة دافئة ومغذية',
      image: null,
      ingredients: ['عدس', 'بصل', 'طماطم', 'كمون'],
      time: '45 دقيقة',
      difficulty: 'متوسط',
    },
  ];
}


// =====================================================
// Preferences (التفضيلات)
// =====================================================

/**
 * Update consumer preferences
 * @param {object} preferences
 */
export async function updatePreferences(preferences) {
  try {
    const response = await fetch(`${BASE_URL}/preferences`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(preferences),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error updating preferences:', error);
    throw error;
  }
}


// =====================================================
// Fridge APIs (ثلاجتي)
// =====================================================

/**
 * Get fridge items
 * @param {boolean} includeConsumed - Include consumed items
 * @param {string} sortBy - Sort by: expiry, added, name
 */
export async function getFridgeItems(includeConsumed = false, sortBy = 'expiry') {
  try {
    const params = new URLSearchParams({
      include_consumed: includeConsumed,
      sort_by: sortBy,
    });

    const response = await fetch(`${BASE_URL}/fridge?${params}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching fridge items:', error);
    throw error;
  }
}

/**
 * Add product to fridge
 * @param {object} data - Product data
 */
export async function addToFridge(data) {
  try {
    const response = await fetch(`${BASE_URL}/fridge`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error adding to fridge:', error);
    throw error;
  }
}

/**
 * Delete fridge item
 * @param {number} itemId
 */
export async function deleteFridgeItem(itemId) {
  try {
    const response = await fetch(`${BASE_URL}/fridge/${itemId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error deleting fridge item:', error);
    throw error;
  }
}

/**
 * Mark fridge item as consumed
 * @param {number} itemId
 */
export async function markAsConsumed(itemId) {
  try {
    const response = await fetch(`${BASE_URL}/fridge/${itemId}/consume`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error marking as consumed:', error);
    throw error;
  }
}

/**
 * Get expiring fridge items
 * @param {number} daysAhead
 */
export async function getExpiringItems(daysAhead = 3) {
  try {
    const params = new URLSearchParams({ days_ahead: daysAhead });

    const response = await fetch(`${BASE_URL}/fridge/expiring?${params}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching expiring items:', error);
    throw error;
  }
}

/**
 * Get fridge stats
 */
export async function getFridgeStats() {
  try {
    const response = await fetch(`${BASE_URL}/fridge/stats`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching fridge stats:', error);
    throw error;
  }
}


// =====================================================
// Recipes APIs (الوصفات)
// =====================================================

/**
 * Get saved recipes
 * @param {string} category
 * @param {boolean} favoritesOnly
 */
export async function getRecipes(category = null, favoritesOnly = false) {
  try {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (favoritesOnly) params.append('favorites_only', 'true');

    const response = await fetch(`${BASE_URL}/recipes?${params}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching recipes:', error);
    throw error;
  }
}

/**
 * Get recipes from fridge items
 * @param {number} maxRecipes
 * @param {string} provider - AI provider: chatgpt, claude
 * @param {boolean} skipGeneration - If true, only return cached recipes, don't generate new ones
 */
export async function getRecipesFromFridge(maxRecipes = 3, provider = 'chatgpt', skipGeneration = false) {
  try {
    const params = new URLSearchParams({
      max_recipes: maxRecipes,
      provider: provider,
      skip_generation: skipGeneration,
    });

    const response = await fetch(`${BASE_URL}/recipes/from-fridge?${params}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching recipes from fridge:', error);
    throw error;
  }
}

/**
 * Generate new recipes with AI
 * @param {object} options
 */
export async function generateRecipes(options = {}) {
  try {
    const response = await fetch(`${BASE_URL}/recipes/generate`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        use_fridge_items: options.useFridgeItems ?? true,
        custom_ingredients: options.customIngredients || [],
        category: options.category || null,
        max_recipes: options.maxRecipes || 3,
        provider: options.provider || 'chatgpt',
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error generating recipes:', error);
    throw error;
  }
}

/**
 * Save a recipe
 * @param {object} recipe
 */
export async function saveRecipe(recipe) {
  try {
    const response = await fetch(`${BASE_URL}/recipes/save`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(recipe),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error saving recipe:', error);
    throw error;
  }
}

/**
 * Toggle recipe favorite
 * @param {number} recipeId
 */
export async function toggleRecipeFavorite(recipeId) {
  try {
    const response = await fetch(`${BASE_URL}/recipes/${recipeId}/favorite`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error toggling favorite:', error);
    throw error;
  }
}

// =====================================================
// Manual Fridge Add
// =====================================================

export async function searchProducts(query) {
  try {
    const response = await fetch(`${BASE_URL}/products/search?query=${encodeURIComponent(query)}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to search products');
    return await response.json();
  } catch (error) {
    console.error('Error searching products:', error);
    throw error;
  }
}

export async function addFridgeItemManual(product_id, product_name, expiry_date, quantity = 1) {
  return addToFridge({
    product_id,
    product_name,
    expiry_date,
    quantity
  });
}


// =====================================================
// Points & Rewards APIs (النقاط والمكافآت)
// =====================================================

/**
 * Get points history
 * @param {number} limit
 */
export async function getPointsHistory(limit = 20) {
  try {
    const params = new URLSearchParams({ limit });
    const response = await fetch(`${BASE_URL}/points/history?${params}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch points history');
    return await response.json();
  } catch (error) {
    console.error('Error fetching points history:', error);
    throw error;
  }
}

/**
 * Redeem points for discount
 * @param {number} pointsToRedeem
 */
export async function redeemPoints(pointsToRedeem) {
  try {
    const response = await fetch(`${BASE_URL}/points/redeem`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ points_to_redeem: pointsToRedeem }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to redeem points');
    }
    return await response.json();
  } catch (error) {
    console.error('Error redeeming points:', error);
    throw error;
  }
}


// =====================================================
// Badges APIs (الشارات)
// =====================================================

/**
 * Get consumer badges with progress
 */
export async function getBadges() {
  try {
    const response = await fetch(`${BASE_URL}/badges`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch badges');
    return await response.json();
  } catch (error) {
    console.error('Error fetching badges:', error);
    throw error;
  }
}


// =====================================================
// Orders & Cart APIs (الطلبات والسلة)
// =====================================================

/**
 * Calculate delivery fee
 * @param {number} merchantId
 * @param {number} deliveryLatitude
 * @param {number} deliveryLongitude
 */
export async function calculateDeliveryFee(merchantId, deliveryLatitude, deliveryLongitude) {
  try {
    const response = await fetch(`${BASE_URL}/delivery-fee`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        merchant_id: merchantId,
        delivery_latitude: deliveryLatitude,
        delivery_longitude: deliveryLongitude,
      }),
    });
    if (!response.ok) throw new Error('Failed to calculate delivery fee');
    return await response.json();
  } catch (error) {
    console.error('Error calculating delivery fee:', error);
    throw error;
  }
}

/**
 * Checkout cart
 * @param {object} checkoutData
 */
export async function checkoutCart(checkoutData) {
  try {
    const response = await fetch(`${BASE_URL}/cart/checkout`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        merchant_id: checkoutData.merchantId,
        delivery_latitude: checkoutData.deliveryLatitude,
        delivery_longitude: checkoutData.deliveryLongitude,
        delivery_address: checkoutData.deliveryAddress,
        notes: checkoutData.notes || null,
        use_points: checkoutData.usePoints || 0,
      }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to checkout');
    }
    return await response.json();
  } catch (error) {
    console.error('Error during checkout:', error);
    throw error;
  }
}

/**
 * Get consumer orders
 * @param {number} limit
 */
export async function getOrders(limit = 10) {
  try {
    const params = new URLSearchParams({ limit });
    const response = await fetch(`${BASE_URL}/orders?${params}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch orders');
    return await response.json();
  } catch (error) {
    console.error('Error fetching orders:', error);
    throw error;
  }
}

/**
 * Get order details
 * @param {string} orderId
 */
export async function getOrderDetails(orderId) {
  try {
    const response = await fetch(`${BASE_URL}/orders/${orderId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch order details');
    return await response.json();
  } catch (error) {
    console.error('Error fetching order details:', error);
    throw error;
  }
}


// =====================================================
// Shopping Cart APIs (سلة التسوق)
// =====================================================

/**
 * Get shopping cart
 * @param {number|null} merchantId - Optional merchant ID to filter cart by store
 */
export async function getCart(merchantId = null) {
  try {
    let url = `${BASE_URL}/cart`;
    if (merchantId) {
      url += `?merchant_id=${merchantId}`;
    }
    const response = await fetch(url, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch cart');
    return await response.json();
  } catch (error) {
    console.error('Error fetching cart:', error);
    throw error;
  }
}

/**
 * Add item to cart
 * @param {object} item - Cart item details
 */
export async function addToCart(item) {
  try {
    const response = await fetch(`${BASE_URL}/cart/add`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        product_id: item.productId || null,
        offer_id: item.offerId || null,
        listing_id: item.listingId || null,
        merchant_id: item.merchantId,
        product_name: item.productName,
        quantity: item.quantity || 1,
        unit_price: item.unitPrice,
        product_image_url: item.productImageUrl || null,
      }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to add to cart');
    }
    return await response.json();
  } catch (error) {
    console.error('Error adding to cart:', error);
    throw error;
  }
}

/**
 * Remove item from cart
 * @param {number} itemId
 */
export async function removeFromCart(itemId) {
  try {
    const response = await fetch(`${BASE_URL}/cart/remove/${itemId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to remove from cart');
    return await response.json();
  } catch (error) {
    console.error('Error removing from cart:', error);
    throw error;
  }
}

/**
 * Update cart item quantity
 * @param {number} productId
 * @param {number} quantity - new quantity (0 = remove)
 */
export async function updateCartItem(id, quantity, isOffer = false) {
  try {
    const payload = {
      quantity: quantity,
      [isOffer ? 'offer_id' : 'product_id']: id
    };

    const response = await fetch(`${BASE_URL}/cart/update`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error('Failed to update cart');
    return await response.json();
  } catch (error) {
    console.error('Error updating cart:', error);
    throw error;
  }
}

// =====================================================
// شكاوى العملاء
// =====================================================

/**
 * Submit a customer complaint
 * @param {Object} complaint - { subject, message }
 */
export async function submitComplaint(complaint) {
  try {
    const response = await fetch(`${BASE_URL}/complaints`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(complaint),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'فشل في إرسال الشكوى');
    }
    return await response.json();
  } catch (error) {
    console.error('Error submitting complaint:', error);
    throw error;
  }
}
