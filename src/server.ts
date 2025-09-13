import dotenv from "dotenv";
dotenv.config();
import  app from "./app";
import connectDB  from "./config/db";

// server port
const PORT = Number(process.env.PORT ?? 4040);

async function start() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.error("mongoUri not set env");
    process.exit(1);
  }

  // connect db
  await connectDB(mongoUri);

  app.listen(PORT, () => {
    console.log(`Serer is running ${PORT}`);
  });
}

// handle starting errors

start().catch((err) => {
  console.error("start up error", err);
  process.exit(1);
});
