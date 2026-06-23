const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || "http://47.89.254.85:9344";

/**
 * Interface for the API query parameters object (json field)
 */
export interface RecommendedEfficacyParams {
    jgbm: string;
    SearchInfoPfjc: string;
    SearchInfoJffx: string;
    PageSize: number;
    CurrentPage: number;
}

import { getAuthToken } from "../utils/auth";


function authHeaders(): Record<string, string> {
    return {
        Accept: "application/json, text/plain, */*",
        Authorization: `Bearer ${getAuthToken()}`,
    };
}

/**
 * Fetch the recommended efficacy product list from the API.
 */
export async function getCorrespondingProductsListEx(params: RecommendedEfficacyParams) {
    const url = new URL(`${API_BASE}/api/Mojing/GetCorrespondingProductsListEx`);
    url.searchParams.append("json", JSON.stringify(params));
    url.searchParams.append("Language", "Spanish");
    url.searchParams.append("xtlb", "魔镜");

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
 * Fetch the catalog of efficacy options (chips).
 * GET /api/Mojing/GetCpgxlxItems?xtyy=Spanish
 * Response: { api_data: Array<{ gxbm, gxmc, ... }> }
 */
export async function getCpgxlxItems(): Promise<any[]> {
    const url = new URL(`${API_BASE}/api/Mojing/GetCpgxlxItems`);
    url.searchParams.append("xtyy", "Spanish");

    const response = await fetch(url.toString(), {
        method: "GET",
        headers: authHeaders(),
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`);
    }

    const data = await response.json();

    if (Array.isArray(data?.api_data)) return data.api_data;
    if (Array.isArray(data)) return data;
    return [];
}

/**
 * Save/update a row's efficacy configuration.
 * POST /api/Mojing/SaveJcdycpgx
 */
export async function saveJcdycpgx(payload: any): Promise<any> {
    const url = `${API_BASE}/api/Mojing/SaveJcdycpgx`;

    const response = await fetch(url, {
        method: "POST",
        headers: {
            ...authHeaders(),
            "Content-Type": "application/json;charset=UTF-8",
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`);
    }

    const data = await response.json();

    if (data.HasError || (data.api_code !== undefined && data.api_code !== "1")) {
        throw new Error(data.api_message || data.msg || "Error al guardar");
    }

    return data;
}
