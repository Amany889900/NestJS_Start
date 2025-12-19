import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { QueryDto } from './category.dto';
import type { HUserDocument} from 'src/DB';
import { BrandRepo } from 'src/DB/repositories/brand.repo';
import { S3Service } from 'src/common/service/s3.service';
import { Types } from 'mongoose';
import { CategoryRepo } from 'src/DB/repositories/category.repo';
import { CreateCategoryDto, updateCategoryDto } from './category.dto';
import { randomUUID } from 'crypto';

@Injectable()
export class CategoryService {
    constructor(
        private readonly categoryRepo: CategoryRepo,
        private readonly brandRepo: BrandRepo,
        private readonly s3Service: S3Service

    ){}

    async createCategory(
        categoryDto:CreateCategoryDto,
        user:HUserDocument,
        file:Express.Multer.File
    ){
        const {name,slogan,brands} = categoryDto;
        const categoryExist = await this.categoryRepo.findOne({name});
        if(categoryExist){
            throw new ConflictException("Category name already exists")
        }

        const strictBrands = [... new Set(brands || [])]

        if(brands && (await this.brandRepo.find({filter:{_id:{$in:strictBrands}}})).length != brands.length){
            throw new NotFoundException("Brands not found")
            
        }

        const assetFolderId = randomUUID()

        const url = await this.s3Service.uploadFile({
            path:`categories/${assetFolderId}`,
            file
        })

        const category = await this.categoryRepo.create({
            name,
            slogan,
            image:url,
            createdBy:user._id,
            assetFolderId,
            brands:strictBrands
        })
        if(!category){
            await this.s3Service.deleteFile({
                Key:url
            })
            throw new InternalServerErrorException("Failed to create category")
        }
        return category
    }

    async updateCategory(
        id:Types.ObjectId,
        categoryDto:updateCategoryDto,
        user:HUserDocument,

    ){
        const {name,slogan,brands} = categoryDto;
        const category = await this.categoryRepo.findOne({_id:id, createdBy:user._id});

        if(!category){
            throw new NotFoundException("Category not found")
        }

        if(name && await this.categoryRepo.findOne({name})){
            throw new ConflictException("Category name already exists")
        }

           const strictBrands = [... new Set(brands || [])]

        if(brands && (await this.brandRepo.find({filter:{_id:{$in:strictBrands}}})).length != brands.length){
            throw new NotFoundException("Brands not found")
            
        }

        const updatedCategory = await this.categoryRepo.findOneAndUpdate({_id:id,createdBy:user._id},{name,slogan, brands:strictBrands})

        return updatedCategory;

    }

     async updateCategoryImage(
        id:Types.ObjectId,
        file:Express.Multer.File,
        user:HUserDocument,

    ){
    
        const category = await this.categoryRepo.findOne({_id:id, createdBy:user._id});

        if(!category){
            throw new NotFoundException("Category not found")
        }

         const url = await this.s3Service.uploadFile({
            path:`categories/${category.assetFolderId}`,
            file
        })

        const updatedCategory = await this.categoryRepo.findOneAndUpdate({_id:id},{image:url})

        if(!updatedCategory){
            await this.s3Service.deleteFile({
                Key:url
            })
            throw new InternalServerErrorException("Failed to update category image")
        }

        await this.s3Service.deleteFile({
            Key:category.image
        })

        return updatedCategory;

    }

    async freezeCategory(
        id:Types.ObjectId,
        user:HUserDocument
    ){
        const category = await this.categoryRepo.findOneAndUpdate({_id:id,deletedAt:{$exists:false}},{deletedAt: new Date(), updatedBy:user._id})
        if(!category){
            throw new NotFoundException("Category not found or already deleted")
        }

        return category
    }


     async restoreCategory(
        id:Types.ObjectId,
        user:HUserDocument
    ){
        const category = await this.categoryRepo.findOneAndUpdate({_id:id,deletedAt:{$exists:true},paranoid:false},{$unset:{deletedAt:""},restoredAt:new Date(), updatedBy:user._id})
        if(!category){
            throw new NotFoundException("Category not found or already restored")
        }

        return category
    }

      async deleteCategory(
        id:Types.ObjectId,
    ){
        const category = await this.categoryRepo.findOneAndDelete({_id:id,deletedAt:{$exists:true},paranoid:false})
        if(!category){
            throw new NotFoundException("Category not found")
        }

        await this.s3Service.deleteFile({
            Key:category.image
        })

        return category
    }

    async getAllCategories(query:QueryDto){

        const {page=1,limit=2,search} = query;
        const {currentPage, countDocuments,numOfPages,docs} = await this.categoryRepo.paginate({
            filter:{
                ...(search?{$or:[
                    {name:{$regex:search, $options:"i"}},
                    {slogan:{$regex:search, $options:"i"}}]}:{})
            },
            query:{page,limit}
            })

        return {currentPage, countDocuments,numOfPages,docs};
    }
}
