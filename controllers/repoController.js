// const mongoose = require("mongoose");
// const Repository = require("../models/repoModel");
// const { MongoClient, ObjectId } = require("mongodb");
// require("dotenv").config();

// // ✅ Reusable MongoDB client
// let mongoClient = null;

// async function getMongoClient() {
//   if (!mongoClient) {
//     mongoClient = new MongoClient(process.env.MONGODB_URI);
//     await mongoClient.connect();
//   }
//   return mongoClient;
// }

// /* ================= CREATE REPO ================= */
// async function createRepository(req, res) {
//   try {
//     const { name, description, visibility, owner } = req.body;

//     console.log("CREATE BODY:", req.body);

//     if (!name) {
//       return res.status(400).json({ error: "Repo name required" });
//     }

//     if (!owner) {
//       return res.status(400).json({ error: "Owner missing" });
//     }

//     const newRepository = new Repository({
//       name,
//       description,
//       visibility,
//       owner,
//       content: [],
//       issues: [],
//       stars: [],
//     });

//     const savedRepo = await newRepository.save();

//     console.log("SAVED REPO:", savedRepo);

//     res.status(201).json({
//       message: "Repository created!",
//       repositoryID: savedRepo._id,
//     });

//   } catch (err) {
//     console.error("CREATE REPO ERROR:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// }

// /* ================= GET ALL ================= */
// async function getAllRepositories(req, res) {
//   try {
//     const repositories = await Repository.find({})
//       .populate("owner")
//       .populate("issues");

//     res.json(repositories);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Server error" });
//   }
// }

// /* ================= GET BY ID ================= */
// async function fetchRepositoryById(req, res) {
//   const { id } = req.params;

//   try {
//     const repository = await Repository.findById(id);

//     if (!repository) {
//       return res.status(404).json({ error: "Repo not found" });
//     }

//     res.json(repository);
//   } catch (err) {
//     console.error("FETCH REPO ERROR:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// }

// /* ================= USER REPOS ================= */
// async function fetchRepositoriesForCurrentUser(req, res) {
//   const { userID } = req.params;

//   try {
//     const repositories = await Repository.find({ owner: userID });
//     res.json({ repositories });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Server error" });
//   }
// }

// /* ================= UPDATE ================= */
// async function updateRepositoryById(req, res) {
//   const { id } = req.params;
//   const { content, description } = req.body;

//   try {
//     const repository = await Repository.findById(id);
//     if (!repository) {
//       return res.status(404).json({ error: "Repository not found" });
//     }

//     if (content) repository.content.push(content);
//     if (description) repository.description = description;

//     const updatedRepository = await repository.save();

//     res.json({
//       message: "Repository updated",
//       repository: updatedRepository,
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Server error" });
//   }
// }

// /* ================= DELETE ================= */
// async function deleteRepositoryById(req, res) {
//   const { id } = req.params;

//   try {
//     const repository = await Repository.findByIdAndDelete(id);
//     if (!repository) {
//       return res.status(404).json({ error: "Repository not found" });
//     }

//     res.json({ message: "Repository deleted" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Server error" });
//   }
// }

// /* ================= STAR SYSTEM ================= */
// async function toggleStarRepo(req, res) {
//   console.log("⭐⭐⭐ STAR FUNCTION CALLED!");
//   console.log("Body:", req.body);
  
//   const { repoId, userId } = req.body;

//   try {
//     // Use Mongoose for repo
//     const repo = await Repository.findById(repoId);
    
//     // ✅ Use native MongoDB driver for user
//     const client = await getMongoClient();
//     const db = client.db("githubclone");
//     const usersCollection = db.collection("users");
    
//     const user = await usersCollection.findOne({ 
//       _id: new ObjectId(userId) 
//     });

//     console.log("Repo found:", repo ? "YES" : "NO");
//     console.log("User found:", user ? "YES" : "NO");

//     if (!repo || !user) {
//       console.log("❌ Repo or user not found");
//       return res.status(404).json({ error: "Repo or user not found" });
//     }

//     const alreadyStarred = repo.stars.some(
//       (id) => id.toString() === userId
//     );

//     console.log("Already starred:", alreadyStarred);

