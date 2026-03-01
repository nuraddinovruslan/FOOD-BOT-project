import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class OrderService {
  constructor(
    @InjectModel('Order') private orderModel: Model<any>,
  ) {}

  create(data: any) {
    return this.orderModel.create(data);
  }
}