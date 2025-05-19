import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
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
import { createContext, useState } from "react";
import Zapiska from "../../pages/zapiska";
import CreateZapiska from "../../pages/createZapiska";
import CreateZapiskaFromImport from "../../pages/createZapiskaFromImport";
import ImportVL06 from "../../pages/importVL06";
import { ProtectedRoute } from "../ProtectedRoute";
export const TextContext = createContext("light");

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const from = location.state?.from.pathname;

  const login = () => {
    setUser({ name: "Вася"})
    navigate(from ? from.pathname : '/', { replace: true });
  }

  const onLogout = () => {
    setUser(null);
    navigate('/login');
  }

  return (
    <>
      <TextContext.Provider value={user}>
        <Routes>
          <Route path="/" element={<LayoutMain />}>
            <Route index element={<Main />} />
            <Route path="/users" element={<Users />} />
            <Route path="/departments" element={<Departments />} />
            <Route path="/filials" element={<Filials />} />
            <Route path="/storages" element={<Storages />} />
            <Route path="/regions" element={<Regions />} />
            <Route path="/deliveries" element={<Deliveries />} />
            <Route path="/dimensions" element={<Dimensions />} />
            <Route path="/activities" element={<Activities />} />
            <Route path="/order" element={<Order />} />
            <Route path="/zapiska" element={<Zapiska />} />
            <Route path="/showOrders" element={<ShowOrders />} />
            <Route path="/showApplications" element={<ShowApplications />} />
            <Route path="/Application" element={<Application />} />
            <Route
              path="/importVL06"
              element={
                <ProtectedRoute onlyUnAuth={false} user={user}>
                  <ImportVL06 />
                </ProtectedRoute>
              }
            />
          </Route>
          <Route path="/login" element={
            <ProtectedRoute onlyUnAuth={true} ><Login onLogin={login} /></ProtectedRoute>} />
          {/* <Route path='/app/:idApplication' element={<CreateApplication />} /> */}
          <Route
            path="/application/:idApplication"
            element={<CreateApplication />}
          />
          <Route path="/application3" element={<Application3 />} />
          <Route path="/createZapiska" element={<CreateZapiska />} />
          <Route
            path="/createZapiskaFromImport"
            element={<CreateZapiskaFromImport />}
          />
          <Route path="/order/:idOrder" element={<CreateOrder />} />
          <Route path="/tan" element={<CreateApplicationTan />} />
          <Route path="*" element={<NotFound />}></Route>
        </Routes>
      </TextContext.Provider>
    </>
  );
}

export default App;
