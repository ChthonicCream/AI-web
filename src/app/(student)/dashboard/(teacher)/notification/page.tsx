"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCoursesCMS } from "@/hooks/queries/course/useCourses";
import { Table } from "antd";
import "antd/dist/reset.css";
import { Edit, Trash } from "iconsax-react";
import { MailCheck, MailWarning, Send } from "lucide-react";
import toast from "react-hot-toast";

type EmailStatus = "sent" | "unconfigured" | "failed" | "local";

interface AnnouncementItem {
  key: string;
  date: string;
  time: string;
  createdAtMs: number;
  title: string;
  course: string;
  message: string;
  recipients: string[];
  emailStatus: EmailStatus;
  emailNote?: string;
}

const STORAGE_KEY = "aish_teacher_announcements_v1";

const DEFAULT_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    key: "1",
    date: "12/01/2025",
    time: "09:00",
    createdAtMs: 1736647200000,
    title: "Cập nhật bài giảng mới tuần này",
    course: "Tất cả khóa học",
    message: "Các bài thực hành mới đã được mở khóa trong mục bài học.",
    recipients: [],
    emailStatus: "local",
  },
];

function parseRecipientEmails(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(/[\s,;]+/)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );
}

function NotificationPage() {
  const { data: cmsCourses } = useCoursesCMS({ page: 1, limit: 50 });

  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(
    DEFAULT_ANNOUNCEMENTS,
  );
  const [hasLoadedStorage, setHasLoadedStorage] = useState(false);
  const [courseFilter, setCourseFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const [emailFilter, setEmailFilter] = useState("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("Tất cả khóa học");
  const [message, setMessage] = useState("");
  const [recipientsRaw, setRecipientsRaw] = useState("");
  const [sendEmailRealtime, setSendEmailRealtime] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setAnnouncements(parsed);
        }
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setHasLoadedStorage(true);
    }
  }, []);

  useEffect(() => {
    if (!hasLoadedStorage) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(announcements));
    } catch {
      // Ignore storage quota errors
    }
  }, [announcements, hasLoadedStorage]);

  const courseOptions = useMemo(() => {
    const names = new Set<string>(["Tất cả khóa học"]);
    cmsCourses?.data?.forEach((c) => {
      if (c?.title) names.add(c.title);
    });
    announcements.forEach((a) => {
      if (a.course) names.add(a.course);
    });
    return Array.from(names);
  }, [cmsCourses, announcements]);

  const filteredData = useMemo(() => {
    const filtered = announcements.filter((item) => {
      if (courseFilter !== "all" && item.course !== courseFilter) return false;
      if (emailFilter === "sent" && item.emailStatus !== "sent") return false;
      if (emailFilter === "local" && item.emailStatus === "sent") return false;
      return true;
    });

    return [...filtered].sort((a, b) =>
      sortOrder === "oldest"
        ? a.createdAtMs - b.createdAtMs
        : b.createdAtMs - a.createdAtMs,
    );
  }, [announcements, courseFilter, sortOrder, emailFilter]);

  const openCreateModal = () => {
    setEditingKey(null);
    setTitle("");
    setCourse("Tất cả khóa học");
    setMessage("");
    setRecipientsRaw("");
    setSendEmailRealtime(true);
    setIsModalOpen(true);
  };

  const openEditModal = (record: AnnouncementItem) => {
    setEditingKey(record.key);
    setTitle(record.title);
    setCourse(record.course);
    setMessage(record.message);
    setRecipientsRaw(record.recipients.join(", "));
    setSendEmailRealtime(record.recipients.length > 0);
    setIsModalOpen(true);
  };

  const handleDelete = (key: string) => {
    setAnnouncements((prev) => prev.filter((item) => item.key !== key));
    toast.success("Đã xóa thông báo.");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      toast.error("Vui lòng nhập đầy đủ tiêu đề và nội dung thông báo.");
      return;
    }

    const recipients = parseRecipientEmails(recipientsRaw);
    if (sendEmailRealtime && recipients.length === 0) {
      toast.error(
        "Vui lòng nhập ít nhất 1 email người nhận hoặc tắt tùy chọn gửi email.",
      );
      return;
    }

    setIsSubmitting(true);
    let emailStatus: EmailStatus = "local";
    let emailNote = "Lưu nội bộ";

    try {
      if (sendEmailRealtime && recipients.length > 0) {
        const res = await fetch("/api/notifications/email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "announcement",
            recipients,
            subject: title.trim(),
            message: message.trim(),
            courseTitle: course,
          }),
        });
        const data = await res.json().catch(() => ({}));

        if (res.ok && data?.ok) {
          emailStatus = "sent";
          emailNote = `Đã gửi tới ${recipients.length} email`;
          toast.success(`Đã gửi email thời gian thực tới ${recipients.length} người nhận!`);
        } else if (res.status === 503 && data?.configured === false) {
          emailStatus = "unconfigured";
          emailNote = "Thiếu RESEND_API_KEY";
          toast.error(
            "Đã lưu thông báo, nhưng server chưa cấu hình RESEND_API_KEY để gửi email.",
          );
        } else {
          emailStatus = "failed";
          emailNote = data?.error || "Lỗi gửi email";
          toast.error(data?.error || "Không thể gửi email, đã lưu thông báo cục bộ.");
        }
      } else {
        toast.success(
          editingKey ? "Đã cập nhật thông báo." : "Đã tạo thông báo mới.",
        );
      }

      const now = new Date();
      const dateStr = now.toLocaleDateString("vi-VN");
      const timeStr = now.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      });

      if (editingKey) {
        setAnnouncements((prev) =>
          prev.map((item) =>
            item.key === editingKey
              ? {
                  ...item,
                  title: title.trim(),
                  course,
                  message: message.trim(),
                  recipients,
                  emailStatus,
                  emailNote,
                }
              : item,
          ),
        );
      } else {
        const newItem: AnnouncementItem = {
          key: `${Date.now()}`,
          date: dateStr,
          time: timeStr,
          createdAtMs: now.getTime(),
          title: title.trim(),
          course,
          message: message.trim(),
          recipients,
          emailStatus,
          emailNote,
        };
        setAnnouncements((prev) => [newItem, ...prev]);
      }

      setIsModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderEmailBadge = (record: AnnouncementItem) => {
    switch (record.emailStatus) {
      case "sent":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
            <MailCheck size={13} />
            {record.emailNote || "Đã gửi email"}
          </span>
        );
      case "unconfigured":
      case "failed":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
            <MailWarning size={13} />
            {record.emailNote || "Chưa gửi email"}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
            Nội bộ
          </span>
        );
    }
  };

  const columns = [
    {
      title: "Ngày",
      dataIndex: "date",
      key: "date",
      width: 150,
      render: (_: unknown, record: AnnouncementItem) => (
        <div>
          <div className="font-medium text-[15px] text-[#222]">{record.date}</div>
          <div className="text-xs text-[#637381] mt-1">{record.time}</div>
        </div>
      ),
    },
    {
      title: "Thông báo",
      dataIndex: "title",
      key: "title",
      render: (_: unknown, record: AnnouncementItem) => (
        <div>
          <div className="font-semibold text-[#222] text-[15px]">
            {record.title}
          </div>
          <div className="text-sm text-[#454F5B] mt-1 line-clamp-2">
            {record.message}
          </div>
          <div className="text-xs text-[#919EAB] mt-1">
            Khóa học: {record.course}
          </div>
        </div>
      ),
    },
    {
      title: "Email thời gian thực",
      key: "emailStatus",
      width: 190,
      render: (_: unknown, record: AnnouncementItem) => renderEmailBadge(record),
    },
    {
      title: "",
      key: "action",
      width: 96,
      align: "right" as const,
      render: (_: unknown, record: AnnouncementItem) => (
        <div className="flex gap-2 justify-end">
          <button
            type="button"
            onClick={() => openEditModal(record)}
            className="p-2 hover:bg-[#F4F6F8] rounded cursor-pointer"
            title="Sửa"
          >
            <Edit size={20} color="#2F57EF" />
          </button>
          <button
            type="button"
            onClick={() => handleDelete(record.key)}
            className="p-2 hover:bg-[#F4F6F8] rounded cursor-pointer"
            title="Xóa"
          >
            <Trash size={20} color="#F44336" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 rounded-2xl box-shadow-page">
      <div className="max-w-5xl mx-auto">
        <div className="font-bold text-[20px] mb-4 text-[#222]">Thông báo</div>

        {/* Box tạo thông báo */}
        <div className="bg-[#F4F6F8] rounded-xl flex flex-col md:flex-row md:items-center md:justify-between px-6 py-5 mb-6">
          <div>
            <div className="font-semibold text-[16px] text-[#222]">
              Tạo thông báo & gửi email thời gian thực
            </div>
            <div className="text-xs text-[#637381] mt-1">
              Thông báo cho học viên trên dashboard và gửi email qua Resend API (/api/notifications/email)
            </div>
          </div>
          <Button
            type="button"
            onClick={openCreateModal}
            className="mt-4 md:mt-0 bg-[#212B36] hover:bg-[#454F5B] font-semibold text-[14px] h-9 px-6 py-2 rounded-lg text-[#FFFFFF] cursor-pointer"
          >
            <span className="text-[#FFFFFF] flex items-center gap-2">
              <Send size={15} />
              Thêm thông báo mới
            </span>
          </Button>
        </div>

        {/* Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-2">
          <div className="flex-1">
            <div className="text-sm font-semibold pb-2">Khoá học</div>
            <Select value={courseFilter} onValueChange={setCourseFilter}>
              <SelectTrigger className="w-full h-[48px] border-[#E7E9ED] bg-white text-[#222] text-[15px]">
                <SelectValue placeholder="Tất cả" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                {courseOptions.map((opt) => (
                  <SelectItem key={opt} value={opt}>
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex-1">
            <div className="text-sm font-semibold pb-2">Sắp xếp</div>
            <Select value={sortOrder} onValueChange={setSortOrder}>
              <SelectTrigger className="w-full h-[48px] border-[#E7E9ED] bg-white text-[#222] text-[15px]">
                <SelectValue placeholder="Mặc định" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Mới nhất</SelectItem>
                <SelectItem value="oldest">Cũ nhất</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex-1">
            <div className="text-sm font-semibold pb-2">Trạng thái email</div>
            <Select value={emailFilter} onValueChange={setEmailFilter}>
              <SelectTrigger className="w-full h-[48px] border-[#E7E9ED] bg-white text-[#222] text-[14px]">
                <SelectValue placeholder="Tất cả" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="sent">Đã gửi email</SelectItem>
                <SelectItem value="local">Chưa gửi / Nội bộ</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl overflow-hidden border border-[#E7E9ED] mt-8">
          <Table
            dataSource={filteredData}
            columns={columns}
            pagination={false}
            rowClassName={() =>
              "!bg-white hover:!bg-[#F4F6F8] border-b border-[#F4F6F8]"
            }
            className="custom-ant-table"
          />
        </div>
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[560px] p-6">
          <DialogHeader>
            <DialogTitle className="text-left text-xl">
              {editingKey ? "Chỉnh sửa thông báo" : "Tạo thông báo mới"}
            </DialogTitle>
            <DialogDescription className="text-left">
              Lưu thông báo và tùy chọn gửi email tức thời tới học viên qua Resend.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div>
              <label className="block text-sm font-medium mb-1">Tiêu đề</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Lịch livestream ôn tập tuần 3"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Khóa học</label>
              <Select value={course} onValueChange={setCourse}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Chọn khóa học" />
                </SelectTrigger>
                <SelectContent>
                  {courseOptions.map((opt) => (
                    <SelectItem key={opt} value={opt}>
                      {opt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Nội dung</label>
              <Textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Nhập nội dung thông báo gửi cho học viên..."
                required
              />
            </div>

            <div className="rounded-lg border border-gray-200 p-3 bg-gray-50 space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendEmailRealtime}
                  onChange={(e) => setSendEmailRealtime(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
                Gửi email thời gian thực qua Resend
              </label>
              {sendEmailRealtime && (
                <div>
                  <label className="block text-xs text-gray-600 mb-1">
                    Danh sách email người nhận (cách nhau bởi dấu phẩy hoặc xuống dòng)
                  </label>
                  <Textarea
                    rows={2}
                    value={recipientsRaw}
                    onChange={(e) => setRecipientsRaw(e.target.value)}
                    placeholder="student1@example.com, student2@example.com"
                  />
                </div>
              )}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => setIsModalOpen(false)}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-primary-main text-white"
              >
                <span className="text-white">
                  {isSubmitting
                    ? "Đang xử lý..."
                    : editingKey
                      ? "Lưu thay đổi"
                      : "Đăng thông báo"}
                </span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default NotificationPage;
