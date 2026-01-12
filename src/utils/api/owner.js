/**
 * Owner API Service - خدمات API لصاحب السوبر ماركت
 */
import { getToken } from './auth';
import { API_CONFIG } from '../../config/api.config';

const BASE_URL = `${API_CONFIG.baseURL}/api/v1/owner`;

// Helper function for API calls
async function ownerFetch(endpoint, options = {}) {
    const token = getToken();
    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : '',
            ...options.headers,
        },
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'حدث خطأ في الاتصال' }));
        throw new Error(error.detail || 'حدث خطأ');
    }

    return response.json();
}

// Dashboard Stats
export async function getDashboardStats() {
    return ownerFetch('/dashboard/stats');
}

// Products
export async function getOwnerProducts(params = {}) {
    const query = new URLSearchParams(params).toString();
    return ownerFetch(`/products?${query}`);
}

export async function addOwnerProduct(data) {
    return ownerFetch('/products', {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

export async function updateOwnerProduct(productId, data) {
    return ownerFetch(`/products/${productId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
}

export async function deleteOwnerProduct(productId) {
    return ownerFetch(`/products/${productId}`, {
        method: 'DELETE',
    });
}

// Central Products Search
export async function searchCentralProducts(query) {
    return ownerFetch(`/products/search?q=${encodeURIComponent(query)}`);
}

// Inventory
export async function getOwnerInventory(filterBy = 'all') {
    return ownerFetch(`/inventory?filter_by=${filterBy}`);
}

// Offers
export async function getOwnerOffers(status = 'all') {
    return ownerFetch(`/offers?status=${status}`);
}

export async function createOwnerOffer(data) {
    return ownerFetch('/offers', {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

export async function updateOwnerOffer(offerId, data) {
    return ownerFetch(`/offers/${offerId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
}

export async function deleteOwnerOffer(offerId) {
    return ownerFetch(`/offers/${offerId}`, {
        method: 'DELETE',
    });
}

// AI Chat for Owner
export async function sendOwnerChatMessage(message) {
    return ownerFetch('/chat', {
        method: 'POST',
        body: JSON.stringify({ message }),
    });
}

// Predictions
export async function getOwnerPredictions() {
    return ownerFetch('/predictions');
}

export async function generateOwnerPredictions() {
    return ownerFetch('/predictions/generate', {
        method: 'POST',
    });
}
