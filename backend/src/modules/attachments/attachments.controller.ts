import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { FileInterceptor, FilesInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { extname, join } from "path";
import { mkdirSync } from "fs";
import { JwtAuthGuard } from "../../common/auth.guard";
import { PrismaService } from "../../prisma/prisma.service";

const uploadDir = join(process.cwd(), "uploads");
mkdirSync(uploadDir, { recursive: true });

const storage = diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${extname(file.originalname || "")}`);
  },
});

@Controller("attachments")
export class AttachmentsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  private buildPublicUrl(filename: string): string {
    const base = (
      this.configService.get<string>("PUBLIC_API_URL") || "http://localhost:3002"
    ).replace(/\/$/, "");
    return `${base}/uploads/${filename}`;
  }

  @UseGuards(JwtAuthGuard)
  @Post("upload")
  @UseInterceptors(FileInterceptor("file", { storage }))
  async uploadSingle(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException("No file uploaded");
    }
    const url = this.buildPublicUrl(file.filename);
    const saved = await this.prisma.attachment.create({
      data: {
        filename: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url,
      },
    });
    return saved;
  }

  @UseGuards(JwtAuthGuard)
  @Post("upload-multiple")
  @UseInterceptors(FilesInterceptor("files", 20, { storage }))
  async uploadMultiple(@UploadedFiles() files: Express.Multer.File[]) {
    if (!files || files.length === 0) {
      throw new BadRequestException("No files uploaded");
    }
    const created = await Promise.all(
      files.map((file) =>
        this.prisma.attachment.create({
          data: {
            filename: file.filename,
            originalName: file.originalname,
            mimeType: file.mimetype,
            size: file.size,
            url: this.buildPublicUrl(file.filename),
          },
        }),
      ),
    );
    return { data: created };
  }
}
