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

interface VoucherRule {
  code: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  maxDiscount?: number;
  minSubtotal?: number;
  label: string;
}

const DEFAULT_VOUCHERS: VoucherRule[] = [
  {
    code: "WELCOME10",
    discountType: "percent",
    discountValue: 10,
    maxDiscount: 200000,
    label: "10% off (max 200,000đ)",
  },
  {
    code: "AIHUB20",
    discountType: "percent",
    discountValue: 20,
    maxDiscount: 500000,
    label: "20% off (max 500,000đ)",
  },
  {
    code: "STUDENT50K",
    discountType: "fixed",
    discountValue: 50000,
    minSubtotal: 100000,
    label: "50,000đ off (min 100,000đ)",
  },
];

function getVoucherCatalog(): VoucherRule[] {
  const raw = process.env.DISCOUNT_CODES_JSON?.trim();
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch {
      // Fallback to default catalog if env JSON is malformed
    }
  }
  return DEFAULT_VOUCHERS;
}

function evaluateVoucher(rawCode: string | undefined, subtotal: number) {
  const code = String(rawCode || "").trim().toUpperCase();
  if (!code) {
    return {
      valid: false,
      code: "",
      discountType: null as null,
      discountValue: 0,
      discountAmount: 0,
      finalAmount: Math.max(0, subtotal),
      label: "",
      message: "Vui lòng nhập mã khuyến mại.",
    };
  }
  const rule = getVoucherCatalog().find((v) => v.code.toUpperCase() === code);
  if (!rule) {
    return {
      valid: false,
      code,
      discountType: null as null,
      discountValue: 0,
      discountAmount: 0,
      finalAmount: Math.max(0, subtotal),
      label: "",
      message: `Mã khuyến mại "${code}" không hợp lệ hoặc đã hết hạn.`,
    };
  }
  if (rule.minSubtotal && subtotal < rule.minSubtotal) {
    return {
      valid: false,
      code: rule.code,
      discountType: rule.discountType,
      discountValue: rule.discountValue,
      discountAmount: 0,
      finalAmount: Math.max(0, subtotal),
      label: rule.label,
      message: `Đơn hàng tối thiểu ${rule.minSubtotal.toLocaleString("vi-VN")}đ để áp dụng mã ${rule.code}.`,
    };
  }
  let discountAmount =
    rule.discountType === "percent"
      ? Math.round((subtotal * rule.discountValue) / 100)
      : Math.round(rule.discountValue);
  if (rule.maxDiscount) {
    discountAmount = Math.min(discountAmount, rule.maxDiscount);
  }
  discountAmount = Math.max(0, Math.min(discountAmount, subtotal));
  return {
    valid: true,
    code: rule.code,
    discountType: rule.discountType,
    discountValue: rule.discountValue,
    discountAmount,
    finalAmount: Math.max(0, subtotal - discountAmount),
    label: rule.label,
    message: `Đã áp dụng mã ${rule.code}: giảm ${discountAmount.toLocaleString("vi-VN")}đ`,
  };
}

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

  @Post("orders/validate-voucher")
  async validateVoucher(
    @Body()
    body: {
      code?: string;
      subtotal?: number;
      productIds?: string[];
    },
  ) {
    let subtotal = Math.max(0, Number(body?.subtotal || 0));
    if (subtotal === 0 && Array.isArray(body?.productIds) && body.productIds.length > 0) {
      const courses = await this.prisma.course.findMany({
        where: { id: { in: body.productIds }, deletedAt: null },
        select: { regularPrice: true, discountedPrice: true },
      });
      subtotal = courses.reduce((sum, c) => {
        const price =
          c.discountedPrice !== null && c.discountedPrice !== undefined
            ? c.discountedPrice
            : c.regularPrice || 0;
        return sum + price;
      }, 0);
    }
    return evaluateVoucher(body?.code, subtotal);
  }

  @Post("orders")
  async createOrder(
    @CurrentUser() user: AuthUser,
    @Body()
    body: {
      cartId?: string;
      notes?: string;
      paymentMethod?: string;
      voucherCode?: string;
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

    const voucherEval = body.voucherCode
      ? evaluateVoucher(body.voucherCode, totalAfter)
      : null;
    const voucherDiscount = voucherEval?.valid ? voucherEval.discountAmount : 0;
    const finalTotal = Math.max(0, totalAfter - voucherDiscount);
    const notesParts = [body.notes?.trim() || ""].filter(Boolean);
    if (voucherEval?.valid) {
      notesParts.push(`[Voucher: ${voucherEval.code}]`);
    }

    const created = await this.prisma.order.create({
      data: {
        userId: user.id,
        cartId: body.cartId || "",
        totalAmountBefore: totalBefore,
        totalAmountAfter: finalTotal,
        totalDiscount: Math.max(0, totalBefore - finalTotal),
        currency: "VND",
        notes: notesParts.length > 0 ? notesParts.join(" ") : null,
        status: "pending",
        items: {
          create: itemCreates,
        },
        payment: {
          create: {
            userId: user.id,
            amount: finalTotal,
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
        } else if (existingEnrollment.deletedAt) {
          await tx.enrollment.update({
            where: { id: existingEnrollment.id },
            data: { deletedAt: null },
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
