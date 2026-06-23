const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || "http://47.89.254.85:9344";

/**
 * Interface for the API query parameters object (json field)
 */
export interface ProductTextParams {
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
 * Fetch the detection knowledge list (Product Text Configuration).
 */
export async function getDetectionKnowledgeListEx(params: ProductTextParams) {
    const url = new URL(`${API_BASE}/api/Mojing/GetDetectionKnowledgeListEx`);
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
 * Save/update a row's product text (knowledge).
 * POST /api/Mojing/SaveJczsk
 */
export async function saveJczsk(payload: any): Promise<any> {
    const url = `${API_BASE}/api/Mojing/SaveJczsk`;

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
