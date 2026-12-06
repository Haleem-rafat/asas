import {createAsyncThunk, createSlice} from '@reduxjs/toolkit'
import jwtDecode from 'jwt-decode'
import {type ITokenData} from 'types/auth.type'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import auth from '../../utils/auth'

const initialState = {}

export const getUserProfileThunk = createAsyncThunk('my-profile', async () => {
  const token = await auth.getToken()
  const user: ITokenData = jwtDecode(token as string)
  const userId = user.userId

  // @ts-expect-error this needs to be typed in the api.ts file
  const profile = (await authAxios.get(api.user.userProfile(userId)))?.data
    ?.data

  return {...profile, role: user?.role}
})

const profileSlice = createSlice({
  initialState,
  name: 'profile',
  reducers: {},
  extraReducers: builder => {
    builder.addCase(getUserProfileThunk.fulfilled, (_, {payload}) => {
      return payload
    })
  },
})

export default profileSlice.reducer
