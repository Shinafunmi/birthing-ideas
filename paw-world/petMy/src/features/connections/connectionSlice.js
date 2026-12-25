import { createSlice } from '@reduxjs/toolkit'


const connectionSlice = createSlice({
  name: 'connection',
  initialState: {
    connections: [],
    pendingConnections: [],
    followers: [],
    following: []
  },
  reducers: {
    addConnection: (state, action) => {
      state.connections.push(action.payload)
    }
  }
})

export const { addConnection } = connectionSlice.actions

export default connectionSlice.reducer