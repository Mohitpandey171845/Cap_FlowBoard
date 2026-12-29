
import { configureStore } from "@reduxjs/toolkit";

import workspaceReducer from "../features/workspaceSlice";
import themeReducer from "../features/themeSlice";
import profileReducer from "../features/profileSlice";

const loadSavedData = () => {
    try {
        const savedProfile = localStorage.getItem("flowboardProfile");
        const savedTheme = localStorage.getItem("theme");

        return {
            profile: savedProfile
                ? { profile: JSON.parse(savedProfile) }
                : undefined,

            theme: {
                theme: savedTheme === "dark" ? "dark" : "light",
            },
        };
    } catch (error) {
        console.error("Unable to load saved application data:", error);

        return {
            theme: { theme: "light" },
        };
    }
};

export const store = configureStore({
    reducer: {
        workspace: workspaceReducer,
        theme: themeReducer,
        profile: profileReducer,
    },

    preloadedState: loadSavedData(),
});

// Persist application data
store.subscribe(() => {
    const state = store.getState();

    try {
        localStorage.setItem(
            "flowboardWorkspace",
            JSON.stringify({
                workspaces: state.workspace.workspaces,
                currentWorkspaceId: state.workspace.currentWorkspace?.id,
            })
        );

        localStorage.setItem(
            "flowboardProfile",
            JSON.stringify(state.profile.profile)
        );

        localStorage.setItem("theme", state.theme.theme);
    } catch (error) {
        console.error("Unable to save application data:", error);
    }
});
