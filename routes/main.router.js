// const express = require("express");
// const userRouter = require("./user.router");
// const repoRouter = require("./repo.router");
// const issueRouter = require("./issue.router");

// const mainRouter = express.Router();

// // ✅ Mount routers (your current code works, but being explicit is better)
// mainRouter.use("/", userRouter);
// mainRouter.use("/", repoRouter);
// mainRouter.use("/", issueRouter);

// // ✅ Welcome route (keep this at the end to avoid conflicts)
// mainRouter.get("/", (req, res) => {
//   res.json({ message: "Welcome to GitHub Clone API!" });
// });

// module.exports = mainRouter;

const express = require("express");
const userRouter = require("./user.router");
const repoRouter = require("./repo.router");
const issueRouter = require("./issue.router");
const fileRouter = require("./file.router"); // ✅ NEW
const notificationRouter = require("./notification.router"); // ✅ NEW


const mainRouter = express.Router();

// ✅ Mount routers
mainRouter.use("/", userRouter);
mainRouter.use("/", repoRouter);
mainRouter.use("/", issueRouter);
mainRouter.use("/", fileRouter); // ✅ NEW - File viewing routes
mainRouter.use("/", notificationRouter); // ✅ NEW


// ✅ Welcome route (keep this at the end to avoid conflicts)
mainRouter.get("/", (req, res) => {
  res.json({ message: "Welcome to GitHub Clone API!" });
});

module.exports = mainRouter;