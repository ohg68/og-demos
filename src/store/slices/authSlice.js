export const createAuthSlice = (set) => ({
    user: null,
    accessToken: null,
    setUser: (user, accessToken) => set({ user, accessToken }),
    logout: () => set({ user: null, accessToken: null }),
})
