"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Info } from "lucide-react";
import { Step1FormData, step1Schema } from "./schemas";
import { z } from "zod";
import { useCategory } from "@/hooks/queries/category/useCategory";
import { Card } from "@/components/ui/card";
import React, { useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import { useUploadFile } from "@/hooks/queries/course/useUploadFile";
import { Select as SelectMode } from "antd";
import CKEditorWrapper from "@/components/courses/editor/CKEditorWrapper";

interface Step1FormProps {
  onNext: (data: Step1FormData) => void;
  initialData?: Partial<Step1FormData>;
  schema?: z.ZodSchema<Step1FormData>;
}

export default function Step1Form({ onNext, initialData }: Step1FormProps) {
  const { data: categories } = useCategory();

  const inputRef = useRef<HTMLInputElement>(null);

  // Memoize defaultValues để tránh tạo object mới mỗi lần render
  const defaultValues: any = useMemo(
    () => ({
      title: initialData?.title || "",
      categoryId: initialData?.categoryId || "",
      slug: initialData?.slug || "",
      shortDescription: initialData?.shortDescription || "",
      thumbnail: initialData?.thumbnail || "",
      overview: initialData?.overview || [],
    }),
    [initialData],
  );

  const form = useForm<Step1FormData>({
    resolver: zodResolver(step1Schema),
    defaultValues, // Set defaultValues ngay từ đầu
  });

  // Chỉ reset form khi initialData thật sự thay đổi và khác với current values
  useEffect(() => {
    if (!initialData) return;

    const currentValues: any = form.getValues();
    const needsUpdate = Object.keys(defaultValues).some((key) => {
      return currentValues[key] !== defaultValues[key];
    });

    if (needsUpdate) {
      console.log("Init data Thay đổi--- Updating form");
      form.reset(defaultValues);
    }
  }, [initialData, defaultValues, form]);

  console.log("Value Step 1", form.getValues());

  const onSubmit = (data: Step1FormData) => {
    console.log("Submitted data:", data);
    onNext(data as any);
  };

  const { uploadFile } = useUploadFile();

  const handleUploadFile = (file: File, field: any) => {
    const formData = new FormData();
    formData.append("file", file);
    uploadFile.mutate(formData, {
      onSuccess: (response) => {
        console.log("response---", response);
        field.onChange(response.url);
      },
      onError: (error) => {
        console.error("Error uploading file:", error);
      },
    });
  };

  return (
    <Form {...form}>
      <Card className="p-8 bg-white shadow-sm border border-gray-200">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Chi tiết</h2>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Title Field */}
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  Tiêu đề
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="VD: Khóa học thiết kế web"
                    className="h-12 border-gray-300 focus:border-primary-main focus:ring-primary-main"
                    {...field}
                  />
                </FormControl>
                <p className="text-xs text-gray-500 flex items-center">
                  <Info className="w-3 h-3 mr-1" />
                  Tiêu đề đã dài tối đa 255 ký tự
                </p>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Danh mục */}
          <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
            <FormField
              control={form.control}
              name="categoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Danh mục
                  </FormLabel>
                  <FormControl>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value || ""} // Đảm bảo value không bị undefined
                    >
                      <SelectTrigger className="h-12 border-gray-300 focus:border-primary-main focus:ring-primary-main">
                        <SelectValue placeholder="Danh mục" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        {categories?.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Slug Field */}
          <FormField
            control={form.control}
            name="slug"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  Liên kết cố định
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="khoa-hoc-moi"
                    className="h-12 border-gray-300 focus:border-primary-main focus:ring-primary-main"
                    {...field}
                  />
                </FormControl>
                <p className="text-xs text-gray-500">
                  Xem trước:{" "}
                  <span className="text-blue-600">
                    https://ai-web-eight-swart.vercel.app/course/{field.value || "khoa-hoc-moi"}
                  </span>
                </p>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="overview"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  Overview
                </FormLabel>
                <FormControl>
                  <SelectMode
                    mode="tags"
                    size="large"
                    style={{ width: "100%" }}
                    placeholder="Tags Mode"
                    value={field.value || []} // Đảm bảo value không bị undefined
                    onChange={(value) => field.onChange(value)}
                    options={[]}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Description Field */}
          <FormField
            control={form.control}
            name="shortDescription"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  Giới thiệu
                </FormLabel>
                <FormControl>
                  <CKEditorWrapper
                    value={field.value || ""} // Đảm bảo value không bị undefined
                    onChange={field.onChange}
                    placeholder="Giới thiệu"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Thumbnail Upload */}
          <FormField
            control={form.control}
            name="thumbnail"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  Hình thu nhỏ
                </FormLabel>
                <FormControl>
                  <div
                    className="border-2 border-dashed bg-[#919EAB]/8 border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors cursor-pointer"
                    onClick={() => inputRef.current?.click()}
                  >
                    {!field?.value ? (
                      <div className="flex flex-col items-center">
                        <div className="w-16 h-16 bg-[#919EAB]/8 rounded-full flex items-center justify-center mb-4">
                          <Image
                            width={64}
                            height={64}
                            alt="image"
                            src="/images/upload.png"
                          />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                          Thả hoặc chọn tệp tin
                        </h3>
                        <p className="text-sm text-gray-500 mb-4">
                          Thả tệp tin vào đây hoặc nhấp để{" "}
                          <span className="text-blue-600 hover:underline cursor-pointer">
                            duyệt
                          </span>{" "}
                          từ máy tính
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <Image
                          src={field?.value}
                          alt="Thumbnail Preview"
                          width={1000}
                          height={600}
                          className="rounded-lg mb-4"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            field.onChange("");
                            if (inputRef.current) {
                              inputRef.current.value = "";
                            }
                          }}
                        >
                          Xóa
                        </Button>
                      </div>
                    )}
                    {uploadFile.isPending ? (
                      <div>Loading...</div>
                    ) : (
                      <input
                        type="file"
                        accept="image/*"
                        ref={inputRef}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleUploadFile(file, field);
                          }
                        }}
                        className="hidden"
                        id="thumbnail-upload"
                      />
                    )}
                  </div>
                </FormControl>
                <p className="text-xs text-gray-500">
                  <span className="font-medium">Kích thước:</span> 700x430
                  pixel, <span className="font-medium">Hỗ trợ tệp:</span> JPG,
                  JPEG, PNG, GIF, WEBP
                </p>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              className="px-8 border-[#919EAB52]/32 text-primary-contrastText"
              onClick={() => form.reset(defaultValues)} // Reset về defaultValues thay vì form.reset()
            >
              Hủy bỏ
            </Button>
            <Button
              type="submit"
              disabled={uploadFile.isPending}
              className="px-8 bg-[#212B36] hover:bg-blue-700 text-[#FFFFFF]"
            >
              Tiếp tục
            </Button>
          </div>
        </form>
      </Card>
    </Form>
  );
}
