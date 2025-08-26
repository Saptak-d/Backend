
import User from "../model/user.model.js";
import cryto from "crypto"
import  nodemailer from "nodemailer"
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken"
import { Suspense, use } from "react";




const registerUser = async (req,res) =>{
   //get data
   //validate 
   //check  if user alredy exist 
   // create a user in db
   //create a varificarton token 
   //save toke in DB
   //send token as email to user 
   // send success to usedr
   
    const {name ,email , password} = req.body
     if(!name || !email || !password){
        return res.status(400).json(
            {
            meessage : "ALL fileds are reuired"
        }
    )
     }
 try{
       const existingUser =  await User.findOne({email})
        if(existingUser){
            return res.status(400).json({
                message : "user alredy exist"
            })
        }
        const user =  await User.create({
            name,
            email,
            password
        });
        console.log("✅ registerUser called");

        console.log(user);

        if(!user){
              return res.status(400).json({
                message : "user not registerd"
            })
        }
       const token = cryto.randomBytes(32).toString("hex");
       console.log(token);
       user.verficationToken = token;
       await user.save();
       //send email
       
const transporter = nodemailer.createTransport({
  host: process.env.MAILTRAP_HOST,
  port:  process.env.MAILTRAP_PORT,
  secure: false, // true for 465, false for other ports
  auth: {
    user:  process.env.MAILTRAP_USER,
    pass: process.env.MAILTRAP_Password,
  },
});

const  MailOptions =  {
      from: process.env.MAILTRAP_SENDEREMAIL,
    to: user.email,
    subject: "verofy your email ",
    text: `plese follow the link below
    ${process.env.BASE_URL}/api/v1/users/verify/${token}   
    `
}
   await transporter.sendMail(MailOptions);
    
   res.status(201).json({
    messaga :"user register regester successfully",
    success : true,
   })
 }
catch(err){
     res.status(400).json({
    messaga :"user not register ",
    err: err.messaga,
    uccess : false,
})
}
}

const verifyUser = async (req,res) =>{

  //get token
  //validate token
  // find the user based on token 
   // if not
   // set isverified to true 
   //remove verification token 
   // save return response
  

  const {token} = req.params;
  console.log(token);
    if(!token){
      return res.status(401).json({
        messaga : "Invalid token 1"
      })
    }
    const user = await User.findOne({verficationToken: token });
     if(!user){
      return res.status(401).json({
        messaga : "Invalid token 2"
      })
    }

    user.isVerified = true;
    user.verficationToken = undefined;
    await user.save();
    res.status(200).json({
      messaga :"you are varivied "
    })
}


const login = async(req,res)=>{

 const  { email , password } = req.body;


 if(!email || !password){
  return res.status(400).json({
    messaga: "all fileds arfe required"
  })
 };
 try{
       const user =  await User.findOne({email});

       if(!user){
        return res.status(400).json({
    messaga: "invalid email or password 1"
  })
 }
const isMatch = await bcrypt.compare(String(password), user.password);
    console.log(isMatch)
    if(!isMatch){
        return res.status(400).json({
    messaga: "invalid email or password 2"
  })
    }
    //
    if(user.isVerified === false){
          return res.status(400).json({
    messaga: "veryfy your email"
  })
    }


 const token = jwt.sign({id : user._id ,role : user.role},
  process.env.JWT_SECRET, {
    expiresIn: '24h'
  }
 )
 const cookieOptions = {
  httpOnly:true,
  secure : true,
  maxAge : 24*60*60*1000,

 }
 res.cookie("token",token,cookieOptions)
 res.status(200).json({
  messaga : "login successful",
  token,
  user : {
    id : user._id,
    name : user.name,

  }
 })

 }catch(err){
    return res.status(400).json({
    messaga: "invalid email or password  100",
        error: err.message,
    
  })


 }
}

const getMe = async (req,res)=>{
   try{
   
      const user = await  User.findById(req.user.id).select('-password')
      if(!user){
        return res.status(400).json({
          success : false,
          messaga : "User not find",
        })
      }
      res.status(200).json({
        success : true,
        user
      })
 
   }catch(err){
       return res.status(400).json({
    messaga: "Something went wrong ",
        error: err.message,
    
  })

   }
}


const logoutUser = async (req,res)=>{
   try{
    res.cookie('token', '',{})
     res.status(200).json({
      success :true,
      messaga : "logged out success fully "
     })

   }catch(err){
    
      return res.status(400).json({
    messaga: "Something went wrong ",
        error: err.message,
    
  })
   }
}


const forgotPassword = async (req,res)=>{
   try{
     //get email
     const {email} = req.body;
     console.log(email);

     const user = await User.findOne({email});
     console.log(user)
     if(!user){
      res.status(400).json(
        {
          success : false ,
          messaga :"user not found",
        }
      )
     }
    //reset token  + reset expiry => Dste.now() + 10 * 60 * 1000 => user.save()

    const resetToken = cryto.randomBytes(32).toString("hex");

      // hash + save token with expiry
    const hashedToken = cryto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");
      user.resetPasswordToken = hashedToken ;
      user.restpasswordExpires = Date.now() + 10 * 60 * 1000;// 10 minutes
      await user.save();
      // create reset URL
      const resetURL = `${process.env.BASE_URL}/api/v1/users/reset-password/${resetToken}`

    //sned email => design URL

     const transporter = nodemailer.createTransport({
      host : process.env.MAILTRAP_HOST,
      port : process.env.MAILTRAP_PORT,
      auth : {
        user : process.env.MAILTRAP_USER,
        pass:process.env.MAILTRAP_PASSWORD,
      },
     });

     const mailOption = {
      from : process.env.MAILTRAP_SENDEREMAIL,
      to : user.email,
      subject: "password Reset rquest",
      text: `plese click link below to reset your password \n\n ${resetURL} \n\nThis link is valid for 10 minutes. `
     };
     await transporter.sendMail(mailOption);
     res.status(200).json({
      success: true,
      messaga: "Password reset link sent to your email",
    });

    

   }catch(err){
       return res.status(400).json({
    messaga: "Something went wrong ",
        error: err.message,
    
  })
   }
}

const resetPassword = async (req,res)=>{ 
   try{ 
    // collect token from params 
    //password  from body
    const {token}  = req.params;
    const {password} = req.body
    if(!token || !password){
      return res.status(400).json({
        success:false,
        messaga : "Token and password are required"
      });
    }
      const hashedToken = cryto
      .createHash("sha256")
      .update(token)
      .digest("hex");


    const user  = await  User.findOne({
        resetPasswordToken : hashedToken,
        restpasswordExpires : {$gt : Date.now()}
      });
        if(!user){
       return  res.status(404).json({
            success : false ,
            messaga : "user not found ",
          });
        }
        // set password in user 
         const salt = await bcrypt.genSalt(10);
         user.password = await bcrypt.hash(password , salt);
        //resettoken ,resetExperiy => reset
        user.resetPasswordToken = undefined ;
        user.restpasswordExpires = undefined;
        await user.save();
        res.status(200).json({
          success: true ,
          messaga : "new password set succesfully "
        })
    }catch(err){
        return res.status(400).json({
    messaga: "Something went wrong ",
        error: err.message,
    
  })

    }
    
}





export {registerUser, verifyUser , login, getMe ,logoutUser ,forgotPassword ,resetPassword }