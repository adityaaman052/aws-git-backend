const { s3, S3_BUCKET } = require("../config/aws-config");
const Repository = require("../models/repoModel");

/* ================= GET REPOSITORY FILE TREE ================= */
async function getRepositoryFiles(req, res) {
  const { id } = req.params;

  try {
    // Verify repo exists
    const repo = await Repository.findById(id);
    if (!repo) {
      return res.status(404).json({ error: "Repository not found" });
    }

    // List all files in S3 for this repo
    const params = {
      Bucket: S3_BUCKET,
      Prefix: `commits/`, // All commits are stored here
    };

    const data = await s3.listObjectsV2(params).promise();

    if (!data.Contents || data.Contents.length === 0) {
      return res.json({ files: [], message: "No files found" });
    }

    // Build file tree structure
    const fileTree = buildFileTree(data.Contents);

    res.json({
      repository: repo.name,
      files: fileTree,
    });
  } catch (err) {
    console.error("Error fetching files:", err);
    res.status(500).json({ error: "Failed to fetch files" });
  }
}

/* ================= GET FILE CONTENT FROM S3 ================= */
async function getFileContent(req, res) {
  const { id } = req.params;
  const { filePath } = req.query; // e.g., "commits/uuid/myfile.js"

  try {
    // Verify repo exists
    const repo = await Repository.findById(id);
    if (!repo) {
      return res.status(404).json({ error: "Repository not found" });
    }

    const params = {
      Bucket: S3_BUCKET,
      Key: filePath,
    };

    const fileData = await s3.getObject(params).promise();

    // Detect file type
    const fileName = filePath.split("/").pop();
    const extension = fileName.split(".").pop();

    res.json({
      fileName,
      extension,
      content: fileData.Body.toString("utf-8"),
      size: fileData.ContentLength,
    });
  } catch (err) {
    console.error("Error fetching file content:", err);
    
    if (err.code === "NoSuchKey") {
      return res.status(404).json({ error: "File not found" });
    }
    
    res.status(500).json({ error: "Failed to fetch file content" });
  }
}

/* ================= GET LATEST COMMIT FILES ================= */
async function getLatestCommitFiles(req, res) {
  const { id } = req.params;

  try {
    const repo = await Repository.findById(id);
    if (!repo) {
      return res.status(404).json({ error: "Repository not found" });
    }

    // List all commits
    const params = {
      Bucket: S3_BUCKET,
      Prefix: "commits/",
      Delimiter: "/",
    };

    const data = await s3.listObjectsV2(params).promise();

    if (!data.CommonPrefixes || data.CommonPrefixes.length === 0) {
      return res.json({ files: [], message: "No commits found" });
    }

    // Get the latest commit folder (last one alphabetically by UUID)
    const commitFolders = data.CommonPrefixes.map((p) => p.Prefix);
    const latestCommitFolder = commitFolders[commitFolders.length - 1];

    // Get files in latest commit
    const filesParams = {
      Bucket: S3_BUCKET,
      Prefix: latestCommitFolder,
    };

    const filesData = await s3.listObjectsV2(filesParams).promise();

    const files = filesData.Contents.filter(
      (file) => !file.Key.endsWith("/") && !file.Key.includes("commit.json")
    ).map((file) => ({
      name: file.Key.split("/").pop(),
      path: file.Key,
      size: file.Size,
      lastModified: file.LastModified,
    }));

    res.json({
      commitId: latestCommitFolder.split("/")[1],
      files,
    });
  } catch (err) {
    console.error("Error fetching latest commit:", err);
    res.status(500).json({ error: "Failed to fetch latest commit files" });
  }
}

/* ================= HELPER: BUILD FILE TREE ================= */
function buildFileTree(s3Objects) {
  const tree = {};

  s3Objects.forEach((obj) => {
    const parts = obj.Key.split("/");
    
    // Skip directories and commit.json
    if (obj.Key.endsWith("/") || obj.Key.includes("commit.json")) {
      return;
    }

    // commits/uuid/filename.js
    if (parts.length >= 3) {
      const commitId = parts[1];
      const fileName = parts[2];

      if (!tree[commitId]) {
        tree[commitId] = [];
      }

      tree[commitId].push({
        name: fileName,
        path: obj.Key,
        size: obj.Size,
        lastModified: obj.LastModified,
      });
    }
  });

  // Convert to array format
  const commits = Object.keys(tree).map((commitId) => ({
    commitId,
    files: tree[commitId],
  }));

  return commits;
}

module.exports = {
  getRepositoryFiles,
  getFileContent,
  getLatestCommitFiles,
};