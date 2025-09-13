import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import {
  addToPortfolio,
  listPortfolio,
  removeFromPortfolio,
  getPortfolioValue,
  getPortfolioHistory
} from "../controller/User/portfoliocontroller";

const router = express.Router();

router.use(authMiddleware);

router.post("/add", addToPortfolio);
router.get("/list", listPortfolio);
router.delete("/remove/:schemeCode", removeFromPortfolio);
router.get("/value", getPortfolioValue);
router.get("/history", getPortfolioHistory);

export default router;
