import { Suspense } from "react";
import type { Metadata } from "next";
import { LessonSession } from "@/components/lesson-session";

export const metadata: Metadata = {
  title: "Guided Lesson · Manabi",
  description:
    "Learn new vocabulary, verbs, and grammar in bite-sized lessons before practicing them in spaced repetition.",
};

export default function LessonPage() {
  return (
    <Suspense fallback={<div className="h-72 animate-pulse rounded-xl bg-muted" />}>
      <LessonSession />
    </Suspense>
  );
}
