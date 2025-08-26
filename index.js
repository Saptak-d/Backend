import express from "express";
import dotenv from "dotenv"
import cors from "cors"
import db from "./utils/DB.js";
import cookieParser from "cookie-parser";

//import all routs
import userRouts from "./routes/user.routes.js"
dotenv.config()

const app = express();
app.use(cors({
    origin: process.env.BASE_URL,
    credentials : true, 
     methods : ['GET' ,'POST', 'DELETE'],
     allowedHeaders : ['Content-Type' , 'Authorrization']
}));
app.use(express.json()); 
app.use(express.urlencoded({extended : true}))
app.use(cookieParser());


   

const port = process.env.PORT || 3000

app.get("/", (req, res) => {
  res.send("✅ You hit the home route!");
});
app.get("/sap",(req,res)=>{
    res.send(`hello from sasp`);
});
db();

//user routs
app.use("/api/v1/users", userRouts)

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
