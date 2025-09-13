import cron from "node-cron";
import Portfolio from "../models/Portfolio";
import FundLatestNav from "../models/FundLatestNav";
import FundNavHistory from "../models/FundNavHistory";
import { fetchLatestNAV } from "../utils/fetchNav";

// Fetch and update latest NAV for a given scheme code

const updateLatestNAV = async (schemeCode: number) => {
  const latest = await fetchLatestNAV(schemeCode);

  await FundLatestNav.updateOne(
    { schemeCode },
    { $set: { nav: latest.nav, date: latest.date, updatedAt: new Date() } },
    { upsert: true }
  );
  try {
    await FundNavHistory.updateOne(
      { schemeCode, date: latest.date },
      { $setOnInsert: { schemeCode, nav: latest.nav, date: latest.date, createdAt: new Date() } },
      { upsert: true }
    );
  } catch (err) {
    console.warn(`Failed to update history for ${schemeCode} on ${latest.date}:`, err instanceof Error ? err.message : err);
  }
};

export const scheduleNavUpdater = () => {
  const cronExpr = process.env.NAV_CRON_EXPRESSION ?? "0 0 * * *"; 
  const timezone = process.env.CRON_TIMEZONE ?? "Asia/Kolkata";

  console.log(`⏰ Scheduling NAV updater: "${cronExpr}" timezone ${timezone}`);
  const job = cron.schedule(cronExpr, async () => {
    console.log("🔄 Starting daily NAV update...");
    try {
      const portfolioSchemes = await Portfolio.distinct("schemeCode");

      const uniqueSchemeCodes = Array.from(new Set(portfolioSchemes.map(Number)));
      for (const s of uniqueSchemeCodes) {
        try {
          console.log(`Fetching NAV for ${s} ...`);
          await updateLatestNAV(Number(s));
        } catch (err) {
          console.error(`Failed to update NAV for ${s}:`, err instanceof Error ? err.message : err);
        }
      }
      console.log("✅ NAV update completed");
    } catch (err) {
      console.error("NAV update failed overall:", err instanceof Error ? err.message : err);
    }
  }, { timezone });

  job.start();
  return job;
};
