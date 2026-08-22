/* ============================================
   JARVIS - Settings Manager
   ============================================ */

const SettingsManager = (() => {
    const STORAGE_KEY = 'jarvis-settings';
    const VOICE_SETTINGS_KEY = 'jarvis-voice-settings';

    const defaultSettings = {
        theme: 'cyan',
        autoListen: false,
        soundEffects: true,
        showTimestamps: true,
        reducedAnimations: false,
        voice: '',
        rate: 0.95,
        pitch: 0.9,
        volume: 1.0
    };

    return {
        init() {
            this.loadSettings();
            this.setupEventListeners();
        },

        setupEventListeners() {
            const modal = document.getElementById('settings-modal');
            const saveButton = document.getElementById('settings-save');
            const themeButtons = document.querySelectorAll('.color-btn');
            const voiceSelect = document.getElementById('voice-select');
            const rateSlider = document.getElementById('voice-rate');
            const pitchSlider = document.getElementById('voice-pitch');
            const volumeSlider = document.getElementById('voice-volume');
            const autoListenCheckbox = document.getElementById('auto-listen');
            const soundEffectsCheckbox = document.getElementById('sound-effects');
            const showTimestampsCheckbox = document.getElementById('show-timestamps');
            const reducedAnimationsCheckbox = document.getElementById('reduced-animations');

            // Theme buttons
            themeButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    const theme = btn.dataset.theme;
                    UI.setTheme(theme);
                    themeButtons.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                });
            });

            // Voice settings sliders
            rateSlider.addEventListener('input', (e) => {
                document.getElementById('rate-value').textContent = e.target.value;
            });

            pitchSlider.addEventListener('input', (e) => {
                document.getElementById('pitch-value').textContent = e.target.value;
            });

            volumeSlider.addEventListener('input', (e) => {
                document.getElementById('volume-value').textContent = e.target.value + '%';
            });

            // Save button
            saveButton.addEventListener('click', () => {
                this.saveSettings();
                UI.showNotification('Settings saved successfully.', 'success');
                window.jarvisApp.closeSettings();
            });

            // Auto-load current settings into form
            modal.addEventListener('click', () => {
                setTimeout(() => {
                    this.loadSettingsIntoForm();
                }, 0);
            });
        },

        loadSettings() {
            try {
                const saved = localStorage.getItem(STORAGE_KEY);
                const voiceSettings = localStorage.getItem(VOICE_SETTINGS_KEY);

                if (saved) {
                    const settings = JSON.parse(saved);
                    Object.assign(defaultSettings, settings);
                }

                if (voiceSettings) {
                    const voiceSettings_ = JSON.parse(voiceSettings);
                    Object.assign(defaultSettings, voiceSettings_);
                }

                this.applySettings(defaultSettings);
            } catch (error) {
                console.error('Error loading settings:', error);
            }
        },

        loadSettingsIntoForm() {
            try {
                const settings = this.getSettings();

                // Theme
                const activeThemeBtn = document.querySelector(`.color-btn[data-theme="${settings.theme}"]`);
                if (activeThemeBtn) {
                    document.querySelectorAll('.color-btn').forEach(btn => btn.classList.remove('active'));
                    activeThemeBtn.classList.add('active');
                }

                // Voice
                document.getElementById('voice-select').value = settings.voice || '';
                document.getElementById('voice-rate').value = settings.rate;
                document.getElementById('voice-pitch').value = settings.pitch;
                document.getElementById('voice-volume').value = settings.volume * 100;

                document.getElementById('rate-value').textContent = settings.rate;
                document.getElementById('pitch-value').textContent = settings.pitch;
                document.getElementById('volume-value').textContent = (settings.volume * 100).toFixed(0) + '%';

                // Behavior
                document.getElementById('auto-listen').checked = settings.autoListen;
                document.getElementById('sound-effects').checked = settings.soundEffects;
                document.getElementById('show-timestamps').checked = settings.showTimestamps;
                document.getElementById('reduced-animations').checked = settings.reducedAnimations;
            } catch (error) {
                console.error('Error loading settings into form:', error);
            }
        },

        saveSettings() {
            try {
                const settings = {
                    theme: document.querySelector('.color-btn.active')?.dataset.theme || 'cyan',
                    autoListen: document.getElementById('auto-listen').checked,
                    soundEffects: document.getElementById('sound-effects').checked,
                    showTimestamps: document.getElementById('show-timestamps').checked,
                    reducedAnimations: document.getElementById('reduced-animations').checked
                };

                const voiceSettings = {
                    voice: document.getElementById('voice-select').value,
                    rate: parseFloat(document.getElementById('voice-rate').value),
                    pitch: parseFloat(document.getElementById('voice-pitch').value),
                    volume: parseFloat(document.getElementById('voice-volume').value) / 100
                };

                localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
                localStorage.setItem(VOICE_SETTINGS_KEY, JSON.stringify(voiceSettings));

                Object.assign(defaultSettings, settings, voiceSettings);
                this.applySettings(defaultSettings);
            } catch (error) {
                console.error('Error saving settings:', error);
                UI.showNotification('Error saving settings.', 'error');
            }
        },

        getSettings() {
            try {
                const saved = localStorage.getItem(STORAGE_KEY);
                const voiceSettings = localStorage.getItem(VOICE_SETTINGS_KEY);

                let settings = { ...defaultSettings };

                if (saved) {
                    Object.assign(settings, JSON.parse(saved));
                }

                if (voiceSettings) {
                    Object.assign(settings, JSON.parse(voiceSettings));
                }

                return settings;
            } catch (error) {
                console.error('Error getting settings:', error);
                return defaultSettings;
            }
        },

        applySettings(settings) {
            // Apply theme
            if (settings.theme) {
                UI.setTheme(settings.theme);
            }

            // Apply reduced animations
            if (settings.reducedAnimations) {
                document.body.classList.add('reduced-motion');
            } else {
                document.body.classList.remove('reduced-motion');
            }

            // Apply show timestamps
            if (!settings.showTimestamps) {
                document.querySelectorAll('.timestamp').forEach(el => {
                    el.style.display = 'none';
                });
            } else {
                document.querySelectorAll('.timestamp').forEach(el => {
                    el.style.display = 'block';
                });
            }
        },

        getSetting(key) {
            return this.getSettings()[key] || defaultSettings[key];
        },

        setSetting(key, value) {
            const settings = this.getSettings();
            settings[key] = value;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
            this.applySettings(settings);
        }
    };
})();

// Initialize settings manager
document.addEventListener('DOMContentLoaded', () => {
    SettingsManager.init();
});
