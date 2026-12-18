import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { PrismaModule } from "./prisma/prisma.module";
import { HealthController } from "./modules/health/health.controller";
import { AuthModule } from "./modules/auth/auth.module";
import { CategoriesModule } from "./modules/categories/categories.module";
import { CoursesModule } from "./modules/courses/courses.module";
import { CartsModule } from "./modules/carts/carts.module";
import { OrdersModule } from "./modules/orders/orders.module";
import { EnrollmentsModule } from "./modules/enrollments/enrollments.module";
import { DashboardsModule } from "./modules/dashboards/dashboards.module";
import { TrackingModule } from "./modules/tracking/tracking.module";
import { AttachmentsModule } from "./modules/attachments/attachments.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    JwtModule.register({ global: true }),
    PrismaModule,
    AuthModule,
    CategoriesModule,
    CoursesModule,
    CartsModule,
    OrdersModule,
    EnrollmentsModule,
    DashboardsModule,
    TrackingModule,
    AttachmentsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
