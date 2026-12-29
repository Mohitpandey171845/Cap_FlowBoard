
import { createSlice } from '@reduxjs/toolkit'
import { assets } from '../assets/assets'

const initialState = {
    profile: {
        name: 'Arjun Mehta',
        email: 'arjun.mehta@flowboard.demo',
        role: 'Workspace Admin',
        bio: 'Managing projects and collaborating with the FlowBoard team.',
        image: assets.profile_img_a
    }
}

const profileSlice = createSlice({
    name: 'profile',
    initialState,
    reducers: {
        updateProfile: (state, action) => {
            state.profile = {
                ...state.profile,
                ...action.payload
            }
        }
    }
})

export const { updateProfile } = profileSlice.actions

export default profileSlice.reducer
