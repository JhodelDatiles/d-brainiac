import { useActionState } from "react";
import { Link } from "react-router";
import PublicNavbar from "../components/PublicNavbar";
import { api, getErrorMessage } from "../lib/api";

interface State {
  message: string;
  error: string;
}

export default function ForgotPassword() {
  const [state, submit, pending] = useActionState(
    async (_prev: State, formData: FormData): Promise<State> => {
      try {
        const { data } = await api.post<{ message: string }>(
          "/auth/forgot-password",
          { email: String(formData.get("email") ?? "") },
        );
        return { message: data.message, error: "" };
      } catch (err) {
        return { message: "", error: getErrorMessage(err) };
      }
    },
    { message: "", error: "" },
  );

  return (
    <div className="min-h-screen bg-base-200">
      <PublicNavbar />
      <div className="flex justify-center px-4 py-12">
        <form
          action={submit}
          className="card card-border w-full max-w-md bg-base-100"
        >
          <div className="card-body gap-3">
            <h1 className="card-title text-2xl">Forgot password?</h1>
            <p className="text-sm opacity-70">
              Enter your email and we'll send you a reset link.
            </p>

            {state.message && (
              <div role="alert" className="alert alert-success alert-soft">
                {state.message}
              </div>
            )}
            {state.error && (
              <div role="alert" className="alert alert-error alert-soft">
                {state.error}
              </div>
            )}

            <label className="floating-label">
              <span>Email</span>
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="Email"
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
              Send reset link
            </button>

            <p className="text-center text-sm">
              <Link to="/login" className="link link-primary">
                Back to login
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
