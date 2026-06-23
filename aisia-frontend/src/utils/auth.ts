/**
 * Centralized Authentication & Storage Management
 * This ensures consistency across all modules and prevents multi-user session leaks.
 */

const KEYS = {
    TOKEN: 'aisia_token',
    JGBM: 'aisia_jgbm',
    RYBM: 'aisia_rybm',
    USER_INFO: 'aisia_user_info',
    LANGUAGE: 'aisia_language'
};

/**
 * Save all session data to localStorage
 */
export const saveSession = (data: {
    token: string;
    jgbm: string;
    rybm: string;
    userInfo?: any;
    language?: string;
}) => {
    localStorage.setItem(KEYS.TOKEN, data.token);
    localStorage.setItem(KEYS.JGBM, data.jgbm);
    localStorage.setItem(KEYS.RYBM, data.rybm);
    if (data.userInfo) {
        localStorage.setItem(KEYS.USER_INFO, JSON.stringify(data.userInfo));
    }
    if (data.language) {
        localStorage.setItem(KEYS.LANGUAGE, data.language);
    }
    window.dispatchEvent(new Event('aisia-session-change'));
};

/**
 * Clear all session data on logout
 */
export const clearSession = () => {
    Object.values(KEYS).forEach(key => localStorage.removeItem(key));
    // Also clear legacy keys just in case
    ['token', 'access_token', 'jgbm', 'JGBM', 'orgId', 'rybm', 'userId', 'ryid'].forEach(key => {
        localStorage.removeItem(key);
    });
    // Clear sessionStorage too (React Query, SWR, etc. may store data here)
    sessionStorage.clear();
    window.dispatchEvent(new Event('aisia-session-change'));
};

/**
 * Getters for session data
 */
export const getAuthToken = () => localStorage.getItem(KEYS.TOKEN) || "";
export const getStoredJgbm = () => localStorage.getItem(KEYS.JGBM) || "";
export const getStoredRybm = () => localStorage.getItem(KEYS.RYBM) || "";
export const getStoredLanguage = () => localStorage.getItem(KEYS.LANGUAGE) || "Spanish";

export const getStoredUserInfo = () => {
    const info = localStorage.getItem(KEYS.USER_INFO);
    try {
        return info ? JSON.parse(info) : null;
    } catch {
        return null;
    }
};

/**
 * Check if the user is authenticated
 */
export const isAuthenticated = () => !!getAuthToken();
