import { Request, Response } from "express";
import Fund from "../../models/Fund";
import FundLatestNav from "../../models/FundLatestNav";
import FundNavHistory from "../../models/FundNavHistory";
import { fetchFundList, fetchLatestNAV } from "../../utils/fetchNav";


// get funds

export const getFunds = async (req: Request, res: Response) => {
  try {
    const q = (req.query.search as string) ?? "";
    const page = parseInt((req.query.page as string) ?? "1", 10);
    const limit = Math.min(parseInt((req.query.limit as string) ?? "20", 10), 100);
    const filter = q ? { schemeName: { $regex: q, $options: "i" } } : {};
    const totalFunds = await Fund.countDocuments(filter);
    const funds = await Fund.find(filter).skip((page - 1) * limit).limit(limit).lean();
    return res.json({
      success: true,
      data: {
        funds,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalFunds / limit),
          totalFunds,
          hasNext: page * limit < totalFunds,
          hasPrev: page > 1
        }
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to fetch funds", error: err instanceof Error ? err.message : err });
  }
};


 // Return latest and recent history 

export const getFundNav = async (req: Request, res: Response) => {
  try {
    const schemeCode = Number(req.params.schemeCode);
    if (!schemeCode) return res.status(400).json({ success: false, message: "Invalid scheme code" });

    const fund = await Fund.findOne({ schemeCode }).lean();
    const latest = await FundLatestNav.findOne({ schemeCode }).lean();
    const history = await FundNavHistory.find({ schemeCode }).sort({ date: -1 }).limit(30).lean();

    return res.json({
      success: true,
      data: {
        schemeCode,
        schemeName: fund?.schemeName ?? null,
        currentNav: latest?.nav ?? null,
        asOn: latest?.date ?? null,
        history: history.map(h => ({ date: h.date, nav: h.nav }))
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to fetch NAV", error: err instanceof Error ? err.message : err });
  }
};


 // refresh master fund list from external API 
export const refreshFundList = async (req: Request, res: Response) => {
  try {
    const list = await fetchFundList();

    const ops = list.map((f: any) => ({
      updateOne: {
        filter: { schemeCode: Number(f.schemeCode) },
        update: {
          $set: {
            schemeCode: Number(f.schemeCode),
            schemeName: f.schemeName || f.fund,
            fundHouse: f.fundHouse || undefined,
            schemeType: f.schemeType || undefined,
            schemeCategory: f.schemeCategory || undefined
          }
        },
        upsert: true
      }
    }));
    if (ops.length) await Fund.bulkWrite(ops);
    return res.json({ success: true, message: `Updated ${ops.length} funds` });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to refresh fund list", error: err instanceof Error ? err.message : err });
  }
};
