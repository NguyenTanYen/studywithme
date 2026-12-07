"use client";

import type { SelectHTMLAttributes } from "react";

/** select tự submit form cha khi đổi giá trị (form GET => URL có thể chia sẻ) */
export function AutoSubmitSelect(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} onChange={(e) => e.currentTarget.form?.requestSubmit()} />;
}
