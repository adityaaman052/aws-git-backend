const express = require("express");
const userController = require("../controllers/userController");

const userRouter = express.Router();

userRouter.get("/allUsers", userController.getAllUsers);
userRouter.post("/signup", userController.signup);
userRouter.post("/login", userController.login);
userRouter.get("/userProfile/:id", userController.getUserProfile);
userRouter.put("/updateProfile/:id", userController.updateUserProfile);
userRouter.delete("/deleteProfile/:id", userController.deleteUserProfile);
userRouter.get("/users/search", userController.searchUsers);
userRouter.post("/follow", userController.followUser);
userRouter.post("/unfollow", userController.unfollowUser);
userRouter.post("/users/byIds", userController.getUserListByIds);





module.exports = userRouter;
