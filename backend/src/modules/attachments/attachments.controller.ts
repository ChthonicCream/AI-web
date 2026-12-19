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
import { v2 as cloudinary } from "cloudinary";
import { memoryStorage } from "multer";
import { extname, join } from "path";
import { mkdirSync, writeFileSync } from "fs";
import { JwtAuthGuard } from "../../common/auth.guard";
import { PrismaService } from "../../prisma/prisma.service";

const uploadDir = join(process.cwd(), "uploads");
mkdirSync(uploadDir, { recursive: true });

const storage = memoryStorage();
const maxFileSize = 25 * 1024 * 1024; // 25 MB
const ALLOWED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".pdf",
  ".txt",
  ".md",
  ".csv",
  ".json",
  ".zip",
  ".docx",
  ".pptx",
  ".xlsx",
]);
const BLOCKED_MIMES = new Set([
  "text/html",
  "application/javascript",
  "text/javascript",
  "image/svg+xml",
  "application/x-msdownload",
  "application/x-sh",
]);

@Controller("attachments")
export class AttachmentsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  private configureCloudinary(): boolean {
    const cloudinaryUrl = this.configService.get<string>("CLOUDINARY_URL")?.trim();
    const cloudName = this.configService
      .get<string>("CLOUDINARY_CLOUD_NAME")
      ?.trim();
    const apiKey = this.configService.get<string>("CLOUDINARY_API_KEY")?.trim();
    const apiSecret = this.configService
      .get<string>("CLOUDINARY_API_SECRET")
      ?.trim();

    if (cloudinaryUrl) {
      cloudinary.config({ cloudinary_url: cloudinaryUrl, secure: true });
      return true;
    }

    if (cloudName && apiKey && apiSecret) {
      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
        secure: true,
      });
      return true;
    }

    return false;
  }

  private buildPublicUrl(filename: string): string {
    const base = (
      this.configService.get<string>("PUBLIC_API_URL") || "http://localhost:3002"
    ).replace(/\/$/, "");
    return `${base}/uploads/${filename}`;
  }

  private async uploadToStorage(
    file: Express.Multer.File,
  ): Promise<{ filename: string; url: string }> {
    const ext = extname(file.originalname || "").toLowerCase();
    const mime = (file.mimetype || "").toLowerCase();
    if (BLOCKED_MIMES.has(mime) || (ext && !ALLOWED_EXTENSIONS.has(ext))) {
      throw new BadRequestException("Unsupported file type");
    }

    if (this.configureCloudinary()) {
      const folder =
        this.configService.get<string>("CLOUDINARY_FOLDER")?.trim() ||
        "ai-study-hub";

      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder,
            resource_type: "auto",
          },
          (error, result) => {
            if (error || !result) {
              return reject(
                error || new Error("Cloudinary upload returned empty result"),
              );
            }
            resolve({
              filename: result.public_id,
              url: result.secure_url,
            });
          },
        );
        stream.end(file.buffer);
      });
    }

    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extname(file.originalname || "")}`;
    writeFileSync(join(uploadDir, unique), file.buffer);
    return {
      filename: unique,
      url: this.buildPublicUrl(unique),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post("upload")
  @UseInterceptors(
    FileInterceptor("file", { storage, limits: { fileSize: maxFileSize } }),
  )
  async uploadSingle(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException("No file uploaded");
    }
    const stored = await this.uploadToStorage(file);
    return this.prisma.attachment.create({
      data: {
        filename: stored.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url: stored.url,
      },
    });
  }

  @UseGuards(JwtAuthGuard)
  @Post("upload-multiple")
  @UseInterceptors(
    FilesInterceptor("files", 20, {
      storage,
      limits: { fileSize: maxFileSize },
    }),
  )
  async uploadMultiple(@UploadedFiles() files: Express.Multer.File[]) {
    if (!files || files.length === 0) {
      throw new BadRequestException("No files uploaded");
    }
    const created = await Promise.all(
      files.map(async (file) => {
        const stored = await this.uploadToStorage(file);
        return this.prisma.attachment.create({
          data: {
            filename: stored.filename,
            originalName: file.originalname,
            mimeType: file.mimetype,
            size: file.size,
            url: stored.url,
          },
        });
      }),
    );
    return { data: created };
  }
}
