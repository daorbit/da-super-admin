"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { useStepUp } from "@/features/auth/components/StepUpProvider";
import { idleState, type ActionState } from "@/lib/action-state";
import { notify } from "@/lib/notify";

type ServerAction = (state: ActionState, formData: FormData) => Promise<ActionState>;

type Options = {
  onSuccess?: (state: Extract<ActionState, { status: "success" }>) => void;
  silentSuccess?: boolean;
};

export function useAdminAction(action: ServerAction, options: Options = {}) {
  const [state, dispatch, pending] = useActionState(action, idleState);
  const { requestStepUp } = useStepUp();
  const lastSubmission = useRef<FormData | null>(null);
  const handledAt = useRef(0);
  const optionsRef = useRef(options);

  useEffect(() => {
    optionsRef.current = options;
  });

  useEffect(() => {
    if (state.status === "idle" || state.at === handledAt.current) return;
    handledAt.current = state.at;

    if (state.status === "success") {
      if (!optionsRef.current.silentSuccess) notify.success(state.message);
      optionsRef.current.onSuccess?.(state);
    } else if (state.status === "error") {
      notify.error(state.message);
    } else if (state.status === "step_up") {
      void requestStepUp().then((confirmed) => {
        const submission = lastSubmission.current;
        if (confirmed && submission) startTransition(() => dispatch(submission));
      });
    }
  }, [state, requestStepUp, dispatch]);

  const submit = (formData: FormData) => {
    lastSubmission.current = formData;
    dispatch(formData);
  };

  return { state, submit, pending };
}
