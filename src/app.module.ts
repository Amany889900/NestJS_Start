import { MiddlewareConsumer, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './module/user/user.module';
import { MongooseModule } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [UserModule,
 ConfigModule.forRoot({envFilePath: 'config/.env', isGlobal: true}),
 MongooseModule.forRoot(process.env.MONGO_URL as string, {

onConnectionCreate: (connection: Connection) => {
    connection.on('connected', () => console.log(`Connected successfully to ${process.env.MONGO_URL}`));
    return connection;
  }}),
],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {

}
