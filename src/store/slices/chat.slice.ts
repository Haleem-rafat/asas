import {createAsyncThunk, createSlice} from '@reduxjs/toolkit'
import jwtDecode from 'jwt-decode'
import {type ITokenData} from 'types/auth.type'
import {authAxios} from '../../config/axios-config'
import auth from '../../utils/auth'

export const getConversations = createAsyncThunk(
  'chat-conversation',
  async (_, thunkAPI) => {
    try {
      const token = await auth.getToken()
      if (!token) return thunkAPI.rejectWithValue('Not signed in')

      const userId = jwtDecode<ITokenData>(token).userId

      const conversationList = await authAxios
        .get('/chats/conversation')
        .then(({data}) => data.data)

      return {me: userId, list: conversationList}
    } catch {
      return thunkAPI.rejectWithValue('Not signed in')
    }
  },
)

interface IChatState {
  hasNewMessage: boolean
  list: any[]
  me: string
}

const initialState: IChatState = {list: [], hasNewMessage: false, me: ''}

export const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(getConversations.fulfilled, (state, {payload}) => {
      // check for "not read" that not sent "from" me
      const lastMessages = payload.list.filter(
        // @ts-expect-error - this needs a type for conversion payload
        cnvrsn =>
          !cnvrsn.lastMessage.isRead && cnvrsn.lastMessage.from !== payload.me,
      )

      state.list = payload.list
      state.hasNewMessage = lastMessages.length

      state.me = payload.me
      return state
    })
  },
})

export const selectHasNewMessages = (state: {chat: IChatState}): boolean =>
  state.chat.hasNewMessage

export default chatSlice.reducer
