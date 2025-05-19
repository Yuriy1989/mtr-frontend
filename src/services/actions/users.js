import { getCookie } from "../../utils/cookie"

export const checkAuth = () => (dispatch) => {
  if (getCookie('accessToken')) {
    dispatch(getUser().finally(() => {
      dispatch({ type: 'AUTH_CHECKED' })
    }));
  } else {
    dispatch({ type: 'AUTH_CHECKED' });
  }
}

// export const getUser = () => (dispatch) => {
//   return loginRequest()
//     .then((res) => {
//       if (res && res.user) {
//         dispatch({ type: 'GET_USER', payload: res.user });
//       } else {
//         dispatch({ type: 'LOGOUT' });
//       }
//     })
//     .catch((err) => {
//       console.log(err);
//       dispatch({ type: 'LOGOUT' });
//     });
}