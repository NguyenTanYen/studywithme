import type { DocType } from "@/db/schema";

export const SITE_NAME = "StudyWithMe";
export const SITE_TAGLINE = "Tài liệu, slide bài giảng và đề thi từ lớp 1 đến lớp 12";

export const GRADES = Array.from({ length: 12 }, (_, i) => i + 1);

export const GRADE_LEVELS = [
  { key: "tieu-hoc", label: "Tiểu học", grades: [1, 2, 3, 4, 5] },
  { key: "thcs", label: "Trung học cơ sở", grades: [6, 7, 8, 9] },
  { key: "thpt", label: "Trung học phổ thông", grades: [10, 11, 12] },
] as const;

export const DOC_TYPES: { value: DocType; label: string; description: string }[] = [
  { value: "tai_lieu", label: "Tài liệu", description: "Lý thuyết, tóm tắt kiến thức, bài tập tham khảo" },
  { value: "slide", label: "Slide bài giảng", description: "Bài giảng trình chiếu theo từng chủ đề" },
  { value: "de_thi", label: "Đề thi – Kiểm tra", description: "Đề kiểm tra, đề thi kèm đáp án" },
];

export const DOC_TYPE_LABEL: Record<DocType, string> = {
  tai_lieu: "Tài liệu",
  slide: "Slide",
  de_thi: "Đề thi",
};

export const PAGE_SIZE = 12;

// Định dạng file cho phép tải lên
export const ALLOWED_EXTENSIONS = [
  "pdf", "doc", "docx", "ppt", "pptx", "xls", "xlsx", "txt", "zip", "rar", "png", "jpg", "jpeg",
];

export function isValidGrade(n: number) {
  return Number.isInteger(n) && n >= 1 && n <= 12;
}
