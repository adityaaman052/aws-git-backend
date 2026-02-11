// const jwt = require("jsonwebtoken");
// const bcrypt = require("bcryptjs");
// const { MongoClient } = require("mongodb");
// const dotenv = require("dotenv");
// const ObjectId = require("mongodb").ObjectId;

// dotenv.config();

// const uri = process.env.MONGODB_URI;
// let client;

// // connect to mongo once
// async function connectClient() {
//   if (!client) {
//     client = new MongoClient(uri);
//     await client.connect();
//     console.log("MongoDB connected");
//   }
// }

// //
// // ================= SIGNUP =================
// //
// async function signup(req, res) {
//   const { username, password, email } = req.body;

//   try {
//     await connectClient();
//     const db = client.db("githubclone");
//     const usersCollection = db.collection("users");

//     // check existing user
//     const user = await usersCollection.findOne({ username });
//     if (user) {
//       return res.status(400).json({ message: "User already exists!" });
//     }

//     // hash password
//     const salt = await bcrypt.genSalt(10);
//     const hashedPassword = await bcrypt.hash(password, salt);

//     const newUser = {
//       username,
//       password: hashedPassword,
//       email,
//       repositories: [],
//       followedUsers: [],
//       followers:[],
//       starRepos: [],
//     };

//     const result = await usersCollection.insertOne(newUser);

//     // 🔥 FIXED HERE
//     const token = jwt.sign(
//       { id: result.insertedId },
//       process.env.JWT_SECRET_KEY,
//       { expiresIn: "1h" }
//     );

//     res.json({ token, userId: result.insertedId });
//   } catch (err) {
//     console.error("Error during signup:", err);
//     res.status(500).send("Server error");
//   }
// }

// //
// // ================= LOGIN =================
// //
// async function login(req, res) {
//   const { email, password } = req.body;

//   try {
//     await connectClient();
//     const db = client.db("githubclone");
//     const usersCollection = db.collection("users");

//     const user = await usersCollection.findOne({ email });
//     if (!user) {
//       return res.status(400).json({ message: "Invalid credentials!" });
//     }

//     const isMatch = await bcrypt.compare(password, user.password);
//     if (!isMatch) {
//       return res.status(400).json({ message: "Invalid credentials!" });
//     }

//     const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET_KEY, {
//       expiresIn: "1h",
//     });

//     res.json({ token, userId: user._id });
//   } catch (err) {
//     console.error("Error during login:", err);
//     res.status(500).send("Server error!");
//   }
// }

// //
// // ================= GET ALL USERS =================
// //
// async function getAllUsers(req, res) {
//   try {
//     await connectClient();
//     const db = client.db("githubclone");
//     const usersCollection = db.collection("users");

//     const users = await usersCollection.find({}).toArray();
//     res.json(users);
//   } catch (err) {
//     console.error("Error fetching users:", err);
//     res.status(500).send("Server error!");
//   }
// }

// //
// // ================= GET USER PROFILE =================
// //
// async function getUserProfile(req, res) {
//   const currentID = req.params.id;

//   try {
//     await connectClient();
//     const db = client.db("githubclone");
//     const usersCollection = db.collection("users");

//     const user = await usersCollection.findOne({
//       _id: new ObjectId(currentID),
//     });

//     if (!user) {
//       return res.status(404).json({ message: "User not found!" });
//     }

//     res.send(user);
//   } catch (err) {
//     console.error("Error fetching profile:", err);
//     res.status(500).send("Server error!");
//   }
// }

// //
// // ================= UPDATE PROFILE =================
// //
// async function updateUserProfile(req, res) {
//   const currentID = req.params.id;
//   const { email, password } = req.body;

//   try {
//     await connectClient();
//     const db = client.db("githubclone");
//     const usersCollection = db.collection("users");

//     let updateFields = { email };

//     if (password) {
//       const salt = await bcrypt.genSalt(10);
//       const hashedPassword = await bcrypt.hash(password, salt);
//       updateFields.password = hashedPassword;
//     }

//     const result = await usersCollection.findOneAndUpdate(
//       { _id: new ObjectId(currentID) },
//       { $set: updateFields },
//       { returnDocument: "after" }
//     );

//     if (!result.value) {
//       return res.status(404).json({ message: "User not found!" });
//     }

//     res.send(result.value);
//   } catch (err) {
//     console.error("Error updating user:", err);
//     res.status(500).send("Server error!");
//   }
// }

