// const express = require("express");
// const dotenv = require("dotenv");
// const cors = require("cors");
// const mongoose = require("mongoose");
// const bodyParser = require("body-parser");
// const http = require("http");
// const { Server } = require("socket.io");
// const mainRouter = require("./routes/main.router");

// const yargs = require("yargs");
// const { hideBin } = require("yargs/helpers");

// const { initRepo } = require("./controllers/init");
// const { addRepo } = require("./controllers/add");
// const { commitRepo } = require("./controllers/commit");
// const { pushRepo } = require("./controllers/push");
// const { pullRepo } = require("./controllers/pull");
// const { revertRepo } = require("./controllers/revert");

// dotenv.config();

// /* ================= CLI COMMANDS ================= */
// yargs(hideBin(process.argv))
//   .command("start", "Starts a new server", {}, startServer)
//   .command("init", "Initialise a new repository", {}, initRepo)
//   .command("add <file>", "Add file", {}, (argv) => addRepo(argv.file))
//   .command("commit <message>", "Commit", {}, (argv) => commitRepo(argv.message))
//   .command("push", "Push", {}, pushRepo)
//   .command("pull", "Pull", {}, pullRepo)
//   .command("revert <commitID>", "Revert", {}, (argv) =>
//     revertRepo(argv.commitID)
//   )
//   .demandCommand(1)
//   .help().argv;

// /* ================= SERVER ================= */
// function startServer() {
//   const app = express();
//   const port = process.env.PORT || 3000;

//   app.use(bodyParser.json());
//   app.use(express.json());
//   app.use(cors({ origin: "*" }));

//   /* ================= Mongo ================= */
//   mongoose
//     .connect(process.env.MONGODB_URI)
//     .then(() => console.log("MongoDB connected!"))
//     .catch((err) => console.error(err));

//   /* ================= MAIN ROUTER ================= */
//   // This includes userRouter, repoRouter, and issueRouter
//   app.use("/", mainRouter);

// // ✅ TEMPORARY DEBUG ROUTE - ADD THIS
// app.post("/repo/star", async (req, res) => {
//   console.log("⭐ STAR ROUTE HIT!");
//   console.log("Body:", req.body);
//   res.json({ message: "Star route working!" });
// });

//   /* ================= GIT ACTION APIs ================= */
//   // These endpoints are for CLI git-like operations (add, commit, push, revert)
//   // Using /git prefix to avoid conflicts with repo CRUD operations

//   app.post("/git/add", async (req, res) => {
//     try {
//       const { filePath } = req.body;
//       await addRepo(filePath);
//       res.json({ message: "File added to staging" });
//     } catch (err) {
//       console.error("Git add error:", err);
//       res.status(500).json({ error: "Add error" });
//     }
//   });

//   app.post("/git/commit", async (req, res) => {
//     try {
//       const { message } = req.body;
//       await commitRepo(message);
//       res.json({ message: "Commit created" });
//     } catch (err) {
//       console.error("Git commit error:", err);
//       res.status(500).json({ error: "Commit error" });
//     }
//   });

//   app.post("/git/push", async (req, res) => {
//     try {
//       await pushRepo();
//       res.json({ message: "Pushed to S3" });
//     } catch (err) {
//       console.error("Git push error:", err);
//       res.status(500).json({ error: "Push error" });
//     }
//   });

//   app.post("/git/revert", async (req, res) => {
//     try {
//       const { commitID } = req.body;
//       await revertRepo(commitID);
//       res.json({ message: "Reverted to commit" });
//     } catch (err) {
//       console.error("Git revert error:", err);
//       res.status(500).json({ error: "Revert error" });
//     }
//   });

//   /* ================= SOCKET.IO ================= */
//   const httpServer = http.createServer(app);
//   const io = new Server(httpServer, {
//     cors: { origin: "*" },
//   });

//   io.on("connection", (socket) => {
//     console.log("✅ User connected:", socket.id);

