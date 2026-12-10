import { configureStore } from '@reduxjs/toolkit'
import { baseApi } from '../api/baseApi'
import authReducer from './authSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (getDefault) => getDefault().concat(baseApi.middleware),
})

// Keep the token in localStorage so a reload keeps the session.
store.subscribe(() => {
  const { token } = store.getState().auth
  if (token) localStorage.setItem('token', token)
  else localStorage.removeItem('token')
})