//     if (alreadyStarred) {
//       // Unstar
//       repo.stars.pull(userId);
//       await usersCollection.updateOne(
//         { _id: new ObjectId(userId) },
//         { $pull: { starRepos: new ObjectId(repoId) } }
//       );
//       console.log("🔽 Unstarring...");
//     } else {
//       // Star
//       repo.stars.push(userId);
//       await usersCollection.updateOne(
//         { _id: new ObjectId(userId) },
//         { $addToSet: { starRepos: new ObjectId(repoId) } }
//       );
//       console.log("🔼 Starring...");
//     }

//     await repo.save();

//     const response = {
//       starred: !alreadyStarred,
//       count: repo.stars.length,
//     };

//     console.log("✅ Sending response:", response);
//     res.json(response);
    
//   } catch (err) {
//     console.error("❌ Star error:", err);
//     res.status(500).json({ error: "Star error" });
//   }
// }

// module.exports = {
//   createRepository,
//   getAllRepositories,
//   fetchRepositoryById,
//   fetchRepositoriesForCurrentUser,
//   updateRepositoryById,
//   deleteRepositoryById,
//   toggleStarRepo,
// };

const mongoose = require("mongoose");
const Repository = require("../models/repoModel");
const { MongoClient, ObjectId } = require("mongodb");
require("dotenv").config();
const Notification = require("../models/notificationModel"); // ✅ NEW LINE

// ✅ Reusable MongoDB client (ORIGINAL CODE - KEPT AS IS)
let mongoClient = null;

async function getMongoClient() {
  if (!mongoClient) {
    mongoClient = new MongoClient(process.env.MONGODB_URI);
    await mongoClient.connect();
  }
  return mongoClient;
}

/* ================= HELPER: SEND NOTIFICATION ================= */
async function sendNotification(io, recipientId, notification) {
  try {
    // Save to database
    const newNotification = new Notification(notification);
    await newNotification.save();

    // Send via Socket.IO in real-time
    if (io) {
      io.to(recipientId).emit("newNotification", newNotification);
      console.log(`📩 Notification sent to user ${recipientId}`);
    }
  } catch (err) {
    console.error("Error sending notification:", err);
  }
}

/* ================= CREATE REPO ================= */
async function createRepository(req, res) {
  try {
    const { name, description, visibility, owner } = req.body;

    console.log("CREATE BODY:", req.body);

    if (!name) {
      return res.status(400).json({ error: "Repo name required" });
    }

    if (!owner) {
      return res.status(400).json({ error: "Owner missing" });
    }

    const newRepository = new Repository({
      name,
      description,
      visibility,
      owner,
      content: [],
      issues: [],
      stars: [],
    });

    const savedRepo = await newRepository.save();

    console.log("SAVED REPO:", savedRepo);
// ✅ SEND NOTIFICATIONS TO FOLLOWERS
const client = await getMongoClient();
const db = client.db("githubclone");
const usersCollection = db.collection("users");

const ownerUser = await usersCollection.findOne({
  _id: new ObjectId(owner),
});

if (ownerUser && ownerUser.followers && ownerUser.followers.length > 0) {
  const io = req.app.get("io");

  for (const followerId of ownerUser.followers) {
    await sendNotification(io, followerId, {
      recipient: followerId,
      sender: owner,
      senderUsername: ownerUser.username,
      type: "repo_created",
      repoId: savedRepo._id,
      repoName: name,
      message: `${ownerUser.username} created a new repository "${name}"`,
    });
  }
}
    res.status(201).json({
      message: "Repository created!",
      repositoryID: savedRepo._id,
    });

  } catch (err) {
    console.error("CREATE REPO ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
}

/* ================= GET ALL ================= */
async function getAllRepositories(req, res) {
  try {
    const repositories = await Repository.find({})
      .populate("owner")
      .populate("issues");

    res.json(repositories);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
}

/* ================= GET BY ID ================= */
async function fetchRepositoryById(req, res) {
  const { id } = req.params;

  try {
    const repository = await Repository.findById(id);

    if (!repository) {
      return res.status(404).json({ error: "Repo not found" });
    }

    res.json(repository);
  } catch (err) {
    console.error("FETCH REPO ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
}

/* ================= USER REPOS ================= */
async function fetchRepositoriesForCurrentUser(req, res) {
  const { userID } = req.params;

  try {
    const repositories = await Repository.find({ owner: userID });
    res.json({ repositories });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
}

/* ================= UPDATE ================= */
async function updateRepositoryById(req, res) {
  const { id } = req.params;
  const { content, description,commitMessage } = req.body;

  try {
    const repository = await Repository.findById(id);
    if (!repository) {
      return res.status(404).json({ error: "Repository not found" });
    }

    if (content) repository.content.push(content);
    if (description) repository.description = description;

    const updatedRepository = await repository.save();
    // ✅ SEND PUSH/COMMIT NOTIFICATIONS TO FOLLOWERS
if (commitMessage) {
  const client = await getMongoClient();
  const db = client.db("githubclone");
  const usersCollection = db.collection("users");

  const ownerUser = await usersCollection.findOne({
    _id: new ObjectId(repository.owner),
  });

  if (ownerUser && ownerUser.followers && ownerUser.followers.length > 0) {
    const io = req.app.get("io");

    for (const followerId of ownerUser.followers) {
      await sendNotification(io, followerId, {
        recipient: followerId,
        sender: repository.owner.toString(),
        senderUsername: ownerUser.username,
        type: "commit_pushed",
        repoId: repository._id,
        repoName: repository.name,
        message: `${ownerUser.username} pushed new commits to "${repository.name}"`,
      });
    }
  }
}
    res.json({
      message: "Repository updated",
      repository: updatedRepository,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
}

/* ================= DELETE ================= */
async function deleteRepositoryById(req, res) {
  const { id } = req.params;

  try {
    const repository = await Repository.findByIdAndDelete(id);
    if (!repository) {
      return res.status(404).json({ error: "Repository not found" });
    }

    res.json({ message: "Repository deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
}

/* ================= STAR SYSTEM ================= */
async function toggleStarRepo(req, res) {
  console.log("⭐⭐⭐ STAR FUNCTION CALLED!");
  console.log("Body:", req.body);
  
  const { repoId, userId } = req.body;

  try {
    // Use Mongoose for repo
    const repo = await Repository.findById(repoId);
    
    // ✅ Use native MongoDB driver for user (ORIGINAL CODE - KEPT AS IS)
    const client = await getMongoClient();
    const db = client.db("githubclone");
    const usersCollection = db.collection("users");
    
    const user = await usersCollection.findOne({ 
      _id: new ObjectId(userId) 
    });

    console.log("Repo found:", repo ? "YES" : "NO");
    console.log("User found:", user ? "YES" : "NO");

    if (!repo || !user) {
      console.log("❌ Repo or user not found");
      return res.status(404).json({ error: "Repo or user not found" });
    }

    const alreadyStarred = repo.stars.some(
      (id) => id.toString() === userId
    );

    console.log("Already starred:", alreadyStarred);

    if (alreadyStarred) {
      // Unstar
      repo.stars.pull(userId);
      await usersCollection.updateOne(
        { _id: new ObjectId(userId) },
        { $pull: { starRepos: new ObjectId(repoId) } }
      );
      console.log("🔽 Unstarring...");
    } else {
      // Star
      repo.stars.push(userId);
      await usersCollection.updateOne(
        { _id: new ObjectId(userId) },
        { $addToSet: { starRepos: new ObjectId(repoId) } }
      );
      console.log("🔼 Starring...");
      //send notification to repo owner
      const repoOwnerId = repo.owner.toString();
      if (repoOwnerId !== userId) {
        const io = req.app.get("io");
        await sendNotification(io, repoOwnerId, {
          recipient: repoOwnerId,
          sender: userId,
          senderUsername: user.username,
          type: "star",
          repoId: repo._id,
          repoName: repo.name,
          message: `${user.username} starred your repository "${repo.name}"`,
        });
      }
    }

    await repo.save();

    const response = {
      starred: !alreadyStarred,
      count: repo.stars.length,
    };

    console.log("✅ Sending response:", response);
    res.json(response);
    
  } catch (err) {
    console.error("❌ Star error:", err);
    res.status(500).json({ error: "Star error" });
  }
}

module.exports = {
  createRepository,
  getAllRepositories,
  fetchRepositoryById,
  fetchRepositoriesForCurrentUser,
  updateRepositoryById,
  deleteRepositoryById,
  toggleStarRepo,
  sendNotification, // ✅ NEW EXPORT
};