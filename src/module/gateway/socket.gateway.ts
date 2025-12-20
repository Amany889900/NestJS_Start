import {ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, WebSocketGateway, WebSocketServer} from "@nestjs/websockets"
import { Types } from "mongoose";

import { Socket, Server } from "socket.io";
import { TokenTypeEnum, UserRole } from "src/common";
import { Auth } from "src/common/decorators";

@WebSocketGateway(80, { namespace: '/socket', cors:{origin:"*"} })
export class SocketGateway implements OnGatewayConnection, OnGatewayDisconnect{
   constructor(){} 
   
   @WebSocketServer()
   private io:Server
   
   @Auth({
           role:[UserRole.ADMIN],
           typeToken:TokenTypeEnum.access
       })
   @SubscribeMessage("sayHi")
   handlesayHiEvent(@MessageBody() data:any,@ConnectedSocket() socket:Socket){
    console.log(data);
    // return data ACK

    socket.emit("sayHi",{msg:"hi from be"}) //htrod 3la el ba3et bs
    //htrod 3la kol el fate7
    // this.io.emit("sayHi",{msg:"hi from be"}) 
   }

   handleConnection(socket:Socket) {
       console.log(socket.id)
       console.log("client connected")
   }

    handleDisconnect(socket:Socket) {
       console.log(socket.id)
       console.log("client disconnected")
   }

   handleProductQuantityChange(productId:Types.ObjectId | string, quantity:number){
      this.io.emit("productQuantityChange",{productId,quantity})
   }
}