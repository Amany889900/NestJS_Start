import {hash} from "bcrypt"

export const GenerateHash = async(plainText:string,saltRound:number = Number(process.env.SALT_ROUNDS) || 10) =>{
    return hash(plainText,saltRound);
}