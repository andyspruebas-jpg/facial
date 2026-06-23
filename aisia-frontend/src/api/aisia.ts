const _isProd = typeof window !== 'undefined' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1'
const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL ||
  (_isProd ? '/remote-api' : 'http://localhost:9345/remote-api');

export function buildJsonParam(payload: any) {
  return encodeURIComponent(JSON.stringify(payload));
}

export function buildJsonQuery(payload: unknown): string {
  return buildJsonParam(payload);
}

import { saveSession, clearSession, getAuthToken, getStoredRybm, getStoredJgbm } from "../utils/auth";

// NOTE: These hardcoded demo/frontend credentials were moved to environment
// variables for the public portfolio version. Configure them in a local .env
// file (see .env.example). They are intentionally empty by default.
const env = (import.meta as any).env || {}
const LIMITED_ACCOUNT_USERNAME = env.VITE_AISIA_LIMITED_USERNAME || ''
const LIMITED_ACCOUNT_PASSWORD = env.VITE_AISIA_LIMITED_PASSWORD || ''
const LIMITED_ACCOUNT_SERVICE_TOKEN = env.VITE_AISIA_TOKEN || ''
const LIMITED_ACCOUNT_JGBM = env.VITE_AISIA_JGBM || ''
const LIMITED_ACCOUNT_RYBM = env.VITE_AISIA_RYBM || ''

const ADMIN_ACCOUNT_USERNAME = env.VITE_AISIA_ADMIN_USERNAME || ''
const ADMIN_ACCOUNT_PASSWORD = env.VITE_AISIA_ADMIN_PASSWORD || ''

export function authHeaders(): Record<string, string> {
  const token = getAuthToken();
  return {
    Authorization: `Bearer ${token}`,
  };
}

interface LoginParams {
  username: string;
  password: string;
  jgbm: string;
  language: string;
}

