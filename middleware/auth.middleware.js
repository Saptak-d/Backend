import jwt from "jsonwebtoken"
const isLoggedIn = async(req,res,next)=>{
   
 try{
    console.log(req.cookies);
    const token = req.cookies?.token 
    console.log(`token found `,token ? "yes" : "NO") ;
    if(!token){
        console.log("no token");
        res.status(401).json({
            success :false,
            message : "authentication failed"
        })
    }
   const decorded =   jwt.verify(token ,process.env.JWT_SECRET);
   console.log("DEcorded data is :", decorded)
   req.user = decorded


    next();


 }catch(err){
    console.log("suth middleware failure")
    return res.status(500).json({
        success: false,
        message : "internal server error"
    })

 }


 

}
export default isLoggedIn;
