import { createSlice } from '@reduxjs/toolkit'
import { authApi } from '../api/authApi'

// Holds only the token and the logged-in user.
const authSlice = createSlice({
  name: 'auth',
  initialState: { token: localStorage.getItem('token'), user: null },
  reducers: {
    logout: (state) => {
      state.token = null
      state.user = null
    },
  },
  extraReducers: (builder) => {
    // Login result is saved here; /me keeps the user (and permissions) fresh.
    builder.addMatcher(authApi.endpoints.login.matchFulfilled, (state, { payload }) => {
      state.token = payload.token
      state.user = payload.user
    })
    builder.addMatcher(authApi.endpoints.getMe.matchFulfilled, (state, { payload }) => {
      state.user = payload.data
    })
  },
})

export const { logout } = authSlice.actions
export default authSlice.reducer

export const selectToken = (state) => state.auth.token
export const selectUser = (state) => state.auth.user
// Everything checks permission keys, never role names.
export const selectCan = (key) => (state) =>
  !key || (state.auth.user?.permissions ?? []).includes(key)
