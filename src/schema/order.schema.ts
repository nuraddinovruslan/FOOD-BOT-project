import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class Order extends Document {
  @Prop()
  telegramId: number;

  @Prop()
  name: string;

  @Prop()
  phone: string;

  @Prop({ type: Object }) 
  location: {
    latitude: number;
    longitude: number;
  };

  @Prop({ type: Array })
  products: any[];

  @Prop()
  total: number;
}

export const OrderSchema = SchemaFactory.createForClass(Order);