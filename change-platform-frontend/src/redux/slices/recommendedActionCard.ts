import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import getIndex from 'src/utils/getIndex';

export interface IRecommendedAction {
  id: string;
  cardHeader: string;
  description: string;
  cardType: string;
  participants: string;
  status?: string;
  duration: number;
}

interface ICardActionData {
  id: string;
  cardActionData: IRecommendedAction[];
}

interface IDropdownAction {
  isLoading: boolean;
  data: ICardActionData[];
  activityType: string[];
  activityTypeData: IActivityTypeData[];
  activeSectionIndex: number;
}

interface IActivityTypeData {
  id: string;
  activityType: string[];
}

export const initialState: IDropdownAction = {
  isLoading: false,
  data: [],
  activityType: [],
  activityTypeData: [],
  activeSectionIndex: -1,
};

const recommendedActionCardSlice = createSlice({
  name: 'recommendedActionCard',
  initialState,
  reducers: {
    setLoading: (state: IDropdownAction, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setData: (state: IDropdownAction, action: PayloadAction<ICardActionData>) => {
      const { id } = action.payload;

      if (getIndex(state.data, id) === -1) {
        state.data = [...state.data, action.payload];
      }
    },
    setStatus: (state: IDropdownAction, action: PayloadAction<{ id: string; status: string }>) => {
      const { id, status } = action.payload;

      if (state.activeSectionIndex !== -1) {
        const idx = getIndex(state.data[state.activeSectionIndex].cardActionData, id);
        state.data[state.activeSectionIndex].cardActionData[idx].status = status;
      }
    },
    setActivityType: (state: IDropdownAction, action: PayloadAction<IActivityTypeData>) => {
      const { id, activityType } = action.payload;
      if (!state.activityTypeData.length) {
        state.activityTypeData = [action.payload];
      }

      if (state.activityTypeData) {
        const index = getIndex(state.activityTypeData, id);
        if (index !== -1) {
          state.activityTypeData[index].activityType = activityType;
        } else {
          state.activityTypeData = [...state.activityTypeData, action.payload];
        }
      }
    },
    setReset: (state: IDropdownAction, action: PayloadAction<string>) => {
      const idx = getIndex(state.activityTypeData, action.payload);
      state.activityTypeData[idx].activityType = [];
    },
    setActiveSectionIndex: (state: IDropdownAction, action: PayloadAction<number>) => {
      state.activeSectionIndex = action.payload;
    },
  },
});

export const { setLoading, setData, setStatus, setActivityType, setReset, setActiveSectionIndex } =
  recommendedActionCardSlice.actions;

export default recommendedActionCardSlice.reducer;
