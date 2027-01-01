import Link from "next/link";
import { authenticateForm } from "@/app/actions/storefront";
import { ButtonLink } from "@/components/ui/store-button";
import { Photo } from "./photo";
import { Field } from "./field";
import { StoreForm } from "./form";
import { lifestyle } from "../media";

export function AuthScreen({ register, next }: { register: boolean; next?: string }) {
  const nextQuery = next ? "?next=" + encodeURIComponent(next) : "";
  return <section className={register ? "store-section auth-layout" : "store-section auth-layout login-layout"}>
    <Photo source={lifestyle} className="auth-photo" alt="Runner in STRIDE sneakers on city steps" />
    <div className="white-panel auth-panel">
      <h1 className="display auth-title">{register ? "JOIN THE MOVE." : "WELCOME BACK."}</h1>
      {!register && <h1 className="auth-error-title">Welcome back.</h1>}
      <p className="muted auth-intro">{register ? "Create your STRIDE account." : "Sign in to access your rotation."}</p>
      {!register && <p className="muted auth-error-title">Please check your email and password.</p>}
      <StoreForm action={authenticateForm.bind(null, register)} className="fields" label={register ? "CREATE ACCOUNT →" : "SIGN IN →"}>
        <input type="hidden" name="next" value={next ?? "/account"} />
        {register && <Field label="FULL NAME" name="name" placeholder="Alex Morgan" autoComplete="name" required maxLength={100} />}
        <Field label="EMAIL ADDRESS" name="email" type="email" placeholder="you@example.com" autoComplete="email" required maxLength={254} />
        <Field label="PASSWORD" name="password" type="password" placeholder="••••••••" autoComplete={register ? "new-password" : "current-password"}
          required minLength={register ? 12 : undefined} maxLength={128} />
        {register && <Field label="CONFIRM PASSWORD" name="confirm" type="password" placeholder="••••••••" autoComplete="new-password" required minLength={12} maxLength={128} />}
      </StoreForm>
      {register ? <p className="auth-help">By continuing, you agree to the <Link href="/info/terms">Terms</Link>.</p>
        : <details className="auth-help"><summary>Forgot password?</summary><p>Password recovery is unavailable for this storefront. <Link href="/info/contact">Contact STRIDE</Link> for account help.</p></details>}
      <ButtonLink className="secondary" href={(register ? "/login" : "/register") + nextQuery}>
        {register ? "ALREADY HAVE AN ACCOUNT?" : "CREATE ACCOUNT"}
      </ButtonLink>
    </div>
  </section>;
}
