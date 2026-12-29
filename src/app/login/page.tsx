import { AuthForm } from "@/components/auth-form";

export default function LoginPage() {
  return (
    <div className="space-y-2">
      <h1 className="text-3xl font-bold tracking-tight font-heading">
        Iniciar sesión
      </h1>
      <AuthForm initialMode="login" />
    </div>
  );
}
