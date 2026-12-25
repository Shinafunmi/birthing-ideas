import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { toast } from 'react-hot-toast'; // Update to match your toast library
import api from '../../api/axios.js';

export const fetchUser = createAsyncThunk(
  'user/fetchUser',
  async (user, { rejectWithValue }) => {
    try {
      const response = await api.get('/api/user/data', {
        headers: {
          Authorization: `Bearer ${user.token}`,
          userId: user.id,
        },
      });

      const data = response.data;
      if (!data.success) {
        return rejectWithValue(data.message || 'Failed to fetch user data');
      }
      return data.user;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || 'Network error'
      );
    }
  }
);

export const updateUser = createAsyncThunk(
  'user/updateUser',
  async ({ userData, token }, { rejectWithValue }) => {
    try {
      const response = await api.put('/api/user/data', userData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = response.data;
      if (!data.success) {
        const message = data.message || 'Failed to update user data';
        toast.error(message);
        return rejectWithValue(message);
      }

      toast.success('User data updated successfully');
      return data.user;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Network error';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState: {
    currentUser: null,
    isLoggedIn: false,
    loading: false,
    error: null,
  },
  reducers: {
    setCurrentUser: (state, action) => {
      state.currentUser = action.payload;
      state.isLoggedIn = Boolean(action.payload);
    },
    setIsLoggedIn: (state, action) => {
      state.isLoggedIn = action.payload;
    },
    logoutUser: (state) => {
      state.currentUser = null;
      state.isLoggedIn = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch User
      .addCase(fetchUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUser.fulfilled, (state, action) => {
        state.loading = false;
        state.currentUser = action.payload;
        state.isLoggedIn = Boolean(action.payload);
      })
      .addCase(fetchUser.rejected, (state, action) => {
        state.loading = false;
        state.currentUser = null;
        state.isLoggedIn = false;
        state.error = action.payload;
      })
      // Update User
      .addCase(updateUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.loading = false;
        state.currentUser = action.payload;
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setCurrentUser, setIsLoggedIn, logoutUser } = userSlice.actions;

export default  userSlice.reducer;
