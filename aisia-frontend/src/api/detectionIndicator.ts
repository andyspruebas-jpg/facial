const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || "http://47.89.254.85:9344";

import { getAuthToken } from "../utils/auth";


function authHeaders(): Record<string, string> {
    return {
        Accept: "application/json, text/plain, */*",
        Authorization: `Bearer ${getAuthToken()}`,
    };
}

/**
 * Get the list of detection indicators (switches).
 * GET /api/Mojing/GetCfzbJcxskZ
 */
export async function getDetectionIndicators(jgbm: string) {
    const url = new URL(`${API_BASE}/api/Mojing/GetCfzbJcxskZ`);
    url.searchParams.append("jgbm", jgbm);
    url.searchParams.append("xtyy", "Spanish");

    const response = await fetch(url.toString(), {
        method: "GET",
        headers: authHeaders(),
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`);
    }

    return response.json();
}

/**
 * Save the entire list of detection indicators.
 * POST /api/Mojing/SaveJcxskzCfzb
 */
export async function saveDetectionIndicators(indicators: any[]) {
    const url = `${API_BASE}/api/Mojing/SaveJcxskzCfzb`;

    const response = await fetch(url, {
        method: "POST",
        headers: {
            ...authHeaders(),
            "Content-Type": "application/json;charset=utf-8",
        },
        body: JSON.stringify(indicators),
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`);
    }

    const data = await response.json();
    if (data.api_code !== "1" && !data.success) {
        throw new Error(data.api_message || "Error al guardar");
    }

    return data;
}
