import { Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { ConfigProvider, App as AntApp } from "antd";
import ruRU from "antd/locale/ru_RU";
import dayjs from "dayjs";
import "dayjs/locale/ru";
// pages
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
import Application from "../../pages/application";
import ShowOrders from "../../pages/showOrders";
import LayoutMain from "../../components/layout/layout";
import NotFound from "../../pages/not-found";
import ShowApplications from "../../pages/showApplication";
import Zapiska from "../../pages/zapiska";
import CreateZapiska from "../../pages/createZapiska";
import CreateZapiskaFromImport from "../../pages/createZapiskaFromImport";
import ImportVL06 from "../../pages/importVL06";
import EditZapiskaFromImport from "../../pages/editZapiskaFromImport";
import Application3Create from "../../pages/Application3Create";
import ReportsApp3 from "../../pages/ReportsApp3";
import ReportsApp3Summary from "../../pages/ReportsApp3Summary";
import Forbidden from "../../pages/Forbidden";
import TransportRequests from "../../pages/TransportRequests";
import TransportRegistry from "../../pages/TransportRegistry";
import Journal from "../../pages/Journal";

import "../../theme/Application.css";
// auth
import { ProtectedRoute } from "../ProtectedRoute";
import { checkAuth, refreshToken } from "../../services/store/slices/userSlice";

dayjs.locale("ru");

function App() {
  const dispatch = useDispatch();
  const accessToken = useSelector((state) => state.users.accessToken);

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  useEffect(() => {
    if (!accessToken) return;
    const id = setInterval(() => {
      dispatch(refreshToken());
    }, 14 * 60 * 1000);
    return () => clearInterval(id);
  }, [accessToken, dispatch]);

  return (
    <ConfigProvider locale={ruRU} theme={{ token: { borderRadius: 8 } }}>
      <AntApp>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <LayoutMain />
              </ProtectedRoute>
            }
          >
            <Route index element={<Main />} />

            {/* только админ (роль 100) */}
            <Route
              path="users"
              element={
                <ProtectedRoute rolesRequired={[100]}>
                  <Users />
                </ProtectedRoute>
              }
            />

            <Route path="departments" element={<Departments />} />
            <Route path="filials" element={<Filials />} />
            <Route path="storages" element={<Storages />} />
            <Route path="regions" element={<Regions />} />
            <Route path="deliveries" element={<Deliveries />} />
            <Route path="dimensions" element={<Dimensions />} />
            <Route path="activities" element={<Activities />} />
            <Route path="zapiska" element={<Zapiska />} />
            <Route path="showOrders" element={<ShowOrders />} />
            <Route path="showApplications" element={<ShowApplications />} />
            <Route path="application" element={<Application />} />
            <Route path="importVL06" element={<ImportVL06 />} />
            <Route path="transport-requests" element={<TransportRequests />} />
            <Route
              path="transport-requests/registry"
              element={<TransportRegistry />}
            />
            <Route
              path="settings/journal"
              element={
                <ProtectedRoute rolesRequired={[101]}>
                  <Journal />
                </ProtectedRoute>
              }
            />
            <Route
              path="reports/app3"
              element={
                <ProtectedRoute>
                  <ReportsApp3 />
                </ProtectedRoute>
              }
            />
            <Route
              path="reports/app3-summary"
              element={
                <ProtectedRoute>
                  <ReportsApp3Summary />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route
            path="/application/app3/new/:id"
            element={
              <ProtectedRoute>
                <Application3Create />
              </ProtectedRoute>
            }
          />
          <Route
            path="/createZapiska"
            element={
              <ProtectedRoute>
                <CreateZapiska />
              </ProtectedRoute>
            }
          />
          <Route
            path="/createZapiskaFromImport"
            element={
              <ProtectedRoute>
                <CreateZapiskaFromImport />
              </ProtectedRoute>
            }
          />
          <Route
            path="/editZapiskaFromImport/:idZapiska"
            element={
              <ProtectedRoute>
                <EditZapiskaFromImport />
              </ProtectedRoute>
            }
          />
          <Route path="/403" element={<Forbidden />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AntApp>
    </ConfigProvider>
  );
}

export default App;
