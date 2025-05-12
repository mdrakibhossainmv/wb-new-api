require("dotenv").config();

module.exports = {
  PORT: 3030,
  JWT_SECRET: "jwtrobiworldbd",
  API_SECRET: process.env.API_SECRET || "jkfhkjhsdfiuwdfgdfgaerkmnfdsfla5fds",
  MONGODB_URI: process.env.MONGODB_URI || "mongodb+srv://mdrakibhossainmv:BNjSZBJyOfu9TVfd@clusterwb.myuye0y.mongodb.net/Test?retryWrites=true&w=majority&appName=ClusterWB",
};

// Test : mongodb+srv://mdrakibhossainmv:BNjSZBJyOfu9TVfd@clusterwb.myuye0y.mongodb.net/Test?retryWrites=true&w=majority&appName=ClusterWB

// Main : mongodb+srv://mdrakibhossainmv:f8YFbt2UveDNK1lM@loanprojectcluster.zdz5t8.mongodb.net/Saif?retryWrites=true&w=majority&appName=LoanProjectCluster

// node scripts/seedChannels.js
