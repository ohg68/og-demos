import { useProjectStore } from '../../store/projectStore'

export default function SettingsModal({ onClose }) {
    const { aiModel, setAiModel, aiKeys, setAiKey } = useProjectStore()

    return (
        <div className="fixed inset-0 bg-surface-900/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-surface-800 border border-surface-600 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="px-6 py-4 border-b border-surface-600 flex items-center justify-between bg-surface-700/50">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <span className="text-accent text-2xl">⚙️</span> Settings
                    </h2>
                    <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
                        ✕
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* AI Model Selection */}
                    <section className="space-y-3">
                        <label className="text-sm font-semibold text-white/50 uppercase tracking-wider flex items-center gap-2">
                            🤖 Preferred AI Assistant
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            {['claude', 'gemini', 'openai'].map((m) => (
                                <button
                                    key={m}
                                    onClick={() => setAiModel(m)}
                                    className={`py-2 px-3 rounded-xl border-2 transition-all flex flex-col items-center gap-1 ${aiModel === m
                                            ? 'border-accent bg-accent/10'
                                            : 'border-surface-600 bg-surface-700 hover:border-white/20'
                                        }`}
                                >
                                    <span className="text-xs font-bold uppercase">{m}</span>
                                    <div className={`w-2 h-2 rounded-full ${aiModel === m ? 'bg-accent' : 'bg-transparent'}`} />
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* API Keys Configuration */}
                    <section className="space-y-4">
                        <label className="text-sm font-semibold text-white/50 uppercase tracking-wider flex items-center gap-2">
                            🔑 API Keys
                        </label>

                        <div className="space-y-3 bg-surface-900/50 p-4 rounded-xl border border-surface-600">
                            {/* Claude Key */}
                            <div className="space-y-1.5">
                                <div className="flex justify-between items-center px-1">
                                    <span className="text-xs font-medium text-white/60">Claude (Anthropic)</span>
                                    <a href="https://console.anthropic.com/" target="_blank" rel="noreferrer" className="text-[10px] text-accent hover:underline">Get Key</a>
                                </div>
                                <input
                                    type="password"
                                    value={aiKeys.claude}
                                    onChange={(e) => setAiKey('claude', e.target.value)}
                                    placeholder="sk-ant-..."
                                    className="w-full bg-surface-700 border border-surface-500 rounded-lg px-3 py-2 text-sm text-white focus:border-accent outline-none transition-colors"
                                />
                            </div>

                            {/* Gemini Key */}
                            <div className="space-y-1.5">
                                <div className="flex justify-between items-center px-1">
                                    <span className="text-xs font-medium text-white/60">Gemini (Google)</span>
                                    <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-[10px] text-accent hover:underline">Get Key</a>
                                </div>
                                <input
                                    type="password"
                                    value={aiKeys.gemini}
                                    onChange={(e) => setAiKey('gemini', e.target.value)}
                                    placeholder="AIzaSy..."
                                    className="w-full bg-surface-700 border border-surface-500 rounded-lg px-3 py-2 text-sm text-white focus:border-accent outline-none transition-colors"
                                />
                            </div>

                            {/* OpenAI Key */}
                            <div className="space-y-1.5">
                                <div className="flex justify-between items-center px-1">
                                    <span className="text-xs font-medium text-white/60">OpenAI (GPT-4)</span>
                                    <a href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer" className="text-[10px] text-accent hover:underline">Get Key</a>
                                </div>
                                <input
                                    type="password"
                                    value={aiKeys.openai}
                                    onChange={(e) => setAiKey('openai', e.target.value)}
                                    placeholder="sk-..."
                                    className="w-full bg-surface-700 border border-surface-500 rounded-lg px-3 py-2 text-sm text-white focus:border-accent outline-none transition-colors"
                                />
                            </div>
                        </div>

                        <p className="text-[10px] text-white/30 italic text-center px-4">
                            Your keys are saved locally in your browser and never sent to our servers.
                        </p>
                    </section>
                </div>

                <div className="px-6 py-4 bg-surface-700/30 border-t border-surface-600 flex justify-end">
                    <button
                        onClick={onClose}
                        className="bg-accent hover:bg-accent-light text-white px-6 py-2 rounded-xl font-bold text-sm transition-all"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    )
}
