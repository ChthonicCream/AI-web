import { Book1, Heart, Profile2User } from "iconsax-react";
import React from "react";

export const LIST_FOUNDATION = [
  {
    title: "Lớp học linh hoạt",
    description:
      "Các khóa học được thiết kế phù hợp với nhiều đối tượng và lịch trình, cho phép học viên tự do lựa chọn thời gian và tiến độ học tập phù hợp với bản thân.",
    icon: (
      <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[rgba(3,169,244,0.16)]">
        <Heart size={24} color="#0288D1" variant="Outline" />
      </div>
    ),
  },
  {
    title: "Học ở bất cứ đâu",
    description:
      "Chỉ cần có thiết bị kết nối internet, học viên có thể truy cập kho bài giảng phong phú của AI Study Hub mọi lúc, mọi nơi, đảm bảo quá trình học tập không bị gián đoạn.",
    icon: (
      <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[rgba(109,93,246,0.16)]">
        <Book1 size={24} color="#6D5DF6" variant="Outline" />
      </div>
    ),
  },
  {
    title: "Đội ngũ giảng viên giàu kinh nghiệm",
    description:
      "AI Study Hub quy tụ những giảng viên xuất sắc, có nhiều năm kinh nghiệm trong giảng dạy và nghiên cứu, cam kết mang đến những bài giảng chất lượng cao, dễ hiểu và truyền cảm hứng.",
    icon: (
      <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[rgba(76,175,80,0.16)]">
        <Profile2User size={24} color="#388E3C" variant="Outline" />
      </div>
    ),
  },
];