// //
// // ================= DELETE PROFILE =================
// //
// async function deleteUserProfile(req, res) {
//   const currentID = req.params.id;

//   try {
//     await connectClient();
//     const db = client.db("githubclone");
//     const usersCollection = db.collection("users");

//     const result = await usersCollection.deleteOne({
//       _id: new ObjectId(currentID),
//     });

//     // 🔥 FIXED HERE
//     if (result.deletedCount === 0) {
//       return res.status(404).json({ message: "User not found!" });
//     }

//     res.json({ message: "User Profile Deleted!" });
//   } catch (err) {
//     console.error("Error deleting user:", err);
//     res.status(500).send("Server error!");
//   }
// }
// async function searchUsers(req, res) {
//   const { username } = req.query;

//   try {
//     await connectClient();
//     const db = client.db("githubclone");
//     const usersCollection = db.collection("users");

//     const users = await usersCollection
//       .find({ username: { $regex: username, $options: "i" } })
//       .toArray();

//     res.json(users);
//   } catch (err) {
//     console.error(err);
//     res.status(500).send("Server error");
//   }
// }
// async function followUser(req, res) {
//   const { currentUserId, targetUserId } = req.body;

//   try {
//     await connectClient();
//     const db = client.db("githubclone");
//     const users = db.collection("users");

//     if (currentUserId === targetUserId) {
//       return res.status(400).send("Cannot follow yourself");
//     }

//     await users.updateOne(
//       { _id: new ObjectId(currentUserId) },
//       { $addToSet: { followedUsers: targetUserId } }   // store string
//     );

//     await users.updateOne(
//       { _id: new ObjectId(targetUserId) },
//       { $addToSet: { followers: currentUserId } }      // store string
//     );

//     res.json({ following: true });
//   } catch (err) {
//     console.error(err);
//     res.status(500).send("Follow error");
//   }
// }

// async function unfollowUser(req, res) {
//   const { currentUserId, targetUserId } = req.body;

//   try {
//     await connectClient();
//     const db = client.db("githubclone");
//     const users = db.collection("users");

//     await users.updateOne(
//       { _id: new ObjectId(currentUserId) },
//       { $pull: { followedUsers: targetUserId } }
//     );

//     await users.updateOne(
//       { _id: new ObjectId(targetUserId) },
//       { $pull: { followers: currentUserId } }
//     );

//     res.json({ following: false });
//   } catch (err) {
//     console.error(err);
//     res.status(500).send("Unfollow error");
//   }
// }

// async function getUserListByIds(req, res) {
//   const { ids } = req.body;

//   try {
//     await connectClient();
//     const db = client.db("githubclone");
//     const users = db.collection("users");

//     const objectIds = ids.map((id) => new ObjectId(id));

//     const result = await users
//       .find({ _id: { $in: objectIds } })
//       .toArray();

//     res.json(result);
//   } catch (err) {
//     console.error(err);
//     res.status(500).send("Error");
//   }
// }





// module.exports = {
//   signup,
//   login,
//   getAllUsers,
//   getUserProfile,
//   updateUserProfile,
//   deleteUserProfile,
//   searchUsers,
//   followUser,
//   unfollowUser,
//   getUserListByIds,
// };
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { MongoClient } = require("mongodb");
const dotenv = require("dotenv");
const ObjectId = require("mongodb").ObjectId;

dotenv.config();

const uri = process.env.MONGODB_URI;
let client;

// connect to mongo once
async function connectClient() {
  if (!client) {
    client = new MongoClient(uri);
    await client.connect();
    console.log("MongoDB connected");
  }
}

//
// ================= SIGNUP =================
//
async function signup(req, res) {
  const { username, password, email } = req.body;

  try {
    await connectClient();
    const db = client.db("githubclone");
    const usersCollection = db.collection("users");

    // check existing user
    const user = await usersCollection.findOne({ username });
    if (user) {
      return res.status(400).json({ message: "User already exists!" });
    }

    // hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = {
      username,
      password: hashedPassword,
      email,
      repositories: [],
      followedUsers: [],
      followers:[],
      starRepos: [],
    };

    const result = await usersCollection.insertOne(newUser);

    const token = jwt.sign(
      { id: result.insertedId },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1h" }
    );

    res.json({ token, userId: result.insertedId });
  } catch (err) {
    console.error("Error during signup:", err);
    res.status(500).send("Server error");
  }
}

//
// ================= LOGIN =================
//
async function login(req, res) {
  const { email, password } = req.body;

  try {
    await connectClient();
    const db = client.db("githubclone");
    const usersCollection = db.collection("users");

    const user = await usersCollection.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials!" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials!" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET_KEY, {
      expiresIn: "1h",
    });

    res.json({ token, userId: user._id });
  } catch (err) {
    console.error("Error during login:", err);
    res.status(500).send("Server error!");
  }
}

//
// ================= GET ALL USERS =================
//
async function getAllUsers(req, res) {
  try {
    await connectClient();
    const db = client.db("githubclone");
    const usersCollection = db.collection("users");

    const users = await usersCollection.find({}).toArray();
    res.json(users);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).send("Server error!");
  }
}

//
// ================= GET USER PROFILE =================
//
async function getUserProfile(req, res) {
  const currentID = req.params.id;

  try {
    await connectClient();
    const db = client.db("githubclone");
    const usersCollection = db.collection("users");

    const user = await usersCollection.findOne({
      _id: new ObjectId(currentID),
    });

    if (!user) {
      return res.status(404).json({ message: "User not found!" });
    }

    res.send(user);
  } catch (err) {
    console.error("Error fetching profile:", err);
    res.status(500).send("Server error!");
  }
}

//
// ================= UPDATE PROFILE =================
//
async function updateUserProfile(req, res) {
  const currentID = req.params.id;
  const { email, password } = req.body;

  try {
    await connectClient();
    const db = client.db("githubclone");
    const usersCollection = db.collection("users");

    let updateFields = { email };

    if (password) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      updateFields.password = hashedPassword;
    }

    const result = await usersCollection.findOneAndUpdate(
      { _id: new ObjectId(currentID) },
      { $set: updateFields },
      { returnDocument: "after" }
    );

    if (!result.value) {
      return res.status(404).json({ message: "User not found!" });
    }

    res.send(result.value);
  } catch (err) {
    console.error("Error updating user:", err);
    res.status(500).send("Server error!");
  }
}

//
// ================= DELETE PROFILE =================
//
async function deleteUserProfile(req, res) {
  const currentID = req.params.id;

  try {
    await connectClient();
    const db = client.db("githubclone");
    const usersCollection = db.collection("users");

    const result = await usersCollection.deleteOne({
      _id: new ObjectId(currentID),
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "User not found!" });
    }

    res.json({ message: "User Profile Deleted!" });
  } catch (err) {
    console.error("Error deleting user:", err);
    res.status(500).send("Server error!");
  }
}

async function searchUsers(req, res) {
  const { username } = req.query;

  try {
    await connectClient();
    const db = client.db("githubclone");
    const usersCollection = db.collection("users");

    const users = await usersCollection
      .find({ username: { $regex: username, $options: "i" } })
      .toArray();

    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
}

async function followUser(req, res) {
  const { currentUserId, targetUserId } = req.body;

  try {
    await connectClient();
    const db = client.db("githubclone");
    const users = db.collection("users");

    if (currentUserId === targetUserId) {
      return res.status(400).send("Cannot follow yourself");
    }

    await users.updateOne(
      { _id: new ObjectId(currentUserId) },
      { $addToSet: { followedUsers: targetUserId } }
    );

    await users.updateOne(
      { _id: new ObjectId(targetUserId) },
      { $addToSet: { followers: currentUserId } }
    );

    res.json({ following: true });
  } catch (err) {
    console.error(err);
    res.status(500).send("Follow error");
  }
}

async function unfollowUser(req, res) {
  const { currentUserId, targetUserId } = req.body;

  try {
    await connectClient();
    const db = client.db("githubclone");
    const users = db.collection("users");

    await users.updateOne(
      { _id: new ObjectId(currentUserId) },
      { $pull: { followedUsers: targetUserId } }
    );

    await users.updateOne(
      { _id: new ObjectId(targetUserId) },
      { $pull: { followers: currentUserId } }
    );

    res.json({ following: false });
  } catch (err) {
    console.error(err);
    res.status(500).send("Unfollow error");
  }
}

async function getUserListByIds(req, res) {
  const { ids } = req.body;

  try {
    await connectClient();
    const db = client.db("githubclone");
    const users = db.collection("users");

    const objectIds = ids.map((id) => new ObjectId(id));

    const result = await users
      .find({ _id: { $in: objectIds } })
      .toArray();

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error");
  }
}

module.exports = {
  signup,
  login,
  getAllUsers,
  getUserProfile,
  updateUserProfile,
  deleteUserProfile,
  searchUsers,
  followUser,
  unfollowUser,
  getUserListByIds,
};