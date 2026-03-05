import { Router } from "express";
import { profile,rotateToken } from "./user.service.js";
import { authentication, authorization } from "../../middleware/authentication.middleware.js";
import { TokenTypeEnum } from "../../common/enums/security.enum.js";
import { RoleEnum } from "../../common/enums/user.enum.js";
const router=Router()

 router.get("/" ,
    authentication(),
    authorization([RoleEnum.Admin,RoleEnum.User]),
    async(req,res,next)=>{
    const account  = await profile(req.user)
    return res.status(200).json({message:"Profile" , account})
}) 

router.get("/rotate-token",
    authentication(TokenTypeEnum.Refresh),
    async(req,res,next)=>{
    const result=await rotateToken(req.user,`${req.protocol}://${req.host}`);
    return res.status(200).json({message:"Done" , result});
})
export default router