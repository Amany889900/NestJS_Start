import { SetMetadata } from "@nestjs/common"
import { TokenTypeEnum } from "../enums";


export const TokenName = "typeToken";
export const Token = (typeToken:TokenTypeEnum=TokenTypeEnum.access)=>{
    return SetMetadata(TokenName,typeToken);
}