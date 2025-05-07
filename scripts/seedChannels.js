require("dotenv").config();
const mongoose = require("mongoose");
const Channel = require("../models/Channel");
const config = require("../config");

async function seed() {
  await mongoose.connect(config.MONGODB_URI, {});

  const defaults = [{ provider: "Ridoy", bkash: 1700123456, nagad: 1800123456 }];

  for (let entry of defaults) {
    await Channel.updateOne({ provider: entry.provider }, entry, { upsert: true, runValidators: true });
  }

  console.log("✅ Channel defaults seeded");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
