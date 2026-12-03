import { Eye, EyeOff, GraduationCap, Lock, Mail, User, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { MfaFlow } from "@/components/auth/MfaFlow";
import { MfaScreen } from "@/components/auth/MfaParts";
import { AuthError, AuthLink, GoogleButton, OrDivider, SubmitButton } from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { safeReturnTo } from "@/lib/authReturnTo";
import { EXAM_MAX, NAME_MAX, stashSignupDetails } from "@/lib/signup-details";

const isAlreadyVerified = (err) => err?.status === 400 && /already verified/i.test(err?.message ?? "");

function registerErrorMessage(err) {
  const status = err?.status ?? err?.response?.status;
  if ([400, 409, 422].includes(status)) {
    return "Não foi possível criar a conta com estes dados. Confira o e-mail e escolha uma senha mais forte. Se você já tem cadastro, entre ou redefina a senha.";
  }
  return "Não foi possível criar a conta agora. Tente novamente em instantes.";
}

/**
 * A página /register: cadastro → código por e-mail → verifyOtp → setToken. O cadastro sozinho não
 * entra na conta (ela ainda não está verificada), então a etapa do código nunca é pulada e
 * loginViaEmailPassword não é chamado logo após o register.
 * Nome e concurso não vão para o register (ele só aceita e-mail e senha): ficam na aba e são
 * gravados no perfil no primeiro acesso (RealStudyGate).
 */
export function RegisterPage() {
  const returnTo = safeReturnTo();
  const [name, setName] = useState("");
  const [exam, setExam] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [step, setStep] = useState("form");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [mfaChallenge, setMfaChallenge] = useState(null);

  async function register(e) {
    e.preventDefault();
    setError("");
    if (!name.trim()) {
      setError("Informe seu nome.");
      return;
    }
    if (password !== confirm) {
      setError("As senhas não coincidem.");
      return;
    }
    setBusy(true);
    try {
      await base44.auth.register({ email, password });
      try {
        stashSignupDetails(window.sessionStorage, { name, exam });
      } catch {
        // Sem armazenamento na aba, a conta é criada com o nome do e-mail; a administração ajusta depois.
      }
      setStep("otp");
    } catch (err) {
      setError(registerErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function verify(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await base44.auth.verifyOtp({ email, otpCode });
      if (result?.mfa_required) {
        setMfaChallenge(result);
        return;
      }
      if (result?.access_token) base44.auth.setToken(result.access_token);
      window.location.href = returnTo;
    } catch (err) {
      // Verificada no servidor, mas a resposta não chegou: o código foi gasto e não há token,
      // então o único caminho é entrar normalmente.
      if (isAlreadyVerified(err)) setStep("already_verified");
      else setError("Código inválido ou expirado. Confira o código ou peça um novo.");
      setBusy(false);
    }
  }

  async function resend() {
    setError("");
    try {
      await base44.auth.resendOtp(email);
      toast("Código enviado", { description: "Confira seu e-mail para ver o novo código." });
    } catch (err) {
      if (isAlreadyVerified(err)) setStep("already_verified");
      else setError("Não foi possível reenviar o código agora. Tente novamente em instantes.");
    }
  }

  // A conta está verificada; a segunda etapa de entrada substitui a página e termina o acesso.
  if (mfaChallenge) return <MfaScreen><MfaFlow challenge={mfaChallenge} returnTo={returnTo} /></MfaScreen>;

  if (step === "already_verified") {
    return (
      <AuthLayout ascension icon={UserPlus} title="Criar conta" subtitle="Cadastre-se para começar a estudar.">
        <p className="mb-4 text-sm text-muted-foreground">
          O e-mail <span className="font-medium text-foreground">{email}</span> já está verificado. Entre para continuar.
        </p>
        <AuthLink to="/login" returnTo={returnTo} className="inline-flex h-12 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90">
          Entrar
        </AuthLink>
      </AuthLayout>
    );
  }

  if (step === "otp") {
    return (
      <AuthLayout ascension icon={UserPlus} title="Confirme seu e-mail" subtitle="Falta só um passo para criar sua conta.">
        <form onSubmit={verify}>
          <p className="mb-4 text-sm text-muted-foreground">
            Enviamos um código de 6 dígitos para <span className="font-medium text-foreground">{email}</span>. Se não encontrar, olhe a caixa de spam.
          </p>
          <AuthError>{error}</AuthError>
          <div className="mb-6 flex justify-center">
            <InputOTP maxLength={6} value={otpCode} onChange={setOtpCode} autoFocus autoComplete="one-time-code">
              <InputOTPGroup>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <InputOTPSlot key={i} index={i} />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>
          <SubmitButton busy={busy} busyLabel="Verificando…" disabled={busy || otpCode.length < 6}>
            Verificar
          </SubmitButton>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Não recebeu o código?{" "}
            <button type="button" onClick={resend} className="font-medium text-primary hover:underline">
              Reenviar
            </button>
          </p>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout ascension icon={UserPlus} title="Criar conta" subtitle="Cadastre-se para estudar no Quebrando a Banca.">
      <GoogleButton returnTo={returnTo} onError={setError} disabled={busy} />
      <OrDivider />
      <AuthError>{error}</AuthError>
      <form onSubmit={register} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="register-name">Nome</Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="register-name" type="text" autoComplete="name" autoFocus placeholder="Seu nome" value={name} onChange={(e) => setName(e.target.value)} maxLength={NAME_MAX} className="h-12 pl-10" disabled={busy} required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-exam">Concurso <span className="font-normal opacity-80">(opcional)</span></Label>
          <div className="relative">
            <GraduationCap className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="register-exam" type="text" autoComplete="off" placeholder="Ex.: Analista Legislativo, Câmara dos Deputados" value={exam} onChange={(e) => setExam(e.target.value)} maxLength={EXAM_MAX} className="h-12 pl-10" disabled={busy} />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-email">E-mail</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="register-email" type="email" autoComplete="email" placeholder="voce@exemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 pl-10" disabled={busy} required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-password">Senha</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="register-password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 pl-10 pr-12" disabled={busy} required />
            <button className="qb-auth-ascension__visibility" type="button" aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"} aria-controls="register-password register-confirm" onClick={() => setShowPassword((value) => !value)}>
              {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-confirm">Confirmar senha</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="register-confirm" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="••••••••" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-12 pl-10" disabled={busy} required />
          </div>
        </div>
        <SubmitButton busy={busy} busyLabel="Criando conta…">
          Criar conta
        </SubmitButton>
      </form>
      <p className="mt-4 text-center text-xs text-muted-foreground">
        Depois de confirmar o e-mail, sua conta fica aguardando a liberação da administração.
      </p>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        Já tem conta?{" "}
        <AuthLink to="/login" returnTo={returnTo}>
          Entrar
        </AuthLink>
      </p>
    </AuthLayout>
  );
}
