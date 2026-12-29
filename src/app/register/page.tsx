import { AuthForm } from "@/components/auth-form";

export default function RegisterPage() {
  return (
    <div className="space-y-2">
      <h1 className="text-3xl font-bold tracking-tight font-heading">Crear cuenta</h1>
      <AuthForm initialMode="register" />
    </div>
  );
}
