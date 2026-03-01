import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { OrderSchema } from './schema/order.schema';
import { ProductSchema } from './schema/product.schema';

import { ProductService } from './food/product.service';
import { OrderService } from './food/order.service';
import { BotService } from './bot/bot.service';

@Module({
  imports: [
    ConfigModule.forRoot({ 
      isGlobal: true,
      envFilePath: '.env', 
    }),

    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const uri = configService.get<string>('MONGO_URI');
        
        if (!uri) {
          throw new Error('MONGO_URI is not defined in .env file');
        }

        console.log('Connecting to MongoDB...');
        
        return {
          uri,
          serverSelectionTimeoutMS: 5000,
          retryWrites: true,
        };
      },
      inject: [ConfigService],
    }),

    MongooseModule.forFeature([
      { name: 'Order', schema: OrderSchema },      
      { name: 'Product', schema: ProductSchema },   
    ]),
  ],
  providers: [BotService, OrderService, ProductService],
  exports: [ProductService, OrderService],
})
export class AppModule {}
