import { authHeaders } from './aisia';

const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || "http://47.89.254.85:9344";

// Types for the API responses
export interface UniqueValueItem {
  jcxh: string;
  jcmc: string;
  csz: number;
  jcz: number;
  ysz?: number;
  jclx?: string;
  hyid?: string;
  dlcfgjz?: number;
}

export interface GetCfzbResultItemResponse {
  api_code: string;
  api_message?: string;
  api_data?: {
    pfjcList?: UniqueValueItem[];
    fxjcList?: UniqueValueItem[];
    NofxjcList?: UniqueValueItem[];
    YzjcList?: UniqueValueItem[];
    ZcjcList?: UniqueValueItem[];
    jffxList?: UniqueValueItem[];
  };
}

export interface SavePfjcDxszCfzbResponse {
  api_code: string;
  api_message?: string;
  HasError?: boolean;
  success?: boolean;
}

/**
 * Get unique value data for a measurement
 * @param cfxh - Measurement ID
 * @returns Promise with the API response
 */
export async function getCfzbResultItem(cfxh: string): Promise<GetCfzbResultItemResponse> {
  if (!cfxh) {
    throw new Error('cfxh parameter is required');
  }

  const url = `${API_BASE}/api/Mojing/GetCfzbResultItem?cfxh=${encodeURIComponent(cfxh)}&xtyy=Spanish`;

  console.log('[UniqueValue] Fetching data from:', url);

  try {
    const response = await fetch(url, {
      headers: authHeaders(),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`);
    }

    const data = await response.json();
    console.log('[UniqueValue] Data received:', data);

    return data;
  } catch (error) {
    console.error('[UniqueValue] Error fetching data:', error);
    throw error;
  }
}

/**
 * Save edited unique value data
 * @param payload - Array of edited items
 * @returns Promise with the API response
 */
export async function savePfjcDxszCfzb(payload: UniqueValueItem[]): Promise<SavePfjcDxszCfzbResponse> {
  const url = `${API_BASE}/api/Mojing/SavePfjcDxszCfzb`;

  console.log('[UniqueValue] Saving data to:', url);
  console.log('[UniqueValue] Payload:', payload);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        ...authHeaders(),
        'Content-Type': 'application/json;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`);
    }

    const data = await response.json();
    console.log('[UniqueValue] Save response:', data);

    if (data.HasError || (data.api_code && data.api_code !== "1")) {
      throw new Error(data.api_message || 'Error al guardar los datos');
    }

    return data;
  } catch (error) {
    console.error('[UniqueValue] Error saving data:', error);
    throw error;
  }
}
