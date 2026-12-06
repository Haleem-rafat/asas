import {createSlice} from '@reduxjs/toolkit'
import jwtDecode from 'jwt-decode'
import {type ITokenData} from 'types/auth.type'

// this need to be collected in folder with constants
const token = localStorage.getItem('token') // should be string with no parse

const initialState: ITokenData | Record<string, unknown> = token
  ? jwtDecode<ITokenData>(token)
  : {}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    storeLogin(state, {payload}) {
      return payload
    },
  },
})

export const {storeLogin} = authSlice.actions
export default authSlice.reducer
