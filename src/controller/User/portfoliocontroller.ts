import { Request, Response } from "express";
import Portfolio from "../../models/Portfolio";
import Fund from "../../models/Fund";
import FundLatestNav from "../../models/FundLatestNav";
import FundNavHistory from "../../models/FundNavHistory";
import { fetchLatestNAV } from "../../utils/fetchNav";


// add portfolio

export const addToPortfolio = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { schemeCode, units, purchaseDate } = req.body;
    if (!schemeCode || !units || Number(units) <= 0) return res.status(400).json({ success: false, message: "Invalid input" });


    const fund = await Fund.findOne({ schemeCode });
    if (!fund) {
      return res.status(400).json({ success: false, message: "Unknown schemeCode. Please refresh funds." });
    }

    const port = await Portfolio.create({
      userId,
      schemeCode,
      units: Number(units),
      purchaseDate: purchaseDate ? new Date(purchaseDate) : new Date()
    });


    try {
      const latest = await fetchLatestNAV(Number(schemeCode));
      await FundLatestNav.updateOne(
        { schemeCode: Number(schemeCode) },
        { $set: { nav: latest.nav, date: latest.date, updatedAt: new Date() } },
        { upsert: true }
      );
    } catch (e) {
      console.error("Failed to fetch latest NAV for schemeCode", schemeCode, e);
    }

    return res.status(201).json({
      success: true,
      message: "Fund added to portfolio successfully",
      portfolio: {
        id: port._id,
        schemeCode: port.schemeCode,
        units: port.units,
        addedAt: port.createdAt
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to add to portfolio", error: err instanceof Error ? err.message : err });
  }
};



// list portfolio

export const listPortfolio = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const holdings = await Portfolio.find({ userId }).lean();


    const schemeCodes = [...new Set(holdings.map(h => h.schemeCode))];
    const latestNavs = await FundLatestNav.find({ schemeCode: { $in: schemeCodes } }).lean();

    const latestMap = new Map<number, { nav: number; date: string }>();
    latestNavs.forEach((l) => latestMap.set(l.schemeCode, { nav: l.nav, date: l.date }));


    const funds = await Fund.find({ schemeCode: { $in: schemeCodes } }).lean();
    const fundMap = new Map<number, string>();
    funds.forEach(f => fundMap.set(f.schemeCode, f.schemeName || ""));

    const result = holdings.map(h => {
      const latest = latestMap.get(h.schemeCode);
      const currentNav = latest?.nav ?? null;
      const currentValue = currentNav !== null ? Number((h.units * currentNav).toFixed(4)) : null;
      return {
        id: h._id,
        schemeCode: h.schemeCode,
        schemeName: fundMap.get(h.schemeCode) ?? null,
        units: h.units,
        currentNav,
        currentValue
      };
    });

    return res.json({ success: true, data: { totalHoldings: result.length, holdings: result } });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to list portfolio", error: err instanceof Error ? err.message : err });
  }
};

// fund remove from portfolio
export const removeFromPortfolio = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const schemeCode = Number(req.params.schemeCode);
    if (!schemeCode) return res.status(400).json({ success: false, message: "Invalid scheme code" });
    const deleted = await Portfolio.deleteMany({ userId, schemeCode });
    return res.json({ success: true, message: "Fund removed from portfolio successfully", deletedCount: deleted.deletedCount });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to remove fund", error: err instanceof Error ? err.message : err });
  }
};

  // get portfolio value summary
export const getPortfolioValue = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const holdings = await Portfolio.find({ userId }).lean();
    const schemeCodes = [...new Set(holdings.map(h => h.schemeCode))];

    const latestNavs = await FundLatestNav.find({ schemeCode: { $in: schemeCodes } }).lean();
    const latestMap = new Map<number, { nav: number; date: string }>();
    latestNavs.forEach(l => latestMap.set(l.schemeCode, { nav: l.nav, date: l.date }));

    const histories = await FundNavHistory.find({ schemeCode: { $in: schemeCodes } }).sort({ date: -1 }).lean();
    const historyMap = new Map<number, { [date: string]: number }>();
    histories.forEach(h => {
      if (!historyMap.has(h.schemeCode)) historyMap.set(h.schemeCode, {});
      historyMap.get(h.schemeCode)![h.date] = h.nav;
    });

    const holdingsResult = [];
    let currentValueTotal = 0;
    let investedValueTotal = 0;

    for (const h of holdings) {
      const latest = latestMap.get(h.schemeCode);
      const currentNav = latest?.nav ?? null;
      const currentValue = currentNav !== null ? Number((h.units * currentNav).toFixed(4)) : 0;


      const histForScheme = historyMap.get(h.schemeCode) ?? {};
      const pd = new Date(h.purchaseDate);
      const dd = String(pd.getDate()).padStart(2, "0");
      const mm = String(pd.getMonth() + 1).padStart(2, "0");
      const yyyy = String(pd.getFullYear());
      const pdStr = `${dd}-${mm}-${yyyy}`;
      let investedNav = histForScheme[pdStr];
      if (investedNav === undefined) {
        const availableDates = Object.keys(histForScheme);
        if (availableDates.length) {
          let chosen: { d: string; nav: number } | null = null;
          for (const d of availableDates) {
            const [D, M, Y] = d.split("-").map(Number);
            const cand = new Date(Y, M - 1, D);
            if (cand <= pd) {
              if (!chosen) chosen = { d, nav: histForScheme[d] };
              else {
                const [CD, CM, CY] = chosen.d.split("-").map(Number);
                const chosenDate = new Date(CY, CM - 1, CD);
                if (cand > chosenDate) chosen = { d, nav: histForScheme[d] };
              }
            }
          }
          if (chosen) investedNav = chosen.nav;
        }
      }

      if (investedNav === undefined) investedNav = currentNav ?? 0;

      const investedValue = Number((h.units * investedNav).toFixed(4));
      holdingsResult.push({
        schemeCode: h.schemeCode,
        units: h.units,
        currentNav,
        currentValue,
        investedValue,
        profitLoss: Number((currentValue - investedValue).toFixed(4))
      });

      currentValueTotal += currentValue;
      investedValueTotal += investedValue;
    }

    const profitLoss = Number((currentValueTotal - investedValueTotal).toFixed(4));
    const profitLossPercent = investedValueTotal > 0 ? Number(((profitLoss / investedValueTotal) * 100).toFixed(4)) : 0;
    const asOn = (() => {

      const dates = Array.from(latestMap.values()).map(x => x.date).filter(Boolean);
      if (!dates.length) return null;

      const parsed = dates.map(d => {
        const [dd, mm, yyyy] = d.split("-").map(Number);
        return { raw: d, time: new Date(yyyy, mm - 1, dd).getTime() };
      });
      parsed.sort((a, b) => b.time - a.time);
      return parsed[0].raw;
    })();

    return res.json({
      success: true,
      data: {
        totalInvestment: Number(investedValueTotal.toFixed(4)),
        currentValue: Number(currentValueTotal.toFixed(4)),
        profitLoss,
        profitLossPercent,
        asOn,
        holdings: holdingsResult
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to compute portfolio value", error: err instanceof Error ? err.message : err });
  }
};


// getportfolio history
export const getPortfolioHistory = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const startDateQ = req.query.startDate as string | undefined;
    const endDateQ = req.query.endDate as string | undefined;


    const today = new Date();
    const parseDDMMYYYY = (s: string) => {
      const [dd, mm, yyyy] = s.split("-").map(Number);
      return new Date(yyyy, mm - 1, dd);
    };

    let end = endDateQ ? parseDDMMYYYY(endDateQ) : today;
    let start = startDateQ ? parseDDMMYYYY(startDateQ) : new Date(end.getTime() - 29 * 24 * 3600 * 1000);


    if (start > end) { const t = start; start = end; end = t; }


    const holdings = await Portfolio.find({ userId }).lean();
    const schemeCodes = [...new Set(holdings.map(h => h.schemeCode))];


    const dates: string[] = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dd = String(d.getDate()).padStart(2, "0");
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const yyyy = d.getFullYear();
      dates.push(`${dd}-${mm}-${yyyy}`);
    }


    const historyRows = await FundNavHistory.find({ schemeCode: { $in: schemeCodes }, date: { $in: dates } }).lean();

    const navMap = new Map<number, Map<string, number>>();
    for (const row of historyRows) {
      if (!navMap.has(row.schemeCode)) navMap.set(row.schemeCode, new Map());
      navMap.get(row.schemeCode)!.set(row.date, row.nav);
    }

    const result: { date: string; totalValue: number; profitLoss: number }[] = [];
    for (const dateStr of dates) {
      let totalValue = 0;
      for (const h of holdings) {
        const navForSchemeOnDate = navMap.get(h.schemeCode)?.get(dateStr);
        const navToUse = navForSchemeOnDate ?? 0;
        totalValue += navToUse * h.units;
      }

      const investedValueOnStart = 0; 
      result.push({ date: dateStr, totalValue: Number(totalValue.toFixed(4)), profitLoss: Number((totalValue - investedValueOnStart).toFixed(4)) });
    }

    return res.json({ success: true, data: result });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to build portfolio history", error: err instanceof Error ? err.message : err });
  }
};
