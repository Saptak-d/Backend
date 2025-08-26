import express from "express"
 const router = express.Router();

import {registerUser, verifyUser , login ,getMe, logoutUser ,forgotPassword, resetPassword} from "../Controller/user.controller.js"
import isLoggedIn from "../middleware/auth.middleware.js";




 router.post("/register",registerUser)
 router.get("/verify/:token",verifyUser)
 router.post("/login",login)
 router.get("/me",isLoggedIn,getMe)
router.get("/logout",isLoggedIn,logoutUser)
router.post("/forgotPassword",forgotPassword);
router.post("/reset-password/:token",resetPassword);



 export default router;