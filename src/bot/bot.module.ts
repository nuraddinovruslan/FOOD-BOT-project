import { Module } from '@nestjs/common';
import { BotService } from './bot.service';
import { ProductModule } from 'src/food/product.module';
import { OrderModule } from 'src/food/order.module';

@Module({
  imports: [ProductModule, OrderModule],
  providers: [BotService],
})
export class BotModule {}