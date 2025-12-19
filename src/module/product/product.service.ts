import { BadRequestException, ConflictException, Injectable, InternalServerErrorException, NotFoundException, UploadedFiles } from '@nestjs/common';
import type { HUserDocument} from 'src/DB';
import { BrandRepo } from 'src/DB/repositories/brand.repo';
import { UserRepo } from 'src/DB/repositories/user.repo';
import { ProductRepo } from 'src/DB/repositories/product.repo';
import { S3Service } from 'src/common/service/s3.service';
import { Types } from 'mongoose';
import { CreateProductDto, UpdateProductDto } from './product.dto';
import { CategoryRepo } from 'src/DB/repositories/category.repo';


@Injectable()
export class ProductService {
    constructor(
        private readonly productRepo: ProductRepo,
        private readonly categoryRepo: CategoryRepo,
        private readonly userRepo: UserRepo,
        private readonly brandRepo: BrandRepo,
        private readonly s3Service: S3Service

    ){}

    async createProduct(
        productDto:CreateProductDto,
        user:HUserDocument,
        files:{mainImage: Express.Multer.File[], subImages: Express.Multer.File[]}
    ){
        let {name,description,price,discount,quantity,stock,brand,category} = productDto;

        const categoryExist = await this.categoryRepo.findOne({_id:category});
        if(!categoryExist){
            throw new NotFoundException("Category does not exist")
        }

        const brandExist = await this.brandRepo.findOne({_id:brand});
        if(!brandExist){
            throw new NotFoundException("Brand does not exist")
        }

        if(stock<quantity){
            throw new BadRequestException("stock must be greater than or equal quantity")
        }

        
            price = price - (price*((discount||0)/100))

            const filePath = files.mainImage[0]
            const filePaths = files.subImages

            const mainImage = await this.s3Service.uploadFile({
                file:filePath,
                path:`categories/${categoryExist.assetFolderId}/products/mainImage`
            })

              const subImages = await this.s3Service.uploadFiles({
                files:filePaths,
                path:`categories/${categoryExist.assetFolderId}/products/subImages`
            })

            const product = await this.productRepo.create({
                name,
                description,
                price,
                discount,
                quantity,
                stock,
                brand,
                category,
                mainImage,
                subImages,
                createdBy: user._id
            })

            if(!product){
                await this.s3Service.deleteFile({
                    Key:mainImage
                })
                await this.s3Service.deleteFiles({
                    urls:subImages
                })
                throw new InternalServerErrorException("Failed to create Product")
            }

            return product 
    }




    async updateProduct(
        productDto:UpdateProductDto,
        user:HUserDocument,
        id:Types.ObjectId
    ){
        let {name,description,price,discount,quantity,stock,brand,category} = productDto;
        let product = await this.productRepo.findOne({_id:id});
          if(!product){
            throw new NotFoundException("Product not found")
        }
        if(category){
        const categoryExist = await this.categoryRepo.findOne({_id:category});
        if(!categoryExist){
            throw new NotFoundException("Category does not exist")
        }
        }

        if(brand){
        const brandExist = await this.brandRepo.findOne({_id:brand});
        if(!brandExist){
            throw new NotFoundException("Brand does not exist")
        }
        }

        if(price && discount){
          price = price - (price*((discount)/100))
        }else if(price){
          price = price - (price*((product.discount)/100))
        }else if(discount){
          price = product.price - (product.price * (discount/100))
        }

        if(stock){
            if(stock<product.quantity){
                throw new BadRequestException("stock should be greater than quantity")
            }
        }

        product = await this.productRepo.findOneAndUpdate({_id:id},{...productDto,price,discount,stock,quantity})


        return product
    }

    async addToWishList(id:Types.ObjectId, user:HUserDocument){
      const product = await this.productRepo.findOne({_id:id})

      if(!product){
        throw new BadRequestException("Product not found")
      }

      let userExist = await this.userRepo.findOneAndUpdate({_id:user.id,wishList:{$in:id}},{$pull:{wishList:id}})

      if(!userExist){
        userExist = await this.userRepo.findOneAndUpdate({_id:user.id},{$push:{wishList:id}})
      }

      return userExist
    }

}