export async function loginAisia({
  username,
  password,
  jgbm,
  language,
}: LoginParams): Promise<string> {
  // Clear any existing session before trying to log in again
  clearSession();

  const lowerUser = username.trim().toLowerCase();
  if (
    lowerUser === LIMITED_ACCOUNT_USERNAME &&
    password === LIMITED_ACCOUNT_PASSWORD
  ) {
    saveSession({
      token: LIMITED_ACCOUNT_SERVICE_TOKEN,
      jgbm: LIMITED_ACCOUNT_JGBM,
      rybm: LIMITED_ACCOUNT_RYBM,
      userInfo: {
        rybm: LIMITED_ACCOUNT_RYBM,
        xm: 'Farmacias Chavez',
        dzyx: LIMITED_ACCOUNT_USERNAME,
        jgbm: LIMITED_ACCOUNT_JGBM,
        sfty: '1',
        access_token: LIMITED_ACCOUNT_SERVICE_TOKEN,
        _loginUsername: LIMITED_ACCOUNT_USERNAME,
        _limitedFrontendAccount: true,
        _isChavez: true,
      },
      language
    });

    return LIMITED_ACCOUNT_SERVICE_TOKEN;
  }

  // Handle Admin Hardcoded
  if (lowerUser === ADMIN_ACCOUNT_USERNAME && password === ADMIN_ACCOUNT_PASSWORD) {
     saveSession({
      token: LIMITED_ACCOUNT_SERVICE_TOKEN, // Reuse token as placeholder
      jgbm: LIMITED_ACCOUNT_JGBM,
      rybm: LIMITED_ACCOUNT_RYBM,
      userInfo: {
        rybm: LIMITED_ACCOUNT_RYBM,
        xm: 'Administrador AISIA',
        dzyx: ADMIN_ACCOUNT_USERNAME,
        jgbm: LIMITED_ACCOUNT_JGBM,
        access_token: LIMITED_ACCOUNT_SERVICE_TOKEN,
        _loginUsername: ADMIN_ACCOUNT_USERNAME,
        _isAdmin: true,
      },
      language
    });
    return LIMITED_ACCOUNT_SERVICE_TOKEN;
  }

  const qs = new URLSearchParams({
    username,
    password,
    jgbm,
    zxksbm: "",
    xtyy: language ?? "Spanish",
    _t: Date.now().toString(), // Prevent browser caching
  });

  const url = `${API_BASE}/api/webmanage/Login?${qs.toString()}`;

  const response = await fetch(url, {
    cache: 'no-store', // Extra protection against caching
  });

  if (!response.ok) {
    const text = await response.text();
    if (text.includes("<") || text.includes("DOCTYPE")) {
      throw new Error(`Error ${response.status}: El servidor no encontró el endpoint. Verifica la URL de la API.`);
    }
    throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`);
  }

  const data = await response.json();

  if (!data?.api_data?.access_token) {
    throw new Error(data?.message || data?.msg || "Credenciales incorrectas o respuesta inesperada del servidor.");
  }

  const apiData = data.api_data;
  const token = apiData.access_token;

  // CRITICAL: Use jgbm/rybm FROM THE RESPONSE, not from the form.
  // The form field is just a default; the server tells us the real tenant for THIS user.
  const realJgbm = apiData.jgbm || apiData.Jgbm || jgbm; // fallback to form only if server doesn't return it
  const realRybm = apiData.rybm || apiData.Rybm || apiData.ryid || apiData.userId || "";

  console.log('[LOGIN] Server response → jgbm:', realJgbm, 'rybm:', realRybm, 'token prefix:', token.slice(0, 12) + '...');

  saveSession({
    token,
    jgbm: realJgbm,
    rybm: realRybm,
    userInfo: {
      ...apiData,
      _loginUsername: username,
    },
    language
  });

  return token;
}

interface ProductListParams {
  jgbm: string;
  name?: string;
  level?: string;
  efficacy?: string;
  pageSize?: number;
  currentPage?: number;
  language?: string;
}

export async function getFullProductList(jgbmArg?: string) {
  // Always read from storage (set during login). Arg is only a fallback.
  const jgbm = getStoredJgbm() || jgbmArg || "";
  const rybm = getStoredRybm() || jgbm;

  const payloadObj = {
    Jgbm: jgbm,
    Rybm: rybm,
    Language: "Spanish",
    SearchInfo: "",
    cpjb: "",
    PageSize: 1000,
    CurrentPage: 1,
  };

  const jsonStr = JSON.stringify(payloadObj);
  const jsonEnc = encodeURIComponent(jsonStr);
  const url = `${API_BASE}/api/Mojing/GetProductList?json=${jsonEnc}&xtyy=Spanish`;
  console.log('[API] getFullProductList →', { Jgbm: jgbm, Rybm: rybm, token: getAuthToken().slice(0, 12) + '...' });
  const response = await fetch(url, { headers: authHeaders() });
  if (!response.ok) throw new Error(`Error ${response.status}`);
  return response.json();
}

export async function getProductList({
  jgbm: jgbmArg,
  name,
  level,
  efficacy,
  pageSize,
  currentPage,
  language,
}: ProductListParams) {
  // Always prefer storage values (set at login) over passed args
  const jgbm = getStoredJgbm() || jgbmArg;
  const rybm = getStoredRybm() || jgbm;

  const payloadObj = {
    Jgbm: jgbm,
    Rybm: rybm,
    Language: language ?? "Spanish",
    SearchInfo: name ?? "",
    cpjb: efficacy || level || "",
    PageSize: pageSize ?? 10,
    CurrentPage: currentPage ?? 1,
  };

  const jsonStr = JSON.stringify(payloadObj);
  const jsonEnc = encodeURIComponent(jsonStr);
  const url = `${API_BASE}/api/Mojing/GetProductList?json=${jsonEnc}&xtyy=${encodeURIComponent(language ?? "Spanish")}`;

  console.log('[API] getProductList →', { Jgbm: jgbm, Rybm: rybm, token: getAuthToken().slice(0, 12) + '...' });

  const response = await fetch(url, {
    headers: authHeaders(),
  });

  if (!response.ok) {
    const text = await response.text();
    console.error('[API] GetProductList Error:', text);
    throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`);
  }

  return response.json();
}

