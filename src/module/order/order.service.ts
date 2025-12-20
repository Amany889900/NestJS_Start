import { BadGatewayException, BadRequestException, ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import type {HUserDocument} from 'src/DB';
import { BrandRepo } from 'src/DB/repositories/brand.repo';
import { CouponRepo } from 'src/DB/repositories/coupon.repo';
import { CartRepo } from 'src/DB/repositories/cart.repo';
import { ProductRepo } from 'src/DB/repositories/product.repo';
import { OrderRepo } from 'src/DB/repositories/order.repo';
import { S3Service } from 'src/common/service/s3.service';
import { Types } from 'mongoose';
import { CreateOrderDto } from './order.dto';
import { OrderStatusEnum, PaymentMethodEnum } from 'src/common';
import { StripeService } from 'src/common/service/stripe.service';


@Injectable()
export class OrderService {
    constructor(
        private readonly couponRepo: CouponRepo,
        private readonly orderRepo: OrderRepo,
        private readonly productRepo: ProductRepo,
        private readonly cartRepo: CartRepo,
        private readonly s3Service: S3Service,
        private readonly stripeService: StripeService

    ){}

    async createOrder(
      createOrderDto:CreateOrderDto,
      user:HUserDocument
    ){
       const {address,phone,paymentMethod,couponCode} = createOrderDto;
       
       let coupon: any
       if(couponCode){
         coupon = await this.couponRepo.findOne({code:couponCode, usedBy:{$ne:user._id}})
         if(!coupon){
          throw new BadRequestException("Coupon not found")
         }
       }

       const cart = await this.cartRepo.findOne({createdBy:user._id})

       if(!cart || !cart.products.length){
          throw new BadRequestException("Cart not found")
       }

      for (const product of cart.products) {
        const productData = await this.productRepo.findOne({_id:product.productId,stock:{$gte:product.quantity}})
        if(!productData){
          throw new BadRequestException("Product not found")
        }
      }

      const order = await this.orderRepo.create({
        userId:user._id,
        cart:cart._id,
        coupon:couponCode?coupon._id:undefined,
        totalPrice:couponCode? cart.subTotal - (cart.subTotal*(coupon.amount/100)) :cart.subTotal,
        address,
        phone,
        paymentMethod,
        status:paymentMethod==PaymentMethodEnum.CASH?OrderStatusEnum.PLACED:OrderStatusEnum.PENDING,
      })

       for (const product of cart.products) {
         await this.productRepo.findOneAndUpdate({_id:product.productId},{$inc:{stock:-product.quantity}})
      }

      if(coupon){
        await this.couponRepo.findOneAndUpdate(
          {_id:coupon._id},
          {$push:{usedBy:user._id}}
        )
      }

      if(paymentMethod==PaymentMethodEnum.CASH){
        await this.cartRepo.findOneAndUpdate({_id:cart._id},{products:[]})
      }

      return order
    }


    async paymentWithStripe(id:Types.ObjectId,user:HUserDocument){
      const order = await this.orderRepo.findOne({_id:id,status:OrderStatusEnum.PENDING},undefined,{populate:[{path:"cart",populate:[{path:"products.productId"}]},{path:"coupon"}]})
      if(!order || !order.cart["products"].length){
        throw new BadGatewayException("Order not found")
      }

      let coupon:any
      if(order.coupon){
        coupon = await this.stripeService.createCoupon({
          percent_off:(order.coupon as any).amount
        })
      }

      const session = await this.stripeService.createCheckoutSession({
        customer_email:user.email,
        metadata:{
          orderId: order._id.toString()
        },
        line_items:order.cart["products"].map((product:any)=>{
          return {
            price_data:{
              currency:"egp",
              product_data:{
                name:product.productId.name
              },
              unit_amount:product.finalPrice*100
            },
            quantity: product.quantity,
          }
        }),
         discounts:coupon?[{coupon:coupon.id}]:[]
      })

      return session
    }


    async webhook(body:any){
      const orderId=body.data.object.metadata.orderId;
      const order=await this.orderRepo.findOneAndUpdate({_id:orderId},{status:OrderStatusEnum.PAID,orderchanges:{paidAt:new Date()},paymentIntent:body.data.object.payment_intent})
      return order
    }


    async refundedOrder(id:Types.ObjectId, user:HUserDocument){
        let order = await this.orderRepo.findOneAndUpdate({_id:id,status:{$in:[OrderStatusEnum.PENDING,OrderStatusEnum.PLACED]}},{status:OrderStatusEnum.CANCELED,orderchanges:{canceledAt:new Date(),canceledBy:user._id}})
        if(!order){
          throw new BadGatewayException("Order not found");
        }


        if(order.paymentMethod == PaymentMethodEnum.CARD){
            await this.stripeService.createRefundPayment({
            payment_intent:order.paymentIntent
           })
           order = await this.orderRepo.findOneAndUpdate({_id:id},{status:OrderStatusEnum.REFUNDED,orderchanges:{refundedAt:new Date(),refundedBy:user._id}})
        }

       return order
    
      }

   
   
}
