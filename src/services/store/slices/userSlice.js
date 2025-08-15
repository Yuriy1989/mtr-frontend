import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../../utils/ApiAuth";
import { getCookie, setCookie } from "../../../utils/cookie";

const initialState = {
  isAuthChecked: false,
  isAuth: false,
  loading: false,
  error: null,
  accessToken: getCookie("accessToken") || null,
  refreshToken: getCookie("refreshToken") || null,
  // профиль
  id: "",
  username: "",
  name: "",
  surname: "",
  email: "",
  role: "",
  phone: "",
  data: {},
};

export const refreshToken = createAsyncThunk(
  "user/refreshToken",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.refreshToken(); // Запрос на сервер для обновления токенов
      const { access_token, refresh_token } = res;

      // Обновляем токены в cookies
      setCookie("accessToken", access_token, { expires: 15 * 60, path: "/" });
      setCookie("refreshToken", refresh_token, {
        expires: 30 * 24 * 60 * 60,
        path: "/",
      });

      return { access_token, refresh_token };
    } catch (error) {
      return rejectWithValue(error.message || "Не удалось обновить токен");
    }
  }
);

export const login = createAsyncThunk(
  "user/login",
  async ({ username, password }, { rejectWithValue }) => {
    try {
      const res = await api.login({ username, password }); // {access_token, user}
      let user = res.user;
      if (!user) {
        // На всякий случай: если контроллер не вернул user
        const me = await api.getMe().catch(() => null);
        user = me?.user || null;
      }
      return user;
    } catch (e) {
      return rejectWithValue(e?.payload?.message || "Ошибка авторизации");
    }
  }
);

export const checkAuth = createAsyncThunk(
  "user/checkAuth",
  async (_, { rejectWithValue }) => {
    try {
      const token = getCookie("accessToken");
      if (!token) return { user: null };
      const me = await api.getMe(); // { user }
      return { user: me.user || null };
    } catch {
      return rejectWithValue("Сессия недействительна");
    }
  }
);

export const logout = createAsyncThunk("user/logout", async () => {
  await api.logout();
  return true;
});

const slice = createSlice({
  name: "user",
  initialState,
  reducers: {
    logout: (state) => {
      state.isAuth = false;
      state.isAuthChecked = true;
      state.accessToken = null;
      state.refreshToken = null;
      state.userData = {};
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(refreshToken.fulfilled, (state, action) => {
        state.accessToken = action.payload.access_token;
        state.refreshToken = action.payload.refresh_token;
      })
      .addCase(refreshToken.rejected, (state, action) => {
        state.error = action.payload || "Ошибка при обновлении токена";
      })
      .addCase(checkAuth.pending, (state) => {
        state.isAuthChecked = false;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.isAuthChecked = true;
        state.userData = action.payload.user || {};
        state.isAuth = Boolean(state.accessToken);
      })
      .addCase(checkAuth.rejected, (state) => {
        state.isAuthChecked = true;
        state.isAuth = false;
      });
  },
});

export default slice.reducer;
