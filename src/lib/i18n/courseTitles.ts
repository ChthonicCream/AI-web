import { UILocale, useLanguageStore } from "@/store/slices/language.slice";

export interface CourseLocalizedMeta {
  title: string;
  category: string;
  shortDescription?: string;
}

export const COURSE_EN_MAP: Record<string, CourseLocalizedMeta> = {
  "lam-quen-voi-tri-tue-nhan-tao": {
    title: "Introduction to Artificial Intelligence",
    category: "AI Foundations",
    shortDescription:
      "Explore the fundamentals of Artificial Intelligence through relatable examples, hands-on practice, and creative mini-projects.",
  },
  "kham-pha-robot-thong-minh": {
    title: "Exploring Smart Robots",
    category: "Smart Robotics",
    shortDescription:
      "Discover how smart robots sense, think, and act using interactive examples and beginner-friendly projects.",
  },
  "tu-duy-logic-va-nhan-dien-quy-luat": {
    title: "Logical Thinking & Pattern Recognition",
    category: "Logic & Patterns",
    shortDescription:
      "Build core logical reasoning and pattern-recognition skills that power modern AI systems.",
  },
  "sang-tao-truyen-tranh-voi-ai": {
    title: "Creating Comics with AI",
    category: "Creative AI",
    shortDescription:
      "Design storylines, characters, and illustrated comic panels using creative AI workflows.",
  },
  "ung-dung-ai-trong-cuoc-song": {
    title: "AI Applications in Everyday Life",
    category: "Everyday AI",
    shortDescription:
      "See how AI transforms daily study, communication, health, and entertainment through practical examples.",
  },
  "ky-nang-su-dung-ai-co-ban": {
    title: "Essential AI Productivity Skills",
    category: "AI Literacy",
    shortDescription:
      "Learn practical prompting, fact-checking, and responsible AI workflows for school and work.",
  },
  "nhap-mon-du-lieu-va-phan-tich-du-lieu": {
    title: "Introduction to Data & Analytics",
    category: "Data Foundations",
    shortDescription:
      "Understand how data is collected, cleaned, visualized, and turned into useful insights.",
  },
  "nhap-mon-hoc-may-machine-learning": {
    title: "Introduction to Machine Learning",
    category: "Machine Learning",
    shortDescription:
      "Learn the core concepts of supervised and unsupervised learning with clear analogies and experiments.",
  },
  "lap-trinh-tro-choi-voi-ai": {
    title: "Game Programming with AI",
    category: "AI Game Dev",
    shortDescription:
      "Build interactive mini-games powered by simple AI behaviors and creative logic.",
  },
  "lap-trinh-robot-co-ban": {
    title: "Basic Robot Programming",
    category: "Robotics Programming",
    shortDescription:
      "Program basic robot movement, sensors, and decision loops step by step.",
  },
  "lap-trinh-python-co-ban": {
    title: "Python Programming Fundamentals",
    category: "Python Fundamentals",
    shortDescription:
      "Write your first Python programs covering variables, loops, functions, and data structures.",
  },
  "phan-tich-du-lieu-voi-python": {
    title: "Data Analysis with Python",
    category: "Data Analysis",
    shortDescription:
      "Analyze real datasets using Python, pandas, and visual charts to uncover meaningful patterns.",
  },
  "lap-trinh-hoc-may-voi-python": {
    title: "Machine Learning with Python",
    category: "Python ML",
    shortDescription:
      "Train, evaluate, and iterate on practical machine learning models using Python.",
  },
  "ung-dung-ai-tao-sinh-generative-ai": {
    title: "Applied Generative AI",
    category: "Generative AI",
    shortDescription:
      "Master practical Generative AI tools for writing, ideation, images, and automated workflows.",
  },
  "phat-trien-du-an-ai-thuc-te": {
    title: "Real-World AI Project Development",
    category: "AI Capstone Projects",
    shortDescription:
      "Plan, build, test, and present a complete end-to-end AI project from scratch.",
  },
  "prompt-engineering-va-ai-agents": {
    title: "Prompt Engineering & Building AI Agents",
    category: "AI Agents & Prompting",
    shortDescription:
      "Master the R-C-T-F framework, Few-shot prompting, Chain-of-Thought, and tool-calling AI agents.",
  },
  "xay-dung-web-app-ai-voi-nextjs-va-llm": {
    title: "Building AI Web Apps with Next.js & LLM APIs",
    category: "AI Web Engineering",
    shortDescription:
      "Go from secure API-key Route Handlers and SSE streaming to RAG document retrieval and production deployment.",
  },
  "toan-va-tu-duy-thuat-toan-cho-ai": {
    title: "Math & Algorithmic Thinking for AI",
    category: "AI Math & Algorithms",
    shortDescription:
      "Understand the intuitive math behind AI: vectors, cosine similarity, Bayes theorem, gradient descent, and optimization.",
  },
  "ai-fundamentals-english": {
    title: "AI & Machine Learning Fundamentals (English)",
    category: "English AI Track",
  },
  "practical-python-for-data-and-ai-en": {
    title: "Practical Python for Data Science & AI (English)",
    category: "English AI Track",
  },
  "building-llm-apps-and-ai-agents-en": {
    title: "Building Production LLM Apps & AI Agents (English)",
    category: "English AI Track",
  },
};

