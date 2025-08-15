// services/ProtectedRoute.js (или где у тебя лежит)
import { useSelector } from "react-redux";
import { useLocation, Navigate } from "react-router-dom";

export const ProtectedRoute = ({ onlyUnAuth = false, children }) => {
  const location = useLocation();
  const { isAuth, isAuthChecked } = useSelector((state) => state.users);

  // Пока не знаем состояние — можно вернуть null/спиннер
  if (!isAuthChecked) return null;

  if (onlyUnAuth) {
    // Страницы типа /login: если уже авторизован — уводим на from или /
    const back = location.state?.from?.pathname || "/";
    return isAuth ? <Navigate to={back} replace /> : children;
  }

  // Защищённые страницы: если не авторизован — просим войти
  return isAuth ? (
    children
  ) : (
    <Navigate to="/login" state={{ from: location }} replace />
  );
};
