import { BadRequestException, ConflictException, Injectable, InternalServerErrorException, NotFoundException, UploadedFiles } from '@nestjs/common';
import type {HUserDocument} from 'src/DB';
import { BrandRepo } from 'src/DB/repositories/brand.repo';
import { ProductRepo } from 'src/DB/repositories/product.repo';
import { CartRepo } from 'src/DB/repositories/cart.repo';
import { S3Service } from 'src/common/service/s3.service';
import { Types } from 'mongoose';
import { CategoryRepo } from 'src/DB/repositories/category.repo';
import { CreateCartDto, paramDto, updateQuantityDto } from './cart.dto';
import { SocketGateway } from '../gateway/socket.gateway';


@Injectable()
export class CartService {
    constructor(
        private readonly productRepo: ProductRepo,
        private readonly categoryRepo: CategoryRepo,
        private readonly brandRepo: BrandRepo,
        private readonly cartRepo: CartRepo,
        private readonly s3Service: S3Service,
        private readonly SocketGateway: SocketGateway

    ){}

    async createCart(
        cartDto:CreateCartDto,
        user:HUserDocument,
    ){
       const {productId,quantity} = cartDto;

       const product = await this.productRepo.findOne({_id:productId, stock:{$gte:quantity}})

       if(!product){
        throw new BadRequestException("Product not found")
       }

       const cart = await this.cartRepo.findOne({createdBy:user._id})

       if(!cart){
         const newCart = await this.cartRepo.create({
            createdBy:user._id,
            products:[{
                productId,
                quantity,
                finalPrice:product.price
            }]
         })
         return newCart
       }


       const productCart = cart.products.find((product)=>product.productId.toString() === productId.toString())
       if(productCart){
        throw new BadRequestException("Product already in cart")
       }

       cart.products.push({
        productId,
        quantity,
        finalPrice: product.price
       })

       this.SocketGateway.handleProductQuantityChange(productId,quantity)

       await cart.save()
       return cart

    }

     async removeProductFromCart(
        id:Types.ObjectId,
        user:HUserDocument,
    ){
    
       const product = await this.productRepo.findOne({_id:id})

       if(!product){
        throw new BadRequestException("Product not found")
       }

       const cart = await this.cartRepo.findOne({createdBy:user._id,products:{$elemMatch:{productId:id}}})

       if(!cart){
        throw new BadRequestException("Cart not found")
       }

      cart.products = cart.products.filter((product)=>product.productId.toString()!==id.toString())
    
       await cart.save()
       return cart

    }

     async updateProductQuantityInCart(
        cartDto:updateQuantityDto,
        id:Types.ObjectId,
        user:HUserDocument,
    ){
    
       const {quantity} = cartDto;
       const cart = await this.cartRepo.findOne({createdBy:user._id,products:{$elemMatch:{productId:id}}})

       if(!cart){
        throw new BadRequestException("Cart not found")
       }

      cart.products.find((product)=>{
        if(product.productId.toString() === id.toString()){
            product.quantity = quantity;
            return product;
        }
      })
    
       await cart.save()
       return cart

    }


  





   

}
