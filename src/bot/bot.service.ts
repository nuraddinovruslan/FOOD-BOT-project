import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { OrderService } from 'src/food/order.service';
import { ProductService } from 'src/food/product.service';
import { Telegraf, Markup } from 'telegraf';
import LocalSession from 'telegraf-session-local';

@Injectable()
export class BotService implements OnModuleInit, OnModuleDestroy {
  private bot: Telegraf<any>; 
  private paymentToken = process.env.PAYMENT_TOKEN as string;

  constructor(
    private productService: ProductService,
    private orderService: OrderService,
  ) {
    this.bot = new Telegraf(process.env.BOT_TOKEN as string);
    this.bot.use(new LocalSession({ database: 'sessions.json' }).middleware());
  }

  onModuleInit() {
    this.setupHandlers();
    this.bot.launch().then(() => console.log('Bot ishga tushdi'));
  }

  async onModuleDestroy() {
    await this.bot.stop();
  }

  private get phoneKeyboard() {
    return Markup.keyboard([
      [Markup.button.contactRequest('📞 Telefon yuborish')],
    ]).resize();
  }

  private get locationKeyboard() {
    return Markup.keyboard([
      [Markup.button.locationRequest('📍 Lokatsiya yuborish')],
    ]).resize();
  }

  private get mainMenu() {
    return Markup.keyboard([
      ['🥤 Ichimliklar', '🍔 Yeguliklar'],
      ['🍰 Shirinliklar'],
    ]).resize();
  }

  private setupHandlers() {
    this.bot.start(async (ctx) => {
      ctx.session = { name: ctx.from.first_name };
      await ctx.reply(
        `Assalomu alaykum ${ctx.from.first_name}. Ro'yxatdan o'tish uchun telefon raqamingizni yuboring:`,
        this.phoneKeyboard,
      );
    });

    this.bot.on('contact', async (ctx) => {
      ctx.session.phone = ctx.message.contact.phone_number;
      await ctx.reply('Rahmat! Endi manzilingizni (lokatsiya) yuboring:', this.locationKeyboard);
    });

    this.bot.on('location', async (ctx) => {
      ctx.session.location = ctx.message.location;
      await ctx.reply('Menyuni tanlang:', this.mainMenu);
    });

    // Mahsulot category handlers
    this.bot.hears('🥤 Ichimliklar', async (ctx: any) => this.sendProducts(ctx, 'drink'));
    this.bot.hears('🍔 Yeguliklar', async (ctx: any) => this.sendProducts(ctx, 'food'));
    this.bot.hears('🍰 Shirinliklar', async (ctx: any) => this.sendProducts(ctx, 'sweet'));

    // Buyurtma berish → Payment Invoice
    this.bot.action(/order_(.+)/, async (ctx: any) => {
      const productId = ctx.match[1];
      const product = await this.productService.findById(productId);
      if (!product) return;

      await ctx.replyWithInvoice({
        title: product.name,
        description: product.description,
        payload: product._id.toString(),
        provider_token: this.paymentToken,
        currency: 'UZS',
        prices: [{ label: product.name, amount: product.price * 100 }],
      });

      await ctx.answerCbQuery();
    });

    // Payment successful
    this.bot.on('successful_payment', async (ctx: any) => {
      const payment = ctx.message.successful_payment;
      await this.orderService.create({
        userId: ctx.from.id,
        productId: payment.invoice_payload,
        telegramPaymentId: payment.telegram_payment_charge_id,
        amount: payment.total_amount / 100,
      });
      await ctx.reply('✅ To‘lov muvaffaqiyatli amalga oshirildi!');
    });
  }

  private async sendProducts(ctx: any, category: string) {
    const products = await this.productService.findByCategory(category);
    for (const product of products) {
      await ctx.replyWithPhoto(product.image, {
        caption: `${product.name}\nNarxi: ${product.price} so'm\n${product.description}`,
        ...Markup.inlineKeyboard([Markup.button.callback('🛒 Buyurtma berish', `order_${product._id}`)]),
      });
    }
  }
}