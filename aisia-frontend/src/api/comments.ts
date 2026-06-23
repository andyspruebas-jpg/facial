const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || "http://47.89.254.85:9344";

import { getAuthToken } from "../utils/auth";


function authHeaders(): Record<string, string> {
    return {
        "Content-Type": "application/json;charset=utf-8",
        Authorization: `Bearer ${getAuthToken()}`,
    };
}

/**
 * Submit a comment/feedback.
 * POST /api/Mojing/CreateYjfk (Placeholder)
 */
export async function submitComment(payload: {
    jgbm: string;
    rybm: string;
    xtyy: string;
    typeKey: string;
    typeLabel: string;
    content: string;
    createdAt: string;
}) {
    const url = `${API_BASE}/api/Mojing/CreateYjfk`;

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: authHeaders(),
            body: JSON.stringify(payload),
        });

        if (response.status === 404) {
            throw new Error("El endpoint de comentarios no existe en el servidor actual (404). Por favor, verifique la configuración del backend.");
        }

        if (!response.ok) {
            const text = await response.text();
            throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`);
        }

        return await response.json();
    } catch (error: any) {
        if (error.message.includes("Failed to fetch")) {
            throw new Error("No se pudo conectar con el servidor. Verifique su conexión y la URL de la API.");
        }
        throw error;
    }
}
