require("dotenv").config();

module.exports = {
  PORT: 3030,
  JWT_SECRET: "jwtrobiworldbd",
  API_SECRET: process.env.API_SECRET || "jkfhkjhsdfiuwdfgdfgaerkmnfdsfla5fds",
  MONGODB_URI: process.env.MONGODB_URI || "mongodb+srv://mdrakibhossainmv:BNjSZBJyOfu9TVfd@clusterwb.myuye0y.mongodb.net/Test?retryWrites=true&w=majority&appName=ClusterWB",
};
