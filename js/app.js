/* ============================================
   JARVIS - Main Application Controller
   ============================================ */

class JARVISApp {
    constructor() {
        this.startTime = Date.now();
        this.isListening = false;
        this.isSpeaking = false;
        this.currentState = 'IDLE';
        this.commandLog = [];
        
        this.init();
    }

    init() {
        this.showStartupSequence();
        this.setupEventListeners();
        this.startClocks();
        this.updateCommandCount();
    }

    showStartupSequence() {
        const overlay = document.getElementById('startup-overlay');
        const startupText = document.querySelector('.startup-text');
        
        const sequence = [
            'INITIALIZING CORE...',
            'LOADING VOICE SYSTEM...',
            'LOADING COMMAND MODULE...',
            'CHECKING INTERFACE...',
            'SYSTEM ONLINE'
        ];

        let index = 0;
        const interval = setInterval(() => {
            if (index < sequence.length) {
                startupText.textContent = sequence[index];
                index++;
            } else {
                clearInterval(interval);
                setTimeout(() => {
                    overlay.classList.add('hidden');
                    document.getElementById('app').classList.remove('hidden');
                    this.drawAICore();
                    this.drawWaveform();
                }, 500);
            }
        }, 500);
    }

    setupEventListeners() {
        const micButton = document.getElementById('mic-button');
        const sendButton = document.getElementById('send-button');
        const commandInput = document.getElementById('command-input');
        const settingsButton = document.getElementById('settings-button');
        const modalClose = document.getElementById('modal-close');

        micButton.addEventListener('click', () => this.toggleListening());
        sendButton.addEventListener('click', () => this.processTextCommand());
        commandInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.processTextCommand();
        });
        settingsButton.addEventListener('click', () => this.openSettings());
        modalClose.addEventListener('click', () => this.closeSettings());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                this.toggleListening();
            }
            if (e.code === 'Escape') {
                this.stopSpeaking();
            }
            if (e.ctrlKey && e.code === 'KeyK') {
                e.preventDefault();
                document.getElementById('command-input').focus();
            }
            if (e.ctrlKey && e.code === 'Comma') {
                e.preventDefault();
                this.openSettings();
            }
        });

        // Quick command buttons
        document.querySelectorAll('.quick-cmd-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const command = btn.dataset.command;
                document.getElementById('command-input').value = command;
                this.processTextCommand();
            });
        });

        // Settings modal close on background click
        const modal = document.getElementById('settings-modal');
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeSettings();
            }
        });
    }

    startClocks() {
        const updateTime = () => {
            const now = new Date();
            document.getElementById('current-time').textContent = 
                now.toLocaleTimeString('en-US', { 
                    hour: '2-digit', 
                    minute: '2-digit', 
                    second: '2-digit',
                    hour12: false 
                });
            document.getElementById('current-date').textContent = 
                now.toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric', 
                    year: 'numeric' 
                });
            
            // Update uptime
            const elapsed = Date.now() - this.startTime;
            const hours = Math.floor(elapsed / 3600000);
            const minutes = Math.floor((elapsed % 3600000) / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);
            document.getElementById('uptime').textContent = 
                `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        };

        updateTime();
        setInterval(updateTime, 1000);
    }

    updateCommandCount() {
        const count = Object.keys(window.COMMANDS).length;
        document.getElementById('commands-count').textContent = count;
    }

    toggleListening() {
        if (!this.isListening && !this.isSpeaking) {
            this.startListening();
        } else if (this.isListening) {
            this.stopListening();
        }
    }

    startListening() {
        this.isListening = true;
        this.setState('LISTENING');
        document.getElementById('mic-button').classList.add('active');
        document.getElementById('mic-status').textContent = 'LISTENING';
        
        VoiceRecognition.start((transcript) => {
            this.processVoiceCommand(transcript);
        });
    }

    stopListening() {
        this.isListening = false;
        this.setState('IDLE');
        document.getElementById('mic-button').classList.remove('active');
        document.getElementById('mic-status').textContent = 'READY';
        VoiceRecognition.stop();
    }

    processTextCommand() {
        const input = document.getElementById('command-input');
        const command = input.value.trim();

        if (!command) return;

        this.logUserMessage(command);
        input.value = '';

        this.setState('THINKING');
        
        setTimeout(() => {
            const response = CommandProcessor.process(command);
            this.speak(response);
            this.logSystemMessage(response);
            this.setState('IDLE');
        }, 300);
    }

    processVoiceCommand(transcript) {
        if (!transcript.trim()) return;

        this.logUserMessage(transcript, 'VOICE');
        
        this.setState('THINKING');
        
        setTimeout(() => {
            const response = CommandProcessor.process(transcript);
            this.speak(response);
            this.logSystemMessage(response);
            this.stopListening();
            this.setState('IDLE');
        }, 300);
    }

    speak(text) {
        this.isSpeaking = true;
        this.setState('SPEAKING');
        document.getElementById('mic-button').classList.add('speaking');
        
        VoiceSynthesis.speak(text, () => {
            this.isSpeaking = false;
            document.getElementById('mic-button').classList.remove('speaking');
            this.setState('IDLE');
        });
    }

    stopSpeaking() {
        VoiceSynthesis.stop();
        this.isSpeaking = false;
        document.getElementById('mic-button').classList.remove('speaking');
        this.setState('IDLE');
    }

    setState(newState) {
        this.currentState = newState;
        document.getElementById('core-state').textContent = newState;
        
        // Update waveform based on state
        if (newState === 'LISTENING') {
            this.animateWaveformListen();
        } else if (newState === 'SPEAKING') {
            this.animateWaveformSpeak();
        } else if (newState === 'IDLE') {
            this.animateWaveformIdle();
        }
    }

    logUserMessage(message, source = 'TEXT') {
        const timestamp = new Date().toLocaleTimeString();
        const chatLog = document.getElementById('chat-log');
        
        const messageEl = document.createElement('div');
        messageEl.className = 'chat-message';
        messageEl.innerHTML = `
            <span class="timestamp">[${timestamp}]</span>
            <span class="message-speaker">YOU (${source}):</span>
            <span class="message-text">${this.escapeHtml(message)}</span>
        `;
        
        chatLog.appendChild(messageEl);
        chatLog.scrollTop = chatLog.scrollHeight;
    }

    logSystemMessage(message) {
        const timestamp = new Date().toLocaleTimeString();
        const chatLog = document.getElementById('chat-log');
        
        const messageEl = document.createElement('div');
        messageEl.className = 'system-message';
        messageEl.innerHTML = `
            <span class="timestamp">[${timestamp}]</span>
            <span class="message-speaker">JARVIS:</span>
            <span class="message-text">${this.escapeHtml(message)}</span>
        `;
        
        chatLog.appendChild(messageEl);
        chatLog.scrollTop = chatLog.scrollHeight;
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, (m) => map[m]);
    }

    openSettings() {
        document.getElementById('settings-modal').classList.remove('hidden');
    }

    closeSettings() {
        document.getElementById('settings-modal').classList.add('hidden');
    }

    // AI Core Canvas
    drawAICore() {
        const canvas = document.getElementById('ai-core-canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            const time = Date.now() / 1000;

            // Outer ring
            ctx.strokeStyle = 'rgba(0, 217, 255, 0.3)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(centerX, centerY, 140, 0, Math.PI * 2);
            ctx.stroke();

            // Rotating rings
            const rings = [100, 80, 60];
            rings.forEach((radius, index) => {
                const rotationSpeed = 0.5 + index * 0.1;
                const rotation = time * rotationSpeed;
                
                ctx.strokeStyle = `rgba(0, 217, 255, ${0.5 - index * 0.1})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
                ctx.stroke();

                // Rotating dot on ring
                const dotX = centerX + Math.cos(rotation) * radius;
                const dotY = centerY + Math.sin(rotation) * radius;
                ctx.fillStyle = `rgba(0, 217, 255, ${0.8 - index * 0.1})`;
                ctx.beginPath();
                ctx.arc(dotX, dotY, 2, 0, Math.PI * 2);
                ctx.fill();
            });

            // Central core
            const pulseScale = 0.8 + Math.sin(time * 2) * 0.2;
            ctx.fillStyle = `rgba(0, 217, 255, ${0.6 * pulseScale})`;
            ctx.beginPath();
            ctx.arc(centerX, centerY, 30 * pulseScale, 0, Math.PI * 2);
            ctx.fill();

            // Core border
            ctx.strokeStyle = 'rgba(0, 217, 255, 0.9)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(centerX, centerY, 30 * pulseScale, 0, Math.PI * 2);
            ctx.stroke();

            // Orbiting elements
            for (let i = 0; i < 4; i++) {
                const angle = (time * 0.3 + (i / 4) * Math.PI * 2);
                const orbitX = centerX + Math.cos(angle) * 110;
                const orbitY = centerY + Math.sin(angle) * 110;
                
                ctx.fillStyle = 'rgba(0, 217, 255, 0.7)';
                ctx.beginPath();
                ctx.arc(orbitX, orbitY, 3, 0, Math.PI * 2);
                ctx.fill();
            }

            requestAnimationFrame(animate);
        };

        animate();
    }

    // Waveform Canvas
    drawWaveform() {
        const canvas = document.getElementById('waveform-canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const time = Date.now() / 1000;
            const centerY = canvas.height / 2;
            const width = canvas.width;

            if (this.currentState === 'IDLE') {
                this.drawIdleWaveform(ctx, centerY, width, time);
            } else if (this.currentState === 'LISTENING') {
                this.drawListeningWaveform(ctx, centerY, width, time);
            } else if (this.currentState === 'SPEAKING') {
                this.drawSpeakingWaveform(ctx, centerY, width, time);
            }

            requestAnimationFrame(animate);
        };

        animate();
    }

    drawIdleWaveform(ctx, centerY, width, time) {
        ctx.strokeStyle = 'rgba(0, 217, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();

        for (let x = 0; x < width; x += 5) {
            const y = centerY + Math.sin((x + time * 20) / 50) * 5;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
    }

    drawListeningWaveform(ctx, centerY, width, time) {
        ctx.strokeStyle = 'rgba(0, 217, 255, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();

        for (let x = 0; x < width; x += 3) {
            const randomness = Math.random() * 15 - 7.5;
            const sine = Math.sin((x + time * 40) / 30) * 10;
            const y = centerY + randomness + sine;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
    }

    drawSpeakingWaveform(ctx, centerY, width, time) {
        ctx.strokeStyle = 'rgba(255, 0, 102, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();

        for (let x = 0; x < width; x += 3) {
            const frequency = 0.5 + Math.sin(time) * 0.3;
            const amplitude = 15 + Math.sin(time * 1.5) * 5;
            const y = centerY + Math.sin((x + time * 60) / 30 * frequency) * amplitude;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
    }

    animateWaveformListen() {
        // Waveform animation handled in drawWaveform()
    }

    animateWaveformSpeak() {
        // Waveform animation handled in drawWaveform()
    }

    animateWaveformIdle() {
        // Waveform animation handled in drawWaveform()
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.jarvisApp = new JARVISApp();
});
