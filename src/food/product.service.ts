import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class ProductService {
  constructor(
    @InjectModel('Product') private productModel: Model<any>,
  ) {}

  findByCategory(category: string) {
    return this.productModel.find({ category });
  }

  findById(id: string) {
    return this.productModel.findById(id);
  }
}