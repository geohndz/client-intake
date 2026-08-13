"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist, createJSONStorage, type StateStorage } from "zustand/middleware";
import {
  emptyQuestionnaire,
  type QuestionnaireData,
} from "@/lib/questionnaire/schema";
import { migrateStepId, type StepId } from "@/lib/questionnaire/steps";

type PendingUpload = QuestionnaireData["pendingUploads"][number];

type QuestionnaireStore = {
  data: QuestionnaireData;
  stepId: StepId;
  submissionId: string | null;
  inquiryId: string | null;
  setStep: (id: StepId) => void;
  patch: <K extends keyof QuestionnaireData>(
    key: K,
    value: Partial<QuestionnaireData[K]> | QuestionnaireData[K]
  ) => void;
  setData: (data: QuestionnaireData) => void;
  addUpload: (upload: PendingUpload) => void;
  removeUpload: (id: string) => void;
  setSubmission: (projectId: string, inquiryId: string) => void;
  reset: () => void;
};

function debounceStorage(storage: Storage, ms: number): StateStorage {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pending: { name: string; value: string } | null = null;

  const flush = () => {
    if (!pending) return;
    storage.setItem(pending.name, pending.value);
    pending = null;
  };

  if (typeof window !== "undefined") {
    window.addEventListener("pagehide", flush);
  }

  return {
    getItem: (name) =>
      storage.getItem(name) ??
      storage.getItem("gh-questionnaire-draft-v2") ??
      storage.getItem("gh-questionnaire-draft"),
    setItem: (name, value) => {
      pending = { name, value };
      if (timer) clearTimeout(timer);
      timer = setTimeout(flush, ms);
    },
    removeItem: (name) => {
      if (timer) clearTimeout(timer);
      pending = null;
      storage.removeItem(name);
    },
  };
}

type Persisted = {
  data?: QuestionnaireData & {
    about?: QuestionnaireData["about"] & {
      primaryDecisionMaker?: QuestionnaireData["final"]["primaryDecisionMaker"];
      otherDecisionMakers?: string;
    };
  };
  stepId?: StepId | string;
  inquiryId?: string | null;
  submissionId?: string | null;
};

function migratePersisted(persisted: unknown): Persisted {
  const raw = (persisted ?? {}) as Persisted;
  const data = {
    ...emptyQuestionnaire(),
    ...(raw.data ?? {}),
    about: { ...emptyQuestionnaire().about, ...(raw.data?.about ?? {}) },
    business: { ...emptyQuestionnaire().business, ...(raw.data?.business ?? {}) },
    project: { ...emptyQuestionnaire().project, ...(raw.data?.project ?? {}) },
    goals: { ...emptyQuestionnaire().goals, ...(raw.data?.goals ?? {}) },
    creative: { ...emptyQuestionnaire().creative, ...(raw.data?.creative ?? {}) },
    deliverables: {
      ...emptyQuestionnaire().deliverables,
      ...(raw.data?.deliverables ?? {}),
    },
    timeline: { ...emptyQuestionnaire().timeline, ...(raw.data?.timeline ?? {}) },
    final: { ...emptyQuestionnaire().final, ...(raw.data?.final ?? {}) },
    pendingUploads: raw.data?.pendingUploads ?? [],
  } as QuestionnaireData;

  const legacyAbout = raw.data?.about;
  if (legacyAbout?.primaryDecisionMaker && !data.final.primaryDecisionMaker) {
    data.final = {
      ...data.final,
      primaryDecisionMaker: legacyAbout.primaryDecisionMaker,
      otherDecisionMakers:
        data.final.otherDecisionMakers || legacyAbout.otherDecisionMakers || "",
    };
  }

  const stepId = migrateStepId(raw.stepId);

  return {
    data,
    stepId: stepId === "submitted" ? "about" : stepId,
    inquiryId: raw.inquiryId ?? null,
    submissionId: raw.submissionId ?? null,
  };
}

export const useQuestionnaireStore = create<QuestionnaireStore>()(
  persist(
    (set) => ({
      data: emptyQuestionnaire(),
      stepId: "about",
      submissionId: null,
      inquiryId: null,
      setStep: (id) => set({ stepId: id }),
      patch: (key, value) =>
        set((state) => ({
          data: {
            ...state.data,
            [key]:
              typeof value === "object" &&
              value !== null &&
              !Array.isArray(value)
                ? { ...(state.data[key] as object), ...value }
                : value,
          },
        })),
      setData: (data) => set({ data }),
      addUpload: (upload) =>
        set((state) => ({
          data: {
            ...state.data,
            pendingUploads: [...state.data.pendingUploads, upload],
            creative:
              upload.category === "inspiration"
                ? {
                    ...state.data.creative,
                    inspirationFileIds: [
                      ...state.data.creative.inspirationFileIds,
                      upload.id,
                    ],
                  }
                : state.data.creative,
            deliverables:
              upload.category === "asset"
                ? {
                    ...state.data.deliverables,
                    assetFileIds: [
                      ...state.data.deliverables.assetFileIds,
                      upload.id,
                    ],
                  }
                : state.data.deliverables,
          },
        })),
      removeUpload: (id) =>
        set((state) => ({
          data: {
            ...state.data,
            pendingUploads: state.data.pendingUploads.filter((u) => u.id !== id),
            creative: {
              ...state.data.creative,
              inspirationFileIds: state.data.creative.inspirationFileIds.filter(
                (x) => x !== id
              ),
            },
            deliverables: {
              ...state.data.deliverables,
              assetFileIds: state.data.deliverables.assetFileIds.filter(
                (x) => x !== id
              ),
            },
          },
        })),
      setSubmission: (projectId, inquiryId) =>
        set({ submissionId: projectId, inquiryId, stepId: "submitted" }),
      reset: () =>
        set({
          data: emptyQuestionnaire(),
          stepId: "about",
          submissionId: null,
          inquiryId: null,
        }),
    }),
    {
      name: "gh-questionnaire-draft-v3",
      version: 3,
      storage: createJSONStorage(() => {
        if (typeof window === "undefined") {
          return {
            getItem: () => null,
            setItem: () => {},
            removeItem: () => {},
          };
        }
        return debounceStorage(window.localStorage, 400);
      }),
      partialize: (state) => ({
        data: state.data,
        stepId: state.stepId,
        inquiryId: state.inquiryId,
        submissionId: state.submissionId,
      }),
      migrate: (persisted) => migratePersisted(persisted),
    }
  )
);

export function useQuestionnaireHydrated() {
  const [hydrated, setHydrated] = useState(
    useQuestionnaireStore.persist.hasHydrated()
  );

  useEffect(() => {
    const unsub = useQuestionnaireStore.persist.onFinishHydration(() => {
      setHydrated(true);
    });
    if (useQuestionnaireStore.persist.hasHydrated()) setHydrated(true);
    return unsub;
  }, []);

  return hydrated;
}