export async function createProduct(payload: any) {
  const url = `${API_BASE}/api/Mojing/CreateCpxxk`;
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
  console.log('[API] createProduct response:', data);
  if (data.HasError || (data.api_code !== undefined && String(data.api_code) !== "1" && String(data.api_code) !== "0")) {
    throw new Error(data.api_message || data.msg || "Error al crear el producto");
  }

  return data;
}

export async function saveProduct(payload: any) {
  const url = `${API_BASE}/api/Mojing/SaveCpxxk`;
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
  console.log('[API] saveProduct response:', data);
  if (data.HasError || (data.api_code !== undefined && String(data.api_code) !== "1" && String(data.api_code) !== "0")) {
    throw new Error(data.api_message || data.msg || "Error al actualizar el producto");
  }

  return data;
}

export async function createProductImageTp(payload: any) {
  const url = `${API_BASE}/api/Mojing/CreateCpxxkTp`;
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
  if (data.HasError || data.api_code !== "1") {
    throw new Error(data.api_message || data.msg || "Error al asignar imagen");
  }

  return data;
}

export async function uploadImage(file: File) {
  const url = `${API_BASE}/api/mojing/UploadOss`;
  const formData = new FormData();
  formData.append('file', file);

  // ✅ AÑADIR EL KEY (ruta en OSS)
  const fileName = `${Date.now()}_${file.name}`;
  const key = `products/${fileName}`;  // Estructura: products/timestamp_filename
  formData.append('key', key);

  const response = await fetch(url, {
    method: "POST",
    headers: authHeaders(), // NO Content-Type here, browser sets it for FormData
    body: formData,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`);
  }

  const data = await response.json();
  console.log('[API] uploadImage Response:', data);
  if (data.HasError || data.api_code !== "1") {
    throw new Error(data.api_message || data.msg || "Error al subir la imagen");
  }

  // Usually returns { api_data: "http://..." } or similar
  return data.api_data || data.url || data.path || data.data;
}

export async function deleteProduct(cpxh: string) {
  const url = `${API_BASE}/api/Mojing/DeleteCpxxk`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      ...authHeaders(),
      "Content-Type": "application/json;charset=UTF-8",
    },
    body: JSON.stringify({ cpxh }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`);
  }

  const data = await response.json();
  if (data.HasError || data.api_code !== "1") {
    throw new Error(data.api_message || data.msg || "Error al eliminar producto");
  }

  return data;
}

// Skin Measurement Records
export interface SkinMeasurementParams {
  beginTime?: string;
  endTime?: string;
  currentPage?: number;
  pageSize?: number;
  name?: string;
  mobile?: string;
  phone?: string; // Added for compatibility
  jgbm?: string;
}

export async function getSkinMeasurements(params: SkinMeasurementParams) {
  // Extracting with defaults to satisfy the requirement and ensure it works
  const {
    beginTime,
    endTime,
    currentPage = 1,
    pageSize = 10,
    name,
    mobile,
    phone,
    jgbm,
  } = params;

  const resolvedJgbm = jgbm || getStoredJgbm();
  const resolvedRybm = getStoredRybm() || resolvedJgbm;

  // Build the payload mapping exactly as seen in the hook output
  const payloadObj: any = {
    lrjgbm: resolvedJgbm,
    lrrybm: resolvedRybm,
    PageSize: pageSize,
    CurrentPage: currentPage,
    _t: Date.now(), // Cache buster
  };

  // Solo incluir fechas si se pasan explícitamente
  if (beginTime) payloadObj.ksrq = beginTime;
  if (endTime) payloadObj.jsrq = endTime;

  // Add optional filters
  if (name && name.trim()) {
    payloadObj.name = name.trim();
  }

  // Support both mobile and phone field names
  if (mobile && mobile.trim()) {
    payloadObj.mobile = mobile.trim();
  } else if (phone && phone.trim()) {
    payloadObj.mobile = phone.trim();
  }

  // Build the URL using the exact endpoint from the hook: GetCfyHyxxkList
  const fullUrl = `${API_BASE}/api/Mojing/GetCfyHyxxkList?json=${buildJsonParam(payloadObj)}`;

  console.log("Calling:", fullUrl);

  const response = await fetch(fullUrl, {
    headers: authHeaders(),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`);
  }

  return response.json();
}

/**
 * Get member details by hyid
 * @param hyid - Member ID
 * @returns Promise with the API response
 */
export async function getMemberByHyid(hyid: string) {
  const url = `${API_BASE}/api/Mojing/GetHyxxkByHyid?hyid=${encodeURIComponent(hyid)}`;

  const response = await fetch(url, {
    headers: authHeaders(),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`);
  }

  return response.json();
}

