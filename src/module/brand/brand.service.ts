import { ConflictException, Inject, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateBrandDto, QueryDto, updateBrandDto } from './brand.dto';
import type { HUserDocument} from 'src/DB';
import { BrandRepo } from 'src/DB/repositories/brand.repo';
import { S3Service } from 'src/common/service/s3.service';
import { Types } from 'mongoose';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';


@Injectable()
export class BrandService {
    constructor(
        private readonly brandRepo: BrandRepo,
        private readonly s3Service: S3Service,
        @Inject(CACHE_MANAGER) private cacheManager: Cache

    ){}

    async createBrand(
        brandDto:CreateBrandDto,
        user:HUserDocument,
        file:Express.Multer.File
    ){
        const {name,slogan} = brandDto;
        const brandExist = await this.brandRepo.findOne({name});
        if(brandExist){
            throw new ConflictException("Brand name already exists")
        }

        const url = await this.s3Service.uploadFile({
            path:"brands",
            file
        })

        const brand = await this.brandRepo.create({
            name,
            slogan,
            image:url,
            createdBy:user._id
        })
        if(!brand){
            await this.s3Service.deleteFile({
                Key:url
            })
            throw new InternalServerErrorException("Failed to create brand")
        }
        return brand
    }

    async updateBrand(
        id:Types.ObjectId,
        brandDto:updateBrandDto,
        user:HUserDocument,

    ){
        const {name,slogan} = brandDto;
        const brand = await this.brandRepo.findOne({_id:id, createdBy:user._id});

        if(!brand){
            throw new NotFoundException("Brand not found")
        }

        if(name && await this.brandRepo.findOne({name})){
            throw new ConflictException("Brand name already exists")
        }

        const updatedBrand = await this.brandRepo.findOneAndUpdate({_id:id,createdBy:user._id},{name,slogan})

        return updatedBrand;

    }

     async updateBrandImage(
        id:Types.ObjectId,
        file:Express.Multer.File,
        user:HUserDocument,

    ){
    
        const brand = await this.brandRepo.findOne({_id:id, createdBy:user._id});

        if(!brand){
            throw new NotFoundException("Brand not found")
        }

         const url = await this.s3Service.uploadFile({
            path:"brands",
            file
        })

        const updatedBrand = await this.brandRepo.findOneAndUpdate({_id:id},{image:url})

        if(!updatedBrand){
            await this.s3Service.deleteFile({
                Key:url
            })
            throw new InternalServerErrorException("Failed to update brand image")
        }

        await this.s3Service.deleteFile({
            Key:brand.image
        })

        return updatedBrand;

    }

    async freezeBrand(
        id:Types.ObjectId,
        user:HUserDocument
    ){
        const brand = await this.brandRepo.findOneAndUpdate({_id:id,deletedAt:{$exists:false}},{deletedAt: new Date(), updatedBy:user._id})
        if(!brand){
            throw new NotFoundException("Brand not found or already deleted")
        }

        return brand
    }


     async restoreBrand(
        id:Types.ObjectId,
        user:HUserDocument
    ){
        const brand = await this.brandRepo.findOneAndUpdate({_id:id,deletedAt:{$exists:true},paranoid:false},{$unset:{deletedAt:""},restoredAt:new Date(), updatedBy:user._id})
        if(!brand){
            throw new NotFoundException("Brand not found or already restored")
        }

        return brand
    }

      async deleteBrand(
        id:Types.ObjectId,
    ){
        const brand = await this.brandRepo.findOneAndDelete({_id:id,deletedAt:{$exists:true},paranoid:false})
        if(!brand){
            throw new NotFoundException("Brand not found")
        }

        await this.s3Service.deleteFile({
            Key:brand.image
        })

        return brand
    }

    async getAllBrands(query:QueryDto){

        // const {page=1,limit=2,search} = query;
        // const {currentPage, countDocuments,numOfPages,docs} = await this.brandRepo.paginate({
        //     filter:{
        //         ...(search?{$or:[
        //             {name:{$regex:search, $options:"i"}},
        //             {slogan:{$regex:search, $options:"i"}}]}:{})
        //     },
        //     query:{page,limit}
        //     })

        // return {currentPage, countDocuments,numOfPages,docs};

        let brands = await this.cacheManager.get("brands")

        if(!brands){
            console.log("ay haga")
            brands = await this.brandRepo.find({filter:{}})
            await this.cacheManager.set("brands",brands,10000)
        }
        return brands
    }
}
