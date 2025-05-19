import { useLocation, Navigate  } from "react-router-dom";

export const ProtectedRoute = ({onlyUnAuth, user, children}) => {
  const location = useLocation();

  if (onlyUnAuth && user) {
    const {from} = location.state || { from: {pathname: '/'}}
    return <Navigate to={from} replace/>;
  }

  if (!onlyUnAuth && !user) {
    return (
      <Navigate to={{ pathname: "/login", state: { from: location } }} replace />
    );
  }

  return children;

}