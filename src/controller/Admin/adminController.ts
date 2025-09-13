import { Request, Response } from "express";
import User from "../../models/User";
import Portfolio from "../../models/Portfolio";
import Fund from "../../models/Fund";

/**
 * GET /api/admin/users
 */
export const listUsers = async (req: Request, res: Response) => {
  try {
    const users = await User.find().select("-passwordHash").lean();
    res.json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch users", error: err instanceof Error ? err.message : err });
  }
};

/**
 * GET /api/admin/portfolios
 */
export const listPortfolios = async (req: Request, res: Response) => {
  try {
    const portfolios = await Portfolio.find().populate("userId", "name email").lean();
    res.json({ success: true, data: portfolios });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch portfolios", error: err instanceof Error ? err.message : err });
  }
};

/**
 * GET /api/admin/popular-funds
 * Most invested funds (by total units across all portfolios)
 */
export const getPopularFunds = async (req: Request, res: Response) => {
  try {
    const agg = await Portfolio.aggregate([
      { $group: { _id: "$schemeCode", totalUnits: { $sum: "$units" }, count: { $sum: 1 } } },
      { $sort: { totalUnits: -1 } },
      { $limit: 10 }
    ]);
    // attach schemeName
    const codes = agg.map(a => a._id);
    const funds = await Fund.find({ schemeCode: { $in: codes } }).lean();
    const map = new Map<number, string>();
    funds.forEach(f => map.set(f.schemeCode, f.schemeName || ""));
    const result = agg.map(a => ({
      schemeCode: a._id,
      schemeName: map.get(a._id) ?? null,
      totalUnits: a.totalUnits,
      investors: a.count
    }));
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch popular funds", error: err instanceof Error ? err.message : err });
  }
};

/**
 * GET /api/admin/stats
 */
export const getStats = async (req: Request, res: Response) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalPortfolios = await Portfolio.countDocuments();
    const totalFunds = await Fund.countDocuments();
    res.json({ success: true, data: { totalUsers, totalPortfolios, totalFunds } });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch stats", error: err instanceof Error ? err.message : err });
  }
};
