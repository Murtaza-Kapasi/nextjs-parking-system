import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface loadState {
  loading: boolean;
}

const initialState: loadState = {
  loading: false,
};

const loadingSlice = createSlice({
    name: 'gLoading',
    initialState,
    reducers: {
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        }
    }
})

export const { setLoading } = loadingSlice.actions;
export default loadingSlice.reducer;