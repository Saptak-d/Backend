import mongoose from "mongoose";
import bcrypt from "bcryptjs";
 const userSchem = new mongoose.Schema({
    name: String,
    email: String,
    password: String, 
    role :{
        type : String,
        enum: ["user","admin"],
        default : "user"
    },
    isVerified :{
        type :Boolean,
        default : false
    },
    verficationToken:{
        type: String
    },
    resetPasswordToken: {
        type: String
    },
    restpasswordExpires:{
        type: Date,
    },
 },{
    timestamps: true
 });

 userSchem.pre("save", async function (next) {
     if(this.isModified("password")){
        this.password = await bcrypt.hash(this.password,10)
     }
    next()
 })

  const User = mongoose.model("User",userSchem);

  export default User;
 