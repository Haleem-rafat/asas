import {configureStore} from '@reduxjs/toolkit'
import authReducer from './slices/auth.slice'
import profileReducer from './slices/profile.slice'
import chatReducer from './slices/chat.slice'
import {useDispatch} from 'react-redux'

const store = configureStore({
  reducer: {
    auth: authReducer,
    profile: profileReducer,
    chat: chatReducer,
  },
  devTools: !import.meta.env.PROD,
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export const useAppDispatch: () => AppDispatch = useDispatch

export default store

export type RootState = ReturnType<typeof store.getState>

export type AppDispatch = typeof store.dispatch
