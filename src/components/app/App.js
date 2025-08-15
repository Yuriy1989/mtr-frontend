// App.js
import { Routes, Route } from "react-router-dom";
import Main from "../../pages/main";
import Users from "../../pages/users";
import Departments from "../../pages/departments";
import Filials from "../../pages/filials";
import Storages from "../../pages/storages";
import Regions from "../../pages/regions";
import Dimensions from "../../pages/dimensions";
import Deliveries from "../../pages/deliveries";
import Activities from "../../pages/activities";
import Login from "../../pages/login";
import Order from "../../pages/order";
import CreateOrder from "../../pages/createOrder";
import Application from "../../pages/application";
import CreateApplication from "../../pages/createApplication";
import ShowOrders from "../../pages/showOrders";
import LayoutMain from "../../components/layout/layout";
import NotFound from "../../pages/not-found";
import CreateApplicationTan from "../../pages/createApplicationTan";
import ShowApplications from "../../pages/showApplication";
import Application3 from "../../pages/application3";
import { createContext, useEffect } from "react";
import Zapiska from "../../pages/zapiska";
import CreateZapiska from "../../pages/createZapiska";
import CreateZapiskaFromImport from "../../pages/createZapiskaFromImport";
import ImportVL06 from "../../pages/importVL06";
import { ProtectedRoute } from "../ProtectedRoute";
import { useDispatch, useSelector } from "react-redux";
import { checkAuth, refreshToken } from "../../services/store/slices/userSlice";
import { getCookie } from "../../utils/cookie";

export const TextContext = createContext("light"); // если не нужен — можно убрать

function App() {
  const dispatch = useDispatch();
  const userData = useSelector((state) => state.users.data); // если нужен контексту

  useEffect(() => {
    // одна инициализационная проверка сессии
    dispatch(checkAuth());
  }, [dispatch]);

  useEffect(() => {
    const token = getCookie("accessToken");
    if (token) {
      const interval = setInterval(() => {
        dispatch(refreshToken());
      }, 14 * 60 * 1000); // Обновляем токен каждые 14 минут

      return () => clearInterval(interval);
    }
  }, [dispatch]);

  return (
    // <TextContext.Provider value={userData}>
      <Routes>
        {/* Страница логина доступна только гостям */}
        <Route
          path="/login"
          element={
            <ProtectedRoute onlyUnAuth>
              <Login />
            </ProtectedRoute>
          }
        />

        {/* Приватная «ветка»: LayoutMain + все вложенные */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <LayoutMain />
            </ProtectedRoute>
          }
        >
          <Route index element={<Main />} />
          <Route path="users" element={<Users />} />
          <Route path="departments" element={<Departments />} />
          <Route path="filials" element={<Filials />} />
          <Route path="storages" element={<Storages />} />
          <Route path="regions" element={<Regions />} />
          <Route path="deliveries" element={<Deliveries />} />
          <Route path="dimensions" element={<Dimensions />} />
          <Route path="activities" element={<Activities />} />
          <Route path="order" element={<Order />} />
          <Route path="zapiska" element={<Zapiska />} />
          <Route path="showOrders" element={<ShowOrders />} />
          <Route path="showApplications" element={<ShowApplications />} />
          <Route path="application" element={<Application />} />
          <Route path="importVL06" element={<ImportVL06 />} />
        </Route>

        {/* Остальные маршруты, которые не под LayoutMain */}
        <Route path="/application/:idApplication" element={<CreateApplication />} />
        <Route path="/application3" element={<Application3 />} />
        <Route path="/createZapiska" element={<CreateZapiska />} />
        <Route path="/createZapiskaFromImport" element={<CreateZapiskaFromImport />} />
        <Route path="/order/:idOrder" element={<CreateOrder />} />
        <Route path="/tan" element={<CreateApplicationTan />} />

        <Route path="*" element={<NotFound />} />
      </Routes>

  );
}

export default App;
