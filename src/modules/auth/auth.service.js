import { providerEnum } from "../../common/enums/user.enum.js";
import { compareHash, createLoginCredentials, generateDecryption, generateEncryption, generateHash } from "../../common/utils/index.js";
import { userModel, findOne, createOne } from "../../DB/index.js";
import {OAuth2Client} from 'google-auth-library';
export const signup = async (inputs) => {
    const { username, email, password,phone } = inputs;

    const checkUserExist = await findOne({
        model: userModel,
        filter: { email },
    });
    if (checkUserExist) {
        throw new Error('EMAIL EXISTS', { cause: { status: 409 } });
    }
    const user = await createOne({
        model: userModel,
        data: { 
            username, 
            email, 
            password: await generateHash({ plainText: password }),
            phone:  await generateEncryption(phone)
        }
    });
    return user;
};
export const login = async (inputs,issuer) => {
    const { email, password } = inputs;
    const user = await findOne({
        model: userModel,
        filter: { email,provider:providerEnum.System },
        options: { lean: true }
    });

    if (!user) {
        throw new Error('INVALID LOGIN CREDENTIALS', { cause: { status: 404 } });
    }

    if (!await compareHash({plainText:password, cipherText:user.password})) {
        throw new Error('INVALID LOGIN DATA', { cause: { status: 404 } });
    }
    user.phone=await generateDecryption(user.phone);
    return createLoginCredentials(user,issuer)
};

 const verifyGoogleAccount=async(idToken)=>{
const client = new OAuth2Client();
  const ticket = await client.verifyIdToken({
      idToken,
      audience: "275986653248-dbpq43al8gfsngj3tflqma281vasuc2k.apps.googleusercontent.com",  
  });
  const payload = ticket.getPayload();
  if(!payload?.email_verified){
    throw new Error('Fail to verify by google', { cause: { status: 400 } });
  }
  return payload;
}

export const loginWithGmail=async(idToken,issuer)=>{
    const payLoad= await verifyGoogleAccount(idToken);
     console.log(payLoad);
     const user=await findOne({
        model:userModel,
        filter:{email:payLoad.email,provider:providerEnum.Google}
     })
     if(!user){
        throw new Error('NOT REGISTERED ACCOUNT', { cause: { status: 404 } });
        
     }
     return await createLoginCredentials(user,issuer);
}

 


export const signupWithGmail=async(idToken,issuer)=>{
    const payLoad= await verifyGoogleAccount(idToken);
     console.log(payLoad);
     const checkExist=await findOne({
        model:userModel,
        filter:{email:payLoad.email}
     })
     if(checkExist){
        if(checkExist.provider!==providerEnum.Google){
            throw new Error('Invalid login provider', { cause: { status: 409 } });
        }
        return {status:200,Credentials:await loginWithGmail(idToken,issuer)};;
     }

     const user=await createOne({
        model:userModel,
        data:{
            firstName:payLoad.given_name,
            lastName:payLoad.family_name,
            email:payLoad.email,
            profilePicture:payLoad.picture,
            confirmEmail:new Date(),
            provider:providerEnum.Google
        }
     })
     return {status:201,Credentials:await createLoginCredentials(user,issuer)};
}