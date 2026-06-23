const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || "http://47.89.254.85:9344";

import { getAuthToken, getStoredJgbm } from "../utils/auth";

function authHeaders(): Record<string, string> {
    return {
        Accept: "application/json, text/plain, */*",
        Authorization: `Bearer ${getAuthToken()}`,
    };
}

/**
 * Fetch account list with search and pagination.
 * GET /api/Mojing/GetYg2jss?json=...
 */
export async function getAccounts(params: { Jgbm: string; Search?: string; PageSize: number; CurrentPage: number }) {
    const url = new URL(`${API_BASE}/api/Mojing/GetYg2jss`);
    url.searchParams.append("json", JSON.stringify(params));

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
 * Create a new account record.
 * POST /api/Mojing/CreateYgxxk
 */
export async function createAccount(payload: any) {
    const url = `${API_BASE}/api/Mojing/CreateYgxxk`;

    const response = await fetch(url, {
        method: "POST",
        headers: {
            ...authHeaders(),
            "Content-Type": "application/json;charset=utf-8",
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`);
    }

    const data = await response.json();
    if (data.HasError || (data.api_code !== undefined && data.api_code !== "1")) {
        throw new Error(data.api_message || data.msg || "Error al crear cuenta");
    }
    return data;
}

/**
 * Sync / Delete Products with one click.
 * POST /api/Mojing/SyncDeleteCpxxkList
 */
export async function syncDeleteProducts(params: { rybm: string; jgbm: string }) {
    const url = `${API_BASE}/api/Mojing/SyncDeleteCpxxkList`;

    const response = await fetch(url, {
        method: "POST",
        headers: {
            ...authHeaders(),
            "Content-Type": "application/json;charset=utf-8",
        },
        body: JSON.stringify(params),
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`);
    }

    return response.json();
}

/**
 * Sync / Import Products.
 * POST /api/Mojing/SyncImportCpxxkList
 */
export async function syncImportProducts(params: { rybm: string; jgbm: string }) {
    const url = `${API_BASE}/api/Mojing/SyncImportCpxxkList`;

    const response = await fetch(url, {
        method: "POST",
        headers: {
            ...authHeaders(),
            "Content-Type": "application/json;charset=utf-8",
        },
        body: JSON.stringify(params),
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`);
    }

    return response.json();
}

/**
 * Fetch customer info list for export.
 * GET /api/Mojing/GetHyxxkList?json=...
 */
export async function getCustomerInfoForExport(params: {
    CurrentPage: number;
    PageSize: number;
    Rybm: string;
    Jgbm: string;
    ksrq?: string;
    jsrq?: string;
    Search?: string;
}) {
    const url = new URL(`${API_BASE}/api/Mojing/GetHyxxkList`);
    const payload = { ...params };
    // Mapeo seguro para el backend de Mojing que a veces pide lrjgbm
    if (params.Jgbm) {
        (payload as any).lrjgbm = params.Jgbm;
    }
    url.searchParams.append("json", JSON.stringify(payload));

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
 * Update an existing account record.
 * POST /api/Mojing/SaveYgxxk
 */
export async function updateAccount(payload: any) {
    const url = `${API_BASE}/api/Mojing/SaveYgxxk`;

    const response = await fetch(url, {
        method: "POST",
        headers: {
            ...authHeaders(),
            "Content-Type": "application/json;charset=utf-8",
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`);
    }

    const data = await response.json();
    if (data.HasError || (data.api_code !== undefined && data.api_code !== "1")) {
        throw new Error(data.api_message || data.msg || "Error al actualizar cuenta");
    }
    return data;
}

/**
 * Delete an account record.
 * POST /api/Mojing/DeleteYgxxk (Currently returning 404, awaiting correct endpoint)
 */
export async function deleteAccount(rybm: string, allData?: any) {
    console.warn("[ACCOUNTS] Attempting to delete account. Data for mapping:", {
        rybm,
        jgbm: getStoredJgbm(),
        full_row: allData
    });

    // Fallback error as requested until endpoint is identified
    throw new Error("Endpoint de eliminación no identificado");

    /* 
    // This was the 404 endpoint:
    const url = `${API_BASE}/api/Mojing/DeleteYgxxk`;
    const response = await fetch(url, {
        method: "POST",
        headers: {
            ...authHeaders(),
            "Content-Type": "application/json;charset=utf-8",
        },
        body: JSON.stringify({ rybm }),
    });
    ...
    */
}
