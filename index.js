require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const morgan = require("morgan");
const winston = require("winston");
const config = require("./config");

const app = express();
const PORT = process.env.PORT || 3030;

// Routes import
const authRoutes = require("./routes/authRoutes");
const infoRoutes = require("./routes/infoRoutes");
const loanRoutes = require("./routes/loanRoutes");
const bankRoutes = require("./routes/bankRoutes");
const supportRoutes = require("./routes/supportRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const channelRoutes = require("./routes/channelRoutes");
const staffRoutes = require("./routes/staffRoutes");
const bannerRoutes = require("./routes/bannerRoutes");
// const adminRoutes = require("./routes/adminRoutes");

// MongoDB connection options
const dbOptions = {
  //   ssl: true,
  //   tlsAllowInvalidCertificates: true,
};

// MongoDB connection
mongoose
  .connect(config.MONGODB_URI, dbOptions)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

// Middleware setup
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("combined"));

// Routes setup
const apiBase = `/api/${config.API_SECRET}`;
app.use(apiBase, authRoutes);
app.use(apiBase, infoRoutes);
app.use(apiBase, loanRoutes);
app.use(apiBase, bankRoutes);
app.use(apiBase, supportRoutes);
app.use(apiBase, transactionRoutes);
app.use(apiBase, channelRoutes);
app.use(apiBase, staffRoutes);
app.use(apiBase, bannerRoutes);
// app.use(`${apiBase}/admin`, adminRoutes);

// Error logging with Winston
const logger = winston.createLogger({
  level: "error",
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [new winston.transports.Console()],
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error(`Error: ${err.message}`, { metadata: err.stack });
  res.status(500).send("Internal Server Error");
});

// Start server
const server = app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
