import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import { adminOnly } from "../middlewares/adminAuth";
import { listUsers, listPortfolios, getPopularFunds, getStats } from "../controller/Admin/adminController";

const adminRouter = express.Router();

adminRouter.use(authMiddleware, adminOnly);

adminRouter.get("/users", listUsers);
adminRouter.get("/portfolios", listPortfolios);
adminRouter.get("/popular-funds", getPopularFunds);
adminRouter.get("/stats", getStats);

export default adminRouter;
