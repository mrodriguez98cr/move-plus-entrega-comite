import React, { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { API_URL } from "../api/config";

export default function RecuperarContrasena() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const uid = searchParams.get("uid");
  const token = searchParams.get("token");
  const isConfirmation = Boolean(uid && token);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const title = useMemo(
    () => (isConfirmation ? "Crea una nueva contrase\u00f1a" : "Recupera tu contrase\u00f1a"),
    [isConfirmation]
  );

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (isConfirmation && password !== confirmPassword) {
      setError("Las contrase\u00f1as no coinciden.");
      return;
    }
    setLoading(true);
    try {
      const endpoint = isConfirmation ? "/api/auth/password-reset/confirm/" : "/api/auth/password-reset/request/";
      const body = isConfirmation ? { uid, token, password } : { email };
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(Array.isArray(data.error) ? data.error.join(" ") : data.error || "No se pudo completar la solicitud.");
        return;
      }
      setMessage(
        isConfirmation
          ? "Tu contrase\u00f1a fue actualizada. Redirigiendo al inicio de sesi\u00f3n..."
          : "Si existe una cuenta activa con ese correo, recibir\u00e1s un enlace para restablecer tu contrase\u00f1a. Revisa tambi\u00e9n la carpeta de spam."
      );
      if (isConfirmation) {
        setPassword("");
        setConfirmPassword("");
        window.setTimeout(() => navigate("/login", { replace: true }), 1200);
      }
    } catch {
      setError("No fue posible conectarse con el servidor. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-gray-100">
      <Header />
      <main className="flex flex-grow items-center justify-center px-4 py-8 sm:py-10">
        <section className="w-full max-w-md rounded-2xl bg-white p-5 sm:p-8 shadow-lg">
          <h1 className="mb-2 text-center text-xl sm:text-2xl font-bold text-gray-800">{title}</h1>
          <p className="mb-6 text-center text-sm text-gray-600">
            {isConfirmation ? "Elige una contrase\u00f1a segura de al menos 8 caracteres." : "Escribe el correo asociado a tu cuenta y te enviaremos un enlace."}
          </p>
          {message && <p className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">{message}</p>}
          {error && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <form className="space-y-4" onSubmit={handleSubmit}>
            {isConfirmation ? (
              <>
                <div><label className="mb-1 block text-sm font-medium text-gray-700">{"Nueva contrase\u00f1a"}</label><input className="w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#009EE2]" type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required disabled={loading} /></div>
                <div><label className="mb-1 block text-sm font-medium text-gray-700">{"Confirmar contrase\u00f1a"}</label><input className="w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#009EE2]" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={8} required disabled={loading} /></div>
              </>
            ) : (
              <div><label className="mb-1 block text-sm font-medium text-gray-700">{"Correo electr\u00f3nico"}</label><input className="w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#009EE2]" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required disabled={loading} /></div>
            )}
            <button className="w-full rounded-lg bg-[#aa0000] py-2 text-white transition-colors hover:bg-[#555555] disabled:cursor-not-allowed disabled:bg-gray-400" type="submit" disabled={loading}>{loading ? "Procesando..." : isConfirmation ? "Guardar contrase\u00f1a" : "Enviar enlace"}</button>
          </form>
          <p className="mt-5 text-center text-sm text-gray-500"><Link className="text-[#aa0000] hover:underline" to="/login">{"Volver a iniciar sesi\u00f3n"}</Link></p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
