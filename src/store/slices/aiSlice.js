export const createAiSlice = (set) => ({
    aiModel: localStorage.getItem('sm_ai_model') || 'claude',
    aiKeys: {
        claude: localStorage.getItem('sm_claude_key') || import.meta.env.VITE_CLAUDE_API_KEY || '',
        gemini: localStorage.getItem('sm_gemini_key') || import.meta.env.VITE_GEMINI_API_KEY || '',
        openai: localStorage.getItem('sm_openai_key') || import.meta.env.VITE_OPENAI_API_KEY || '',
    },

    setAiModel: (model) => {
        localStorage.setItem('sm_ai_model', model)
        set({ aiModel: model })
    },

    setAiKey: (provider, key) => {
        localStorage.setItem(`sm_${provider}_key`, key)
        set((s) => ({
            aiKeys: { ...s.aiKeys, [provider]: key },
        }))
    },
})
