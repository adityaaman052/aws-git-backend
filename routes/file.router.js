const express = require("express");
const fileController = require("../controllers/fileController");

const fileRouter = express.Router();

// Get all files in repository (all commits)
fileRouter.get("/repo/:id/files", fileController.getRepositoryFiles);

// Get specific file content
fileRouter.get("/repo/:id/file", fileController.getFileContent);

// Get latest commit files (most common use case)
fileRouter.get("/repo/:id/latest", fileController.getLatestCommitFiles);

module.exports = fileRouter;