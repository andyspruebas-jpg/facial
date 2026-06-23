const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || "http://47.89.254.85:9344";



import { getAuthToken } from "../utils/auth";


function authHeaders(): Record<string, string> {
    return {
        Accept: "application/json, text/plain, */*",
        Authorization: `Bearer ${getAuthToken()}`,
    };
}

/**
 * Get system configuration value by type (PFJC/JFFX).
 */
export async function getSysBlpzk(params: { jgbm: string; ywlx: string }) {
    const url = new URL(`${API_BASE}/api/Mojing/GetSysBlpzk`);
    url.searchParams.append("jgbm", params.jgbm);
    url.searchParams.append("ywlx", params.ywlx);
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
 * Get single value system configuration data.
 */
export async function getSysDxBlpzk(params: { jgbm: string; rybm: string }) {
    const url = new URL(`${API_BASE}/api/Mojing/GetSysDxBlpzk`);
    url.searchParams.append("jgbm", params.jgbm);
    url.searchParams.append("rybm", params.rybm);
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
 * Create a new system configuration record.
 */
export async function createSysBlpzk(payload: { blz: number; xh?: string; jgbm: string; ywlx: string }) {
    const url = `${API_BASE}/api/Mojing/CreateSysBlpzk`;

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
        throw new Error(data.api_message || data.msg || "Error al crear");
    }
    return data;
}

/**
 * Save/update an existing system configuration record.
 */
export async function saveSysBlpzk(payload: { xh: string; jgbm: string; ywlx: string; blz: number }) {
    const url = `${API_BASE}/api/Mojing/SaveSysBlpzk`;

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

/**
 * Save all entries for single value configuration.
 * POST /api/Mojing/SaveDxBlpzk with Array body.
 */
export async function saveDxBlpzk(listArray: any[]): Promise<any> {
    const url = `${API_BASE}/api/Mojing/SaveDxBlpzk`;

    const response = await fetch(url, {
        method: "POST",
        headers: {
            ...authHeaders(),
            "Content-Type": "application/json;charset=UTF-8",
        },
        body: JSON.stringify(listArray),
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
