import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { AuthUser, CurrentUser, JwtAuthGuard } from "../../common/auth.guard";

@UseGuards(JwtAuthGuard)
@Controller("carts")
export class CartsController {
  constructor(private readonly prisma: PrismaService) {}

  private async getOrCreateActiveCart(userId: string) {
    let cart = await this.prisma.cart.findFirst({
      where: { userId, isActive: true },
      include: {
        items: {
          include: {
            course: {
              include: { category: true, owner: true },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });
    if (!cart) {
      cart = await this.prisma.cart.create({
        data: { userId, isActive: true },
        include: {
          items: {
            include: {
              course: {
                include: { category: true, owner: true },
              },
            },
          },
        },
      });
    }
    return {
      ...cart,
      items: cart.items.map((item) => ({
        ...item,
        product: {
          ...item.course,
          course: item.course,
        },
      })),
    };
  }

  @Get("active")
  async getActiveCart(@CurrentUser() user: AuthUser) {
    const data = await this.getOrCreateActiveCart(user.id);
    return { data };
  }

  @Post()
  async createCart(@CurrentUser() user: AuthUser) {
    const data = await this.getOrCreateActiveCart(user.id);
    return { data };
  }

  @Post(":cartId/items")
  async addItem(
    @CurrentUser() user: AuthUser,
    @Param("cartId") cartId: string,
    @Body() body: { productId: string; quantity?: number },
  ) {
    const cart = await this.prisma.cart.findFirst({
      where: { id: cartId, userId: user.id },
    });
    const targetCart = cart || (await this.getOrCreateActiveCart(user.id));

    const existing = await this.prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: targetCart.id,
          productId: body.productId,
        },
      },
    });
    if (existing) {
      return this.prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + (body.quantity ?? 1) },
      });
    }
    return this.prisma.cartItem.create({
      data: {
        cartId: targetCart.id,
        productId: body.productId,
        quantity: body.quantity ?? 1,
      },
    });
  }

  @Patch(":cartId/items/:cartItemId")
  async updateItem(
    @Param("cartId") cartId: string,
    @Param("cartItemId") cartItemId: string,
    @Body() body: { quantity?: number },
  ) {
    const item = await this.prisma.cartItem.findFirst({
      where: { id: cartItemId, cartId },
    });
    if (!item) throw new NotFoundException("Cart item not found");
    return this.prisma.cartItem.update({
      where: { id: item.id },
      data: { quantity: body.quantity ?? item.quantity },
    });
  }

  @Delete(":cartId/items/clear")
  async clearCart(@Param("cartId") cartId: string) {
    await this.prisma.cartItem.deleteMany({ where: { cartId } });
    return { cleared: true };
  }

  @Delete(":cartId/items/:cartItemId")
  async removeItem(
    @Param("cartId") cartId: string,
    @Param("cartItemId") cartItemId: string,
  ) {
    await this.prisma.cartItem.deleteMany({
      where: { id: cartItemId, cartId },
    });
    return { deleted: true };
  }
}
