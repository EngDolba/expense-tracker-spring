import { useActionState } from "react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { SubmitButton } from "@/components/ui/submit-button";
import { loginAction, type LoginState } from "@/lib/actions/auth";

const initialState: LoginState = {};

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(loginAction, initialState);

  return (
    <form action={action} className="grid grid-cols-1 gap-5">
      <input type="hidden" name="next" value={next} />
      <Field label="Username" span="auto">
        <Input name="username" autoComplete="username" required autoFocus />
      </Field>
      <Field label="Password" span="auto">
        <Input name="password" type="password" autoComplete="current-password" required />
      </Field>
      {state.error ? (
        <Notice kind="error" role="alert">
          {state.error}
        </Notice>
      ) : null}
      <SubmitButton size="lg" className="w-full" pendingText="Signing in…">
        Sign in / შესვლა
      </SubmitButton>
    </form>
  );
}
