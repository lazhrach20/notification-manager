"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { evaluate, getPreferences, updatePreferences } from "./api";
import type {
  EvaluateRequest,
  PostPreferencesRequest,
  PreferencesResponse,
} from "./types";

export const queryKeys = {
  preferences: (userId: string) => ["preferences", userId] as const,
};

export function usePreferences(userId: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.preferences(userId),
    queryFn: () => getPreferences(userId),
    enabled: enabled && userId.trim().length > 0,
  });
}

export function useUpdatePreferences(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: PostPreferencesRequest) =>
      updatePreferences(userId, body),
    onSuccess: (data: PreferencesResponse) => {
      queryClient.setQueryData(queryKeys.preferences(userId), data);
    },
  });
}

export function useEvaluate() {
  return useMutation({
    mutationFn: (body: EvaluateRequest) => evaluate(body),
  });
}
