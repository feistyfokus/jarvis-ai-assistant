/* ============================================
   JARVIS - Voice Recognition & Synthesis
   ============================================ */

const VoiceRecognition = (() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null;
    let isActive = false;

    return {
        init() {
            if (!SpeechRecognition) {
                console.warn('Speech Recognition API not supported');
                return false;
            }

            recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = true;
            recognition.lang = 'en-US';

            recognition.onstart = () => {
                isActive = true;
            };

            recognition.onend = () => {
                isActive = false;
            };

            recognition.onerror = (event) => {
                this.handleError(event.error);
            };

            return true;
        },

        start(callback) {
            if (!recognition) {
                if (!this.init()) {
                    window.jarvisApp.logSystemMessage(
                        'Speech recognition is not available in your browser. Please use text input instead.'
                    );
                    return;
                }
            }

            let finalTranscript = '';

            recognition.onresult = (event) => {
                let interimTranscript = '';

                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const transcript = event.results[i][0].transcript;

                    if (event.results[i].isFinal) {
                        finalTranscript += transcript + ' ';
                    } else {
                        interimTranscript += transcript;
                    }
                }

                if (finalTranscript) {
                    callback(finalTranscript.trim());
                }
            };

            try {
                recognition.start();
            } catch (error) {
                console.error('Error starting recognition:', error);
            }
        },

        stop() {
            if (recognition && isActive) {
                try {
                    recognition.stop();
                } catch (error) {
                    console.error('Error stopping recognition:', error);
                }
            }
        },

        handleError(error) {
            let message = 'An error occurred with voice recognition.';

            switch (error) {
                case 'no-speech':
                    message = 'No speech detected. Please try again.';
                    break;
                case 'audio-capture':
                    message = 'No microphone found. Please check your device.';
                    break;
                case 'not-allowed':
                    message = 'Microphone access denied. Please check your browser permissions.';
                    break;
                case 'network':
                    message = 'Network error. Please check your connection.';
                    break;
                case 'aborted':
                    return; // User stopped, not an error
            }

            window.jarvisApp.logSystemMessage(message);
            window.jarvisApp.setState('IDLE');
        }
    };
})();

const VoiceSynthesis = (() => {
    const synth = window.speechSynthesis;
    let currentUtterance = null;

    return {
        init() {
            if (!synth) {
                console.warn('Speech Synthesis API not supported');
                return false;
            }
            return true;
        },

        speak(text, onComplete) {
            if (!synth) {
                if (!this.init()) {
                    console.error('Speech Synthesis not available');
                    return;
                }
            }

            // Cancel any ongoing speech
            if (synth.speaking) {
                synth.cancel();
            }

            currentUtterance = new SpeechSynthesisUtterance(text);

            // Get settings from localStorage
            const settings = this.getSettings();

            currentUtterance.rate = parseFloat(settings.rate) || 0.95;
            currentUtterance.pitch = parseFloat(settings.pitch) || 0.9;
            currentUtterance.volume = parseFloat(settings.volume) || 1.0;

            if (settings.voice) {
                const voices = synth.getVoices();
                const selectedVoice = voices.find(v => v.name === settings.voice);
                if (selectedVoice) {
                    currentUtterance.voice = selectedVoice;
                }
            }

            currentUtterance.onstart = () => {
                // Speech started
            };

            currentUtterance.onend = () => {
                if (onComplete) onComplete();
            };

            currentUtterance.onerror = (event) => {
                console.error('Speech synthesis error:', event.error);
                if (onComplete) onComplete();
            };

            try {
                synth.speak(currentUtterance);
            } catch (error) {
                console.error('Error speaking:', error);
                if (onComplete) onComplete();
            }
        },

        stop() {
            if (synth && synth.speaking) {
                try {
                    synth.cancel();
                } catch (error) {
                    console.error('Error stopping speech:', error);
                }
            }
        },

        getSettings() {
            try {
                const settings = localStorage.getItem('jarvis-voice-settings');
                return settings ? JSON.parse(settings) : {};
            } catch (error) {
                console.error('Error reading voice settings:', error);
                return {};
            }
        },

        getAvailableVoices() {
            if (!synth) return [];

            let voices = synth.getVoices();

            if (voices.length === 0) {
                // Wait for voices to load
                return new Promise((resolve) => {
                    synth.onvoiceschanged = () => {
                        resolve(synth.getVoices());
                    };
                });
            }

            return voices;
        }
    };
})();

// Initialize voice modules
document.addEventListener('DOMContentLoaded', () => {
    VoiceRecognition.init();
    VoiceSynthesis.init();

    // Populate voice options
    VoiceSynthesis.getAvailableVoices().then((voices) => {
        const voiceSelect = document.getElementById('voice-select');
        voices.forEach((voice) => {
            const option = document.createElement('option');
            option.value = voice.name;
            option.textContent = `${voice.name} (${voice.lang})`;
            voiceSelect.appendChild(option);
        });

        // Load saved voice
        try {
            const settings = JSON.parse(localStorage.getItem('jarvis-voice-settings') || '{}');
            if (settings.voice) {
                voiceSelect.value = settings.voice;
            }
        } catch (error) {
            console.error('Error loading saved voice:', error);
        }
    });
});
