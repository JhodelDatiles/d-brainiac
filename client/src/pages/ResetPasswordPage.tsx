import { useActionState } from "react";
import { Link, useSearchParams } from "react-router";
import PublicNavbar from "../components/PublicNavbar";
import { api, getErrorMessage } from "../lib/api";

interface State {
  done: boolean;
  error: string;
}

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token");

  const [state, submit, pending] = useActionState(
    async (_prev: State, formData: FormData): Promise<State> => {
      const password = String(formData.get("password") ?? "");
      const confirmPassword = String(formData.get("confirmPassword") ?? "");

      if (password.length < 8)
        return {
          done: false,
          error: "Password must be at least 8 characters.",
        };
      if (new TextEncoder().encode(password).length > 72)
        return { done: false, error: "Password must be at most 72 bytes." };
      if (password !== confirmPassword)
        return { done: false, error: "Passwords do not match." };

      try {
        await api.post("/auth/reset-password", {
          token,
          password,
          confirmPassword,
        });
        return { done: true, error: "" };
      } catch (err) {
        return {
          done: false,
          error: getErrorMessage(err, "Could not reset your password."),
        };
      }
    },
    { done: false, error: "" },
  );

  return (
    <div className="min-h-screen bg-base-200">
      <PublicNavbar />
      <div className="flex justify-center px-4 py-12">
        <div className="card card-border w-full max-w-md bg-base-100">
          {!token ? (
            <div className="card-body gap-3">
              <div role="alert" className="alert alert-error alert-soft">
                This reset link is missing its token.
              </div>
              <Link to="/forgot-password" className="btn btn-outline">
                Request a new link
              </Link>
            </div>
          ) : state.done ? (
            <div className="card-body items-center gap-3 text-center">
              <h1 className="card-title text-2xl">Password updated 🎉</h1>
              <Link to="/login" className="btn btn-primary">
                Go to login
              </Link>
            </div>
          ) : (
            <form action={submit} className="card-body gap-3">
              <h1 className="card-title text-2xl">Choose a new password</h1>
              {state.error && (
                <div role="alert" className="alert alert-error alert-soft">
                  {state.error}
                </div>
              )}
              <label className="floating-label">
                <span>New password</span>
                <input
                  name="password"
                  type="password"
                  required
                  autoComplete="new-password"
                  placeholder="New password"
                  className="input w-full"
                />
              </label>
              <label className="floating-label">
                <span>Confirm password</span>
                <input
                  name="confirmPassword"
                  type="password"
                  required
                  autoComplete="new-password"
                  placeholder="Confirm password"
                  className="input w-full"
                />
              </label>
              <button
                type="submit"
                className="btn btn-primary mt-2"
                disabled={pending}
              >
                {pending && (
                  <span className="loading loading-spinner loading-sm" />
                )}
                Reset password
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
