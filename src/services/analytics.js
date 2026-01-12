/**
 * Analytics Service - Event Tracking
 * خدمة التحليلات وتتبع الأحداث
 */

const API_URL = import.meta.env.VITE_API_URL || 'https://srv1265534.hstgr.cloud';

class AnalyticsService {
    constructor() {
        this.sessionId = this.getOrCreateSessionId();
        this.userId = null;
        this.userType = null;
        this.queue = [];
        this.isProcessing = false;
    }

    getOrCreateSessionId() {
        let sessionId = sessionStorage.getItem('analytics_session_id');
        if (!sessionId) {
            sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            sessionStorage.setItem('analytics_session_id', sessionId);
        }
        return sessionId;
    }

    setUser(userId, userType) {
        this.userId = userId;
        this.userType = userType;
    }

    /**
     * Track an event
     */
    track(eventName, properties = {}) {
        const event = {
            event_name: eventName,
            session_id: this.sessionId,
            user_id: this.userId,
            user_type: this.userType,
            timestamp: new Date().toISOString(),
            properties: {
                ...properties,
                url: window.location.pathname,
                referrer: document.referrer,
            }
        };

        this.queue.push(event);
        this.processQueue();
    }

    /**
     * Track page view
     */
    pageView(pageName, properties = {}) {
        this.track('page_view', {
            page_name: pageName,
            ...properties
        });
    }

    /**
     * Track registration flow
     */
    registrationStep(step, success = true, properties = {}) {
        this.track('registration_step', {
            step: step,
            success: success,
            ...properties
        });
    }

    /**
     * Track registration completion
     */
    registrationComplete(accountType) {
        this.track('registration_complete', {
            account_type: accountType
        });
    }

    /**
     * Track drop-off point
     */
    dropOff(location, reason = null) {
        this.track('drop_off', {
            location: location,
            reason: reason
        });
    }

    /**
     * Track button click
     */
    buttonClick(buttonName, location) {
        this.track('button_click', {
            button_name: buttonName,
            location: location
        });
    }

    /**
     * Track product action (for owners)
     */
    productAction(action, productId, properties = {}) {
        this.track('product_action', {
            action: action,
            product_id: productId,
            ...properties
        });
    }

    /**
     * Track offer action (for owners)
     */
    offerAction(action, offerId, properties = {}) {
        this.track('offer_action', {
            action: action,
            offer_id: offerId,
            ...properties
        });
    }

    /**
     * Track AI interaction
     */
    aiInteraction(type, query, responseTime) {
        this.track('ai_interaction', {
            type: type,
            query: query,
            response_time_ms: responseTime
        });
    }

    /**
     * Process queue and send events
     */
    async processQueue() {
        if (this.isProcessing || this.queue.length === 0) return;

        this.isProcessing = true;

        try {
            const events = [...this.queue];
            this.queue = [];

            // Send events to backend (optional)
            // In development, just log them
            if (import.meta.env.DEV) {
                console.log('📊 Analytics Events:', events);
            }

            // Optionally send to backend
            // await fetch(`${API_URL}/api/v1/analytics/events`, {
            //   method: 'POST',
            //   headers: { 'Content-Type': 'application/json' },
            //   body: JSON.stringify({ events })
            // });

        } catch (error) {
            console.error('Analytics error:', error);
        } finally {
            this.isProcessing = false;
        }
    }
}

export const analytics = new AnalyticsService();
export default analytics;
