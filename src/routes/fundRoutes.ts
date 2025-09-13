import express from "express";
import { getFunds, getFundNav, refreshFundList } from "../controller/User/fundController";
import { authMiddleware } from "../middlewares/authMiddleware";

const router = express.Router();

router.get("/", getFunds);
router.get("/:schemeCode/nav", getFundNav);
router.post("/refresh", authMiddleware, refreshFundList);

export default router;
