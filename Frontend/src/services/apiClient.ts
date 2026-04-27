// Menggunakan URL backend lokal Anda
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

export async function simulateVoyage(data: any) {
  try {
    const response = await fetch(`${API_BASE_URL}/simulate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Simulation calculation failed');
    }

    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
}

// Fungsi baru untuk menarik data grafik asli dari Backend
export async function getAnalyticsData() {
  try {
    const response = await fetch(`${API_BASE_URL}/analytics`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store' // Mencegah caching agar selalu mendapat data terbaru
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Failed to fetch analytics data:", error);
    throw error;
  }
}
export async function getMarketEvents() {
  try {
    const response = await fetch(`${API_BASE_URL}/market-events`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store'
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error("Failed to fetch market events:", error);
    return [];
  }
}

export async function queryPriceData(date: string, type: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/query-price?date=${date}&type=${type}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store'
    });
    return await response.json();
  } catch (error) {
    console.error("Failed to query price:", error);
    throw error;
  }
}