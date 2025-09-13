import axios from "axios";


export const fetchLatestNAV = async (schemeCode: number): Promise<{ nav: number; date: string }> => {
  const url = `https://api.mfapi.in/mf/${schemeCode}/latest`;

  const res = await axios.get(url, { timeout: 10000 });

  if (!res.data || !res.data.data) throw new Error("Invalid response from nav api");


  const data = res.data.data;
  const navStr = data.nav ?? data[0]?.nav ?? null;
  const date = data.date ?? (data[0]?.date) ?? null;
  if (!navStr || !date) {
    throw new Error("NAV or date missing in response");
  }
  const nav = Number(navStr);
  if (Number.isNaN(nav)) throw new Error("NAV parsing failed");
  return { nav, date };
};

// Fetch fund list 

export const fetchFundList = async (): Promise<any[]> => {
  const url = "https://api.mfapi.in/mf";
  const res = await axios.get(url, { timeout: 20000 });
  if (!Array.isArray(res.data)) return [];
  return res.data;
};