const CATEGORY_VI_TO_EN: Record<string, string> = {
  "toán & thuật toán ai": "AI Math & Algorithms",
  "phát triển web app ai": "AI Web Engineering",
  "ai agents & prompt engineering": "AI Agents & Prompting",
  "phát triển dự án ai thực tế": "AI Capstone Projects",
  "ứng dụng ai tạo sinh (generative ai)": "Generative AI",
  "lập trình học máy với python": "Python ML",
  "phân tích dữ liệu với python": "Data Analysis",
  "lập trình python cơ bản": "Python Fundamentals",
  "lập trình robot cơ bản": "Robotics Programming",
  "lập trình trò chơi với ai": "AI Game Dev",
  "nhập môn học máy (machine learning)": "Machine Learning",
  "nhập môn dữ liệu và phân tích dữ liệu": "Data Foundations",
  "kỹ năng sử dụng ai cơ bản": "AI Literacy",
  "ứng dụng ai trong cuộc sống": "Everyday AI",
  "sáng tạo truyện tranh với ai": "Creative AI",
  "tư duy logic và nhận diện quy luật": "Logic & Patterns",
  "khám phá robot thông minh": "Smart Robotics",
  "làm quen với trí tuệ nhân tạo": "AI Foundations",
  "english ai track": "English AI Track",
};

const CATEGORY_SLUG_TO_EN: Record<string, string> = {
  "toan-va-thuat-toan-ai": "AI Math & Algorithms",
  "phat-trien-web-app-ai": "AI Web Engineering",
  "ai-agents-va-prompt-engineering": "AI Agents & Prompting",
  "english-ai-track": "English AI Track",
};

export function localizeCourseTitle(
  slug: string | undefined,
  fallbackTitle: string | undefined,
  locale: UILocale,
): string {
  if (locale !== "en") return fallbackTitle || "";
  if (slug && COURSE_EN_MAP[slug]?.title) return COURSE_EN_MAP[slug].title;
  return fallbackTitle || "";
}

export function localizeCourseShortDescription(
  slug: string | undefined,
  fallbackDesc: string | undefined,
  locale: UILocale,
): string {
  if (locale !== "en") return fallbackDesc || "";
  if (slug && COURSE_EN_MAP[slug]?.shortDescription) {
    return COURSE_EN_MAP[slug].shortDescription!;
  }
  return fallbackDesc || "";
}

export function localizeCategoryTitle(
  slugOrTitle: string | undefined,
  fallbackTitle: string | undefined,
  locale: UILocale,
): string {
  if (locale !== "en") return fallbackTitle || slugOrTitle || "";
  if (slugOrTitle) {
    if (COURSE_EN_MAP[slugOrTitle]?.category) {
      return COURSE_EN_MAP[slugOrTitle].category;
    }
    if (CATEGORY_SLUG_TO_EN[slugOrTitle]) {
      return CATEGORY_SLUG_TO_EN[slugOrTitle];
    }
    const normalized = slugOrTitle.trim().toLowerCase();
    if (CATEGORY_VI_TO_EN[normalized]) {
      return CATEGORY_VI_TO_EN[normalized];
    }
  }
  if (fallbackTitle) {
    const normalized = fallbackTitle.trim().toLowerCase();
    if (CATEGORY_VI_TO_EN[normalized]) {
      return CATEGORY_VI_TO_EN[normalized];
    }
  }
  return fallbackTitle || slugOrTitle || "";
}

export function localizeBadge(
  badge: string | undefined,
  locale: UILocale,
): string {
  if (!badge) return "";
  const key = badge.trim().toUpperCase();
  const map: Record<string, { vi: string; en: string }> = {
    NEW: { vi: "Mới", en: "New" },
    BEST_SELLER: { vi: "Bán chạy", en: "Best Seller" },
    FEATURED: { vi: "Nổi bật", en: "Featured" },
    HOT: { vi: "Hot", en: "Hot" },
  };
  return map[key]?.[locale] || badge;
}

export function formatInstructorLabel(
  instructor: string | undefined,
  prefix: string,
): string {
  if (!instructor) return "";
  const stripped = instructor
    .replace(/^(Giảng viên|Giáo viên|Instructor|Teacher)\s*:\s*/i, "")
    .trim();
  if (!stripped) return "";
  return `${prefix}: ${stripped}`;
}

export function getLocaleSync(): UILocale {
  return useLanguageStore.getState().locale;
}
