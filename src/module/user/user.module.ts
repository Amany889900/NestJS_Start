import { MiddlewareConsumer, Module, RequestMethod } from "@nestjs/common";
import { UserController } from "./user.controller";
import { UserService } from "./user.service";
import { OtpModel, UserModel, UserRepo } from "src/DB";
import { OtpRepo } from "src/DB/repositories/otp.repo";
import { JwtModule, JwtService } from "@nestjs/jwt";
import { TokenService } from "src/common/service/token.service";
import { AuthenticationMiddleware, tokenType } from "src/common/middleware";
import { TokenTypeEnum } from "src/common";
import { S3Service } from "src/common/service/s3.service";


@Module({
    imports:[UserModel,OtpModel],

controllers:[UserController],
    providers:[UserService,UserRepo,OtpRepo,JwtService,TokenService,S3Service],
    exports:[]
})
export class UserModule{
// configure(consumer:MiddlewareConsumer) {
//   consumer
//   .apply(tokenType(TokenTypeEnum.refresh),AuthenticationMiddleware)
//   .forRoutes({path:"users/profile", method: RequestMethod.GET});
// }
}