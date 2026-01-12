/**
 * Storage Utility for Consumer App
 */

export class ConsumerStorage {
  /**
   * حفظ بيانات المستهلك
   */
  static saveProfile(profile) {
    try {
      localStorage.setItem('consumer_profile', JSON.stringify(profile));
      return true;
    } catch (error) {
      console.error('Error saving profile:', error);
      return false;
    }
  }

  /**
   * جلب بيانات المستهلك
   */
  static getProfile() {
    try {
      const profile = localStorage.getItem('consumer_profile');
      return profile ? JSON.parse(profile) : null;
    } catch (error) {
      console.error('Error getting profile:', error);
      return null;
    }
  }

  /**
   * حفظ التفضيلات
   */
  static savePreferences(preferences) {
    try {
      localStorage.setItem('consumer_preferences', JSON.stringify(preferences));
      return true;
    } catch (error) {
      console.error('Error saving preferences:', error);
      return false;
    }
  }

  /**
   * جلب التفضيلات
   */
  static getPreferences() {
    try {
      const prefs = localStorage.getItem('consumer_preferences');
      return prefs ? JSON.parse(prefs) : {};
    } catch (error) {
      console.error('Error getting preferences:', error);
      return {};
    }
  }

  /**
   * حفظ المفضلة
   */
  static saveFavorites(favorites) {
    try {
      localStorage.setItem('consumer_favorites', JSON.stringify(favorites));
      return true;
    } catch (error) {
      console.error('Error saving favorites:', error);
      return false;
    }
  }

  /**
   * جلب المفضلة
   */
  static getFavorites() {
    try {
      const favorites = localStorage.getItem('consumer_favorites');
      return favorites ? JSON.parse(favorites) : [];
    } catch (error) {
      console.error('Error getting favorites:', error);
      return [];
    }
  }
}






