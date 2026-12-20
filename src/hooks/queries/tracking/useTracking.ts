import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { trackingAPI } from "@/api/endpoints/tracking.api";
import { courseKeys } from "../course/useCourses";
import toast from "react-hot-toast";
import { getLocaleSync } from "@/lib/i18n/courseTitles";

export const useTrackingQuiz = (courseId: string, lessonId: string) => {
  return useQuery({
    queryKey: ["courseId", courseId, lessonId],
    queryFn: () => trackingAPI.getQuizTracking(courseId, lessonId),
    enabled: !!courseId && !!lessonId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useHistoryTrackingQuiz = (courseId: string, lessonId: string, attemptId: string) => {
  return useQuery({
    queryKey: ["courseId", courseId, lessonId, attemptId],
    queryFn: () => trackingAPI.getHistoryQuizTracking(courseId, lessonId, attemptId),
    enabled: !!courseId && !!lessonId && !!attemptId,
    staleTime: 5 * 60 * 1000,
  });
};

export const usePracticeTracking = (courseId: string, lessonId: string) => {
  return useQuery({
    queryKey: ["PracticeTracking", courseId, lessonId],
    queryFn: () => trackingAPI.getPracticeTracking(courseId, lessonId),
    enabled: !!courseId && !!lessonId,
    staleTime: 5 * 60 * 1000,
  });
};


export const useCreateAttemptsQuiz = (courseId: string, lessonId: string) => {
  return useMutation({
    mutationFn: () => trackingAPI.createQuizAttempts(courseId, lessonId),
  });
};

export const useSubmitQuiz = (courseId: string, lessonId: string, attemptId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: any) => trackingAPI.submitQuizAttempts(courseId, lessonId, attemptId, data),
    onSuccess: () => {
      toast.success(
        getLocaleSync() === "en"
          ? "Quiz submitted successfully!"
          : "Nộp bài kiểm tra thành công!",
      );

      queryClient.invalidateQueries({
        queryKey: courseKeys.modulesForUser(courseId),
      });
      queryClient.invalidateQueries({
        queryKey: ["courseId", courseId, lessonId],
      });
    },
  });
};

export const useSubmitPracticeWriting = (courseId: string, lessonId: string) => {
  return useMutation({
    mutationFn: (data: any) => trackingAPI.submitPracticeWriting(courseId, lessonId, data),
    onSuccess: () => {
      toast.success(
        getLocaleSync() === "en"
          ? "Exercise submitted successfully!"
          : "Nộp bài tập thành công!",
      );
    },
  });
};

export const useSubmitPracticeFile = (courseId: string, lessonId: string) => {
  return useMutation({
    mutationFn: (data: any) => trackingAPI.submitPracticeFile(courseId, lessonId, data),
    onSuccess: () => {
      toast.success(
        getLocaleSync() === "en"
          ? "Exercise submitted successfully!"
          : "Nộp bài tập thành công!",
      );
    },
  });
};