//     socket.on("joinRoom", (userID) => {
//       socket.join(userID);
//       console.log(`🚪 User ${socket.id} joined room ${userID}`);
//     });

//     socket.on("disconnect", () => {
//       console.log("❌ User disconnected:", socket.id);
//     });
//   });

//   httpServer.listen(port, () => {
//     console.log(`🚀 Server running on http://localhost:${port}`);
//   });
// }
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const http = require("http");
const { Server } = require("socket.io");
const mainRouter = require("./routes/main.router");

const yargs = require("yargs");
const { hideBin } = require("yargs/helpers");

const { initRepo } = require("./controllers/init");
const { addRepo } = require("./controllers/add");
const { commitRepo } = require("./controllers/commit");
const { pushRepo } = require("./controllers/push");
const { pullRepo } = require("./controllers/pull");
const { revertRepo } = require("./controllers/revert");

dotenv.config();

/* ================= CLI COMMANDS ================= */
yargs(hideBin(process.argv))
  .command("start", "Starts a new server", {}, startServer)
  .command("init", "Initialise a new repository", {}, initRepo)
  .command("add <file>", "Add file", {}, (argv) => addRepo(argv.file))
  .command("commit <message>", "Commit", {}, (argv) => commitRepo(argv.message))
  .command("push", "Push", {}, pushRepo)
  .command("pull", "Pull", {}, pullRepo)
  .command("revert <commitID>", "Revert", {}, (argv) =>
    revertRepo(argv.commitID)
  )
  .demandCommand(1)
  .help().argv;

/* ================= SERVER ================= */
function startServer() {
  const app = express();
  const port = process.env.PORT || 3000;

  app.use(bodyParser.json());
  app.use(express.json());
  app.use(cors({ origin: "*" }));

  /* ================= Mongo ================= */
  mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => console.log("MongoDB connected!"))
    .catch((err) => console.error(err));

  /* ================= SOCKET.IO SETUP ================= */
  const httpServer = http.createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: "*" },
  });

  // ✅ MAKE IO AVAILABLE TO ROUTES
  app.set("io", io);

  /* ================= MAIN ROUTER ================= */
  app.use("/", mainRouter);

  /* ================= GIT ACTION APIs ================= */
  app.post("/git/add", async (req, res) => {
    try {
      const { filePath } = req.body;
      await addRepo(filePath);
      res.json({ message: "File added to staging" });
    } catch (err) {
      console.error("Git add error:", err);
      res.status(500).json({ error: "Add error" });
    }
  });

  app.post("/git/commit", async (req, res) => {
    try {
      const { message } = req.body;
      await commitRepo(message);
      res.json({ message: "Commit created" });
    } catch (err) {
      console.error("Git commit error:", err);
      res.status(500).json({ error: "Commit error" });
    }
  });

  app.post("/git/push", async (req, res) => {
    try {
      await pushRepo();
      res.json({ message: "Pushed to S3" });
    } catch (err) {
      console.error("Git push error:", err);
      res.status(500).json({ error: "Push error" });
    }
  });

  app.post("/git/revert", async (req, res) => {
    try {
      const { commitID } = req.body;
      await revertRepo(commitID);
      res.json({ message: "Reverted to commit" });
    } catch (err) {
      console.error("Git revert error:", err);
      res.status(500).json({ error: "Revert error" });
    }
  });

  /* ================= SOCKET.IO ================= */
  io.on("connection", (socket) => {
    console.log("✅ User connected:", socket.id);

    socket.on("joinRoom", (userID) => {
      socket.join(userID);
      console.log(`🚪 User ${socket.id} joined room ${userID}`);
    });

    socket.on("disconnect", () => {
      console.log("❌ User disconnected:", socket.id);
    });
  });

  httpServer.listen(port, () => {
    console.log(`🚀 Server running on http://localhost:${port}`);
  });
}