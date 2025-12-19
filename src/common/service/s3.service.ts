import { BadRequestException, Injectable } from "@nestjs/common";
import { DeleteObjectCommand, DeleteObjectsCommand, GetObjectCommand, ListObjectsV2Command, ListObjectsV2CommandOutput, ObjectCannedACL, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { StorageEnum } from "../enums";
import { createReadStream } from "node:fs";
import { Upload } from '@aws-sdk/lib-storage';
import { randomUUID } from "node:crypto";
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';



@Injectable()
 export class S3Service{
    private readonly s3Client:S3Client;
    constructor(){
        this.s3Client = new S3Client({
        region:process.env.AWS_REGION!,
        credentials:{
            accessKeyId:process.env.AWS_ACCESS_KEY_ID!,
            secretAccessKey:process.env.AWS_SECRET_ACCESS_KEY!
        }
    })
    }
     uploadFile = async({
        storeType = StorageEnum.cloud,
        Bucket=process.env.AWS_BUCKET_NAME!,
        path="general",
        ACL="private" as ObjectCannedACL,
        file
}:{
           storeType?: StorageEnum,
           Bucket?:string,
           ACL?: ObjectCannedACL
           path:string,
           file:Express.Multer.File
}):Promise<string>=>{
    const command = new PutObjectCommand({ // limit: 5GB
        Bucket,
        ACL,
        Key:`${process.env.APPLICATION_NAME}/${path}/${randomUUID()}_${file.originalname}`,
        Body: storeType === StorageEnum.cloud ?file.buffer:createReadStream(file.path),
        ContentType:file.mimetype
    })

    await this.s3Client.send(command)

    if(!command.input.Key){
        throw new BadRequestException("Failed to upload file to S3")
    }

    return command.input.Key
}


 uploadLargeFile = async({storeType = StorageEnum.cloud,
        Bucket=process.env.AWS_BUCKET_NAME!,
        path="general",
        ACL="private" as ObjectCannedACL,
        file
}:{
           storeType?: StorageEnum,
           Bucket?:string,
           ACL?: ObjectCannedACL
           path:string,
           file:Express.Multer.File
}):Promise<string>=>{


    const upload = new Upload({
        client:this.s3Client,
        params:{
        Bucket,
        ACL,
        Key:`${process.env.APPLICATION_NAME}/${path}/${randomUUID()}_${file.originalname}`,
        Body: storeType === StorageEnum.cloud ?file.buffer:createReadStream(file.path),
        ContentType:file.mimetype
        }
    })

    upload.on("httpUploadProgress",(progress)=>{
        console.log(progress);
    })

    

    const {Key} = await upload.done();

    if(!Key){
        throw new BadRequestException("Failed to upload file to S3")
    }
    return Key;
}

 uploadFiles = async({
        storeType = StorageEnum.cloud,
        Bucket=process.env.AWS_BUCKET_NAME!,
        path="general",
        ACL="private" as ObjectCannedACL,
        files,
        useLarge=false
}:{
           storeType?: StorageEnum,
           Bucket?:string,
           ACL?: ObjectCannedACL
           path:string,
           files:Express.Multer.File[],
           useLarge?:boolean
})=>{
    let urls:string[] = []
    if(useLarge==true){
     urls = await Promise.all(files.map(file=>this.uploadLargeFile({storeType,Bucket,path,ACL,file})))   
    }else{
     urls = await Promise.all(files.map(file=>this.uploadFile({storeType,Bucket,path,ACL,file})))  
    }
    return urls;
}


 createUploadFilePresignedUrl = async({
    Bucket=process.env.AWS_BUCKET_NAME!,
    path = "general",
    originalname,
    ContentType,
    expiresIn = 60
}:{
    Bucket?:string,
    path?:string,
    originalname:string,
    ContentType:string,
    expiresIn?:number
}): Promise<{ url: string; Key: string }>=>{
    const Key = `${process.env.APPLICATION_NAME}/${path}/${randomUUID()}_${originalname}`;
    const command = new PutObjectCommand({ // limit: 5GB
        Bucket,
        Key,
        ContentType
    })
    const url = await getSignedUrl(this.s3Client,command,{expiresIn});
    return {url,Key}; ////////////////
}

//getFile

 getFile = async({
   Bucket = process.env.AWS_BUCKET_NAME!,
   Key
}:{
 Bucket?:string,
 Key:string
})=>{
    const command = new GetObjectCommand({
        Bucket,
        Key
    })
    return await this.s3Client.send(command);
    
}

// createGetFilePreSignedUrl

 createGetFilePreSignedUrl = async({
  Bucket = process.env.AWS_BUCKET_NAME!,
  Key,
  expiresIn=60,
  downloadName
}:{
  Bucket?:string,
  Key:string,
  expiresIn?:number,
  downloadName?:string | undefined
})=>{

    const command = new GetObjectCommand({
        Bucket,
        Key,
        ResponseContentDisposition:downloadName?`attachment; filename="${downloadName}"`:undefined
    })
    const url = await getSignedUrl(this.s3Client,command,{expiresIn});
    return url; //////////////////////////////////
}

// deleteFile

 deleteFile = async({
  Bucket = process.env.AWS_BUCKET_NAME!,
  Key,
  
}:{
  Bucket?:string,
  Key:string,
 
})=>{
    const command = new DeleteObjectCommand({
        Bucket,
        Key,
    })

    return await this.s3Client.send(command);
}

// deleteFiles

 deleteFiles = async({
  Bucket = process.env.AWS_BUCKET_NAME!,
  urls,
  Quiet=false
  
}:{
  Bucket?:string,
  urls:string[],
  Quiet?:boolean
 
})=>{
   const command = new DeleteObjectsCommand({
    Bucket,
    Delete:{
        Objects: urls.map(url=>({Key:url})),
        Quiet
    },
   })

   return await this.s3Client.send(command);

}

// listFiles

 listFiles = async({
  Bucket = process.env.AWS_BUCKET_NAME!,
  path
  
}:{
  Bucket?:string,
  path:string
 
})=>{
  const command = new ListObjectsV2Command({
     Bucket,
     Prefix:`${process.env.APPLICATION_NAME}/${path}`
  })
return await this.s3Client.send(command);

}

// deleteFolder by prefix

 deleteFolderByPrefix = async({
  Bucket = process.env.AWS_BUCKET_NAME!,
  path
  
}:{
  Bucket?:string,
  path:string
 
})=>{

  let result = await this.listFiles({
    Bucket,
    path
  })
  if(!result?.Contents){
    throw new BadRequestException("not found")
  }
  result = result?.Contents?.map((item)=>item.Key) as unknown as ListObjectsV2CommandOutput
  await this.deleteFiles({
    urls:result as unknown as string[],
    Quiet:true
  })
 
}
}