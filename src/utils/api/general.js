/**
 * General API Service - خدمات عامة
 */
import { API_CONFIG } from '../../config/api.config.js';

const BASE_URL = `${API_CONFIG.baseURL}/api/v1/consumer`;

/**
 * جلب قائمة المحافظات
 */
export async function getGovernorates() {
    try {
        const response = await fetch(`${BASE_URL}/governorates`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || 'فشل جلب قائمة المحافظات');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Governorates fetch error:', error);
        throw error;
    }
}
