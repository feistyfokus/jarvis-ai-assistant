/* ============================================
   JARVIS - UI Utilities
   ============================================ */

const UI = (() => {
    return {
        init() {
            this.setupTheme();
            this.setupAnimations();
        },

        setupTheme() {
            try {
                const savedTheme = localStorage.getItem('jarvis-theme') || 'cyan';
                document.documentElement.setAttribute('data-theme', savedTheme);
                this.setActiveThemeButton(savedTheme);
            } catch (error) {
                console.error('Error setting theme:', error);
            }
        },

        setActiveThemeButton(theme) {
            document.querySelectorAll('.color-btn').forEach(btn => {
                btn.classList.remove('active');
                if (btn.dataset.theme === theme) {
                    btn.classList.add('active');
                }
            });
        },

        setTheme(theme) {
            try {
                document.documentElement.setAttribute('data-theme', theme);
                localStorage.setItem('jarvis-theme', theme);
                this.setActiveThemeButton(theme);
            } catch (error) {
                console.error('Error changing theme:', error);
            }
        },

        setupAnimations() {
            // Check for reduced motion preference
            const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            
            if (prefersReducedMotion) {
                document.body.classList.add('reduced-motion');
            }

            // Watch for changes to reduced motion preference
            window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
                if (e.matches) {
                    document.body.classList.add('reduced-motion');
                } else {
                    document.body.classList.remove('reduced-motion');
                }
            });
        },

        updateMicStatus(status) {
            const micStatus = document.getElementById('mic-status');
            const micIndicator = document.getElementById('mic-indicator');

            micStatus.textContent = status;

            if (status === 'LISTENING') {
                micIndicator.classList.add('listening');
                micIndicator.classList.remove('offline');
            } else if (status === 'READY') {
                micIndicator.classList.remove('listening', 'offline');
            } else if (status === 'ERROR') {
                micIndicator.classList.add('offline');
                micIndicator.classList.remove('listening');
            }
        },

        showNotification(message, type = 'info') {
            const notification = document.createElement('div');
            notification.className = `notification notification-${type}`;
            notification.textContent = message;

            document.body.appendChild(notification);

            setTimeout(() => {
                notification.classList.add('show');
            }, 10);

            setTimeout(() => {
                notification.classList.remove('show');
                setTimeout(() => {
                    notification.remove();
                }, 300);
            }, 3000);
        },

        focusCommandInput() {
            document.getElementById('command-input').focus();
        },

        clearCommandInput() {
            document.getElementById('command-input').value = '';
        },

        scrollChatLogToBottom() {
            const chatLog = document.getElementById('chat-log');
            chatLog.scrollTop = chatLog.scrollHeight;
        }
    };
})();

// Initialize UI
document.addEventListener('DOMContentLoaded', () => {
    UI.init();
});

// Notification styles (added dynamically)
const style = document.createElement('style');
style.textContent = `
    .notification {
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 16px 24px;
        background: rgba(10, 14, 39, 0.95);
        border: 2px solid var(--primary-color);
        border-radius: 4px;
        color: var(--text-primary);
        font-family: var(--font-family);
        z-index: 2000;
        opacity: 0;
        transform: translateX(400px);
        transition: all 300ms ease-out;
        max-width: 300px;
        word-wrap: break-word;
    }

    .notification.show {
        opacity: 1;
        transform: translateX(0);
    }

    .notification-info {
        border-color: var(--primary-color);
    }

    .notification-success {
        border-color: var(--accent-color);
    }

    .notification-error {
        border-color: #ff3333;
    }

    .notification-warning {
        border-color: #ffaa00;
    }
`;
document.head.appendChild(style);