/**
 * Save/Update member details
 * @param payload - Member data to save
 * @returns Promise with the API response
 */
export async function saveMember(payload: any) {
  // Correct endpoint found in production index.js: SaveMember
  const url = `${API_BASE}/api/Mojing/SaveMember`;

  console.log('[SkinMeasurement] --- SAVE MEMBER START ---');
  console.log('[SkinMeasurement] URL:', url);
  console.log('[SkinMeasurement] Method: POST');
  console.log('[SkinMeasurement] Payload:', JSON.stringify(payload, null, 2));

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      ...authHeaders(),
      'Content-Type': 'application/json;charset=UTF-8',
    },
    body: JSON.stringify(payload),
  });

  console.log('[SkinMeasurement] HTTP Status:', response.status);

  if (!response.ok) {
    const text = await response.text();
    console.error('[SkinMeasurement] Error Response:', text);
    throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`);
  }

  const data = await response.json();
  console.log('[SkinMeasurement] Response JSON:', JSON.stringify(data, null, 2));
  console.log('[SkinMeasurement] --- SAVE MEMBER END ---');

  return data;
}

/**
 * Get dashboard statistics and chart data
 */
export async function getGkmsItems() {
  const jgbm = getStoredJgbm();

  const url = `${API_BASE}/api/MoJing/GetGkmsItems?jgbm=${encodeURIComponent(jgbm)}&_t=${Date.now()}`;

  console.log('[API] getGkmsItems URL:', url);

  const response = await fetch(url, {
    headers: authHeaders(),
  });

  console.log('[API] getGkmsItems Status:', response.status);

  if (!response.ok) {
    const text = await response.text();
    console.error('[API] getGkmsItems ERROR TEXT:', text);
    throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`);
  }

  const json = await response.json();
  console.log('[API] getGkmsItems FULL JSON:', json);
  return json;
}

/**
 * Get analyzed image with overlay for a specific metric
 * Returns the SltImage (photo with analysis drawn) from the API
 * @param cfxh - Measurement ID
 * @param jclx - Metric type ID (e.g., 1003 for wrinkles)
 * @param language - Language (default: Spanish)
 * @returns URL of the analyzed image (SltImage)
 */
export async function getAnalysisImage(cfxh: string, jclx: string, language: string = 'Spanish'): Promise<string | null> {
  // Use port 9351 for the analysis endpoint
  const API_ANALYSIS = 'https://aisiausa.umersoft.com:9351';
  const url = `${API_ANALYSIS}/api/MoJing/GetPfjcResultItem?cfxh=${encodeURIComponent(cfxh)}&xtyy=${encodeURIComponent(language)}&jclx=${encodeURIComponent(jclx)}`;

  console.log('[API] getAnalysisImage URL:', url);
  console.log('[API] getAnalysisImage params:', { cfxh, jclx, language });

  try {
    const response = await fetch(url, {
      headers: authHeaders(),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error('[API] getAnalysisImage ERROR:', text);
      throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`);
    }

    const data = await response.json();
    console.log('[API] getAnalysisImage response:', data);

    // Extract SltImage (photo with analysis drawn)
    if (data?.api_data?.SltImage) {
      console.log('[API] getAnalysisImage ✅ SltImage found:', data.api_data.SltImage);
      return data.api_data.SltImage;
    }

    // Fallback to WhiteImage if SltImage not available
    if (data?.api_data?.WhiteImage) {
      console.warn('[API] getAnalysisImage ⚠️ SltImage not found, using WhiteImage');
      return data.api_data.WhiteImage;
    }

    console.warn('[API] getAnalysisImage ⚠️ No image found in response');
    return null;
  } catch (error) {
    console.error('[API] getAnalysisImage error:', error);
    return null;
  }
}
