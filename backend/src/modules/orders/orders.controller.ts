import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import {
  AuthUser,
  CurrentUser,
  JwtAuthGuard,
  Roles,
  RolesGuard,
} from "../../common/auth.guard";
import { mapOrderPayment } from "../../common/mappers";

@UseGuards(JwtAuthGuard)
@Controller()
export class OrdersController {
  constructor(private readonly prisma: PrismaService) {}

  private readonly orderInclude = {
    items: {
      include: {
        course: true,
      },
    },
    payment: true,
  };

  @Post("orders")
  async createOrder(
    @CurrentUser() user: AuthUser,
    @Body()
    body: {
      cartId?: string;
      notes?: string;
      paymentMethod?: string;
      productIds?: string[];
      items?: Array<{ productId: string; quantity?: number }>;
    },
  ) {
    let productIds: string[] = [];

    if (body.cartId) {
      const cartItems = await this.prisma.cartItem.findMany({
        where: { cartId: body.cartId },
      });
      productIds = cartItems.map((i) => i.productId);
    }

    if (productIds.length === 0 && Array.isArray(body.productIds)) {
      productIds = body.productIds;
    }

    if (productIds.length === 0 && Array.isArray(body.items)) {
      productIds = body.items.map((i) => i.productId);
    }

    if (productIds.length === 0) {
      const activeCart = await this.prisma.cart.findFirst({
        where: { userId: user.id, isActive: true },
        include: { items: true },
      });
      productIds = (activeCart?.items || []).map((i) => i.productId);
    }

    if (productIds.length === 0) {
      throw new BadRequestException("No courses found for order");
    }

    const courses = await this.prisma.course.findMany({
      where: { id: { in: productIds }, deletedAt: null },
    });
    if (courses.length === 0) {
      throw new BadRequestException("Invalid courses in order");
    }

    let totalBefore = 0;
    let totalAfter = 0;

    const itemCreates = courses.map((course) => {
      const regular = course.regularPrice || 0;
      const discounted =
        course.discountedPrice !== null && course.discountedPrice !== undefined
          ? course.discountedPrice
          : regular;
      const discountAmt = Math.max(0, regular - discounted);
      totalBefore += regular;
      totalAfter += discounted;
      return {
        productId: course.id,
        regularPrice: regular,
        discountedPrice: discounted,
        discountAmount: discountAmt,
        quantity: 1,
      };
    });

    const created = await this.prisma.order.create({
      data: {
        userId: user.id,
        cartId: body.cartId || "",
        totalAmountBefore: totalBefore,
        totalAmountAfter: totalAfter,
        totalDiscount: Math.max(0, totalBefore - totalAfter),
        currency: "VND",
        notes: body.notes || null,
        status: "pending",
        items: {
          create: itemCreates,
        },
        payment: {
          create: {
            userId: user.id,
            amount: totalAfter,
            currency: "VND",
            method: body.paymentMethod || "vietqr",
            status: "pending",
          },
        },
      },
      include: this.orderInclude,
    });

    const updated = await this.prisma.order.update({
      where: { id: created.id },
      data: { paymentId: created.payment?.id },
      include: this.orderInclude,
    });

    return mapOrderPayment(updated);
  }

  @Get("orders")
  async getOrders(@CurrentUser() user: AuthUser) {
    const orders = await this.prisma.order.findMany({
      where: { userId: user.id, deletedAt: null },
      include: this.orderInclude,
      orderBy: { createdAt: "desc" },
    });
    return orders.map(mapOrderPayment);
  }

  @UseGuards(RolesGuard)
  @Roles("instructor", "admin")
  @Get("cms/orders")
  async getOrdersTeacher() {
    const orders = await this.prisma.order.findMany({
      where: { deletedAt: null },
      include: this.orderInclude,
      orderBy: { createdAt: "desc" },
    });
    return orders.map(mapOrderPayment);
  }

  private assertOrderAccess(order: { userId: string }, user: AuthUser) {
    if (
      user.isServiceToken ||
      user.type === "admin" ||
      user.type === "instructor" ||
      order.userId === user.id
    ) {
      return;
    }
    throw new ForbiddenException("Access denied for this order");
  }

  @Get("orders/:orderId")
  async getOrderById(
    @CurrentUser() user: AuthUser,
    @Param("orderId") orderId: string,
  ) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: this.orderInclude,
    });
    if (!order || order.deletedAt) {
      throw new NotFoundException("Order not found");
    }
    this.assertOrderAccess(order, user);
    return mapOrderPayment(order);
  }

  @Patch("orders/:orderId")
  async updateOrder(
    @CurrentUser() user: AuthUser,
    @Param("orderId") orderId: string,
    @Body() body: any,
  ) {
    const existing = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!existing || existing.deletedAt) {
      throw new NotFoundException("Order not found");
    }
    this.assertOrderAccess(existing, user);
    const isStaff =
      user.isServiceToken || user.type === "admin" || user.type === "instructor";
    const order = await this.prisma.order.update({
      where: { id: orderId },
      data: {
        ...(isStaff && body.status !== undefined ? { status: body.status } : {}),
        ...(body.notes !== undefined ? { notes: body.notes } : {}),
      },
      include: this.orderInclude,
    });
    return mapOrderPayment(order);
  }

  @Delete("orders/:orderId")
  async deleteOrder(
    @CurrentUser() user: AuthUser,
    @Param("orderId") orderId: string,
  ) {
    const existing = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!existing || existing.deletedAt) {
      throw new NotFoundException("Order not found");
    }
    this.assertOrderAccess(existing, user);
    await this.prisma.order.update({
      where: { id: orderId },
      data: { deletedAt: new Date() },
    });
    return { deleted: true };
  }

  @UseGuards(RolesGuard)
  @Roles("instructor", "admin")
  @Post("payments/manual/confirm/:orderId")
  async confirmManualPayment(@Param("orderId") orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true, payment: true },
    });
    if (!order || order.deletedAt) {
      throw new NotFoundException("Order not found");
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: { status: "completed" },
      });

      if (order.payment) {
        await tx.payment.update({
          where: { id: order.payment.id },
          data: { status: "completed" },
        });
      }

      for (const item of order.items) {
        const existingEnrollment = await tx.enrollment.findUnique({
          where: {
            userId_productId: {
              userId: order.userId,
              productId: item.productId,
            },
          },
        });
        if (!existingEnrollment) {
          await tx.enrollment.create({
            data: {
              userId: order.userId,
              productId: item.productId,
              completionRate: 0,
            },
          });
          await tx.course.update({
            where: { id: item.productId },
            data: { enrollmentCnt: { increment: 1 } },
          });
        }
      }

      if (order.cartId) {
        await tx.cartItem.deleteMany({ where: { cartId: order.cartId } });
      }
    });

    const refreshed = await this.prisma.order.findUnique({
      where: { id: order.id },
      include: this.orderInclude,
    });
    return mapOrderPayment(refreshed);
  }

  @UseGuards(RolesGuard)
  @Roles("instructor", "admin")
  @Post("payments/manual/cancel/:orderId")
  async cancelManualPayment(@Param("orderId") orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { payment: true },
    });
    if (!order || order.deletedAt) {
      throw new NotFoundException("Order not found");
    }

    await this.prisma.order.update({
      where: { id: order.id },
      data: { status: "cancelled" },
    });
    if (order.payment) {
      await this.prisma.payment.update({
        where: { id: order.payment.id },
        data: { status: "failed" },
      });
    }

    const refreshed = await this.prisma.order.findUnique({
      where: { id: order.id },
      include: this.orderInclude,
    });
    return mapOrderPayment(refreshed);
  }
}
