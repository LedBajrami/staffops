import { baseApi } from './baseApi'

export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation({
      query: (body) => ({ url: '/login', method: 'POST', body }),
    }),
    logout: build.mutation({
      query: () => ({ url: '/logout', method: 'POST' }),
    }),
    getMe: build.query({
      query: () => '/me',
    }),
  }),
})

export const { useLoginMutation, useLogoutMutation, useGetMeQuery } = authApi
