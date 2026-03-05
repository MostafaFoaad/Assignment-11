import { TokenTypeEnum } from "../common/enums/index.js";
import { decodeToken } from "../common/utils/security/token.security.js";

export const authentication=(tokenType=TokenTypeEnum.Access)=>{
    return async(req,res,next)=>{
        const [schema,credentials]=req.headers.authorization?.split(" ")||[];
        if(!schema||!credentials){
            throw new Error('INVALID APPROACH', { cause: { status: 401 } });
        }
        console.log({schema,credentials})
        switch(schema){
            case 'Bearer':
                req.user=await decodeToken({token:credentials,tokenType});
                break;
            default:
                throw new Error('MISSING AUTHENTICATION SCHEMA', { cause: { status: 400 } });
                break;
        }
        
        next();
    }
}

export const authorization=(accessRoles=[])=>{
    return async (req,res,next)=>{
        if(!accessRoles.includes(req.user.role)){
            throw new Error('NOT AUTHORIZED ACCOUNT', { cause: { status: 403 } });
        }
        next();
    }
}