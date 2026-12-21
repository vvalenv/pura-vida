import { Navigate } from "react-router-dom";
import { useAuth } from "../context/authcontext";

export const RutaProtegida = ({ roles, children }) => {
  const { user, cargando } = useAuth();

  if (cargando) return null; // todavía se está verificando la sesión
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;

  return children;
};