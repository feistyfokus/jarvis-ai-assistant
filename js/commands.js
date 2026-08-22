/* ============================================
   JARVIS - Command System
   ============================================ */

// Command registry
window.COMMANDS = {
    time: {
        name: 'time',
        patterns: ['what time is it', 'tell me the time', 'current time', 'what is the time'],
        execute: () => {
            const now = new Date();
            const time = now.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: true 
            });
            return `The current time is ${time}.`;
        }
    },

    date: {
        name: 'date',
        patterns: ['what is today\'s date', 'what is the date today', 'today\'s date', 'current date', 'what date is it'],
        execute: () => {
            const now = new Date();
            const date = now.toLocaleDateString('en-US', { 
                weekday: 'long',
                month: 'long', 
                day: 'numeric', 
                year: 'numeric' 
            });
            return `Today is ${date}.`;
        }
    },

    greeting: {
        name: 'greeting',
        patterns: ['hello jarvis', 'hi jarvis', 'good morning jarvis', 'good evening jarvis', 'hey jarvis', 'hello', 'hi'],
        execute: () => {
            const greetings = [
                'Hello. How can I assist you?',
                'Greetings. What can I help you with?',
                'Good day. Ready to assist.',
                'Online and ready. What do you need?',
                'I am here. How may I help?'
            ];
            return greetings[Math.floor(Math.random() * greetings.length)];
        }
    },

    identity: {
        name: 'identity',
        patterns: ['who are you', 'what are you', 'tell me about yourself', 'who is jarvis'],
        execute: () => {
            return 'I am JARVIS, your Personal AI System. I am designed to assist you with various tasks through voice and text commands. I can tell you the time, date, search the web, open websites, and more.';
        }
    },

    help: {
        name: 'help',
        patterns: ['help', 'what can you do', 'what are my options', 'available commands', 'show commands'],
        execute: () => {
            return 'I can help you with: telling the time and date, searching the web, opening websites like Google, YouTube, and GitHub, performing calculations, telling jokes, providing information, and more. Try asking me a question or saying "open Google".';
        }
    },

    joke: {
        name: 'joke',
        patterns: ['tell me a joke', 'tell a joke', 'make me laugh', 'joke'],
        execute: () => {
            const jokes = [
                'Why do programmers prefer dark mode? Because light attracts bugs.',
                'How many programmers does it take to change a light bulb? None, that\'s a hardware problem.',
                'Why do Java developers wear glasses? Because they don\'t C sharp.',
                'How many bytes walk into a bar? 2GB.',
                'Why did the developer go broke? Because he lost his cache.',
                'What is a programmer\'s favorite hangout place? Foo Bar.',
                'Why do programmers always get Christmas and Halloween confused? Because DEC 25 equals OCT 31.',
                'What\'s a programmer\'s favorite place to hide? The Foo Bar.'
            ];
            return jokes[Math.floor(Math.random() * jokes.length)];
        }
    },

    google: {
        name: 'google',
        patterns: ['open google', 'search google', 'go to google'],
        execute: () => {
            window.open('https://www.google.com', '_blank');
            return 'Opening Google in a new tab.';
        }
    },

    youtube: {
        name: 'youtube',
        patterns: ['open youtube', 'go to youtube', 'youtube'],
        execute: () => {
            window.open('https://www.youtube.com', '_blank');
            return 'Opening YouTube in a new tab.';
        }
    },

    github: {
        name: 'github',
        patterns: ['open github', 'go to github', 'github'],
        execute: () => {
            window.open('https://www.github.com', '_blank');
            return 'Opening GitHub in a new tab.';
        }
    },

    gmail: {
        name: 'gmail',
        patterns: ['open gmail', 'go to gmail', 'gmail', 'email'],
        execute: () => {
            window.open('https://mail.google.com', '_blank');
            return 'Opening Gmail in a new tab.';
        }
    },

    twitter: {
        name: 'twitter',
        patterns: ['open twitter', 'go to twitter', 'twitter', 'x'],
        execute: () => {
            window.open('https://www.twitter.com', '_blank');
            return 'Opening Twitter in a new tab.';
        }
    },

    calculator: {
        name: 'calculator',
        patterns: ['calculate', 'what is', 'compute', 'math'],
        execute: (input) => {
            return CommandProcessor.handleCalculation(input);
        }
    },

    search: {
        name: 'search',
        patterns: ['search', 'search for'],
        execute: (input) => {
            return CommandProcessor.handleSearch(input);
        }
    },

    stop: {
        name: 'stop',
        patterns: ['stop', 'stop speaking', 'be quiet', 'quiet', 'silence'],
        execute: () => {
            window.jarvisApp.stopSpeaking();
            return 'Stopped.';
        }
    },

    settings: {
        name: 'settings',
        patterns: ['open settings', 'settings', 'preferences'],
        execute: () => {
            window.jarvisApp.openSettings();
            return 'Opening settings panel.';
        }
    }
};

// Command processor
const CommandProcessor = (() => {
    return {
        process(input) {
            const normalizedInput = input.toLowerCase().trim();

            // Check each command
            for (const cmdKey in window.COMMANDS) {
                const cmd = window.COMMANDS[cmdKey];
                for (const pattern of cmd.patterns) {
                    if (normalizedInput.includes(pattern)) {
                        try {
                            return cmd.execute(input);
                        } catch (error) {
                            console.error(`Error executing command ${cmd.name}:`, error);
                            return 'An error occurred while processing your command.';
                        }
                    }
                }
            }

            // Unknown command
            return this.handleUnknownCommand(input);
        },

        handleCalculation(input) {
            // Extract numbers and operators
            const match = input.match(/(\d+\.?\d*)\s*(plus|\+|\-|minus|multiply|multiplied by|\*|divide|divided by|\/)\s*(\d+\.?\d*)/i);

            if (!match) {
                return 'I could not parse that calculation. Please try again.';
            }

            const num1 = parseFloat(match[1]);
            const operator = match[2].toLowerCase();
            const num2 = parseFloat(match[3]);

            let result;
            if (operator === 'plus' || operator === '+') {
                result = num1 + num2;
            } else if (operator === 'minus' || operator === '-') {
                result = num1 - num2;
            } else if (operator === 'multiply' || operator === 'multiplied by' || operator === '*') {
                result = num1 * num2;
            } else if (operator === 'divide' || operator === 'divided by' || operator === '/') {
                if (num2 === 0) {
                    return 'Cannot divide by zero.';
                }
                result = num1 / num2;
            }

            // Round to 2 decimal places
            result = Math.round(result * 100) / 100;

            return `${num1} ${operator} ${num2} equals ${result}.`;
        },

        handleSearch(input) {
            // Parse search query
            let query = input;
            let engine = 'google';

            if (input.toLowerCase().includes('youtube')) {
                engine = 'youtube';
                query = input.replace(/search youtube for|youtube/gi, '').trim();
            } else if (input.toLowerCase().includes('google')) {
                query = input.replace(/search google for|search for|google/gi, '').trim();
            }

            if (!query) {
                return 'Please provide a search query.';
            }

            const encodedQuery = encodeURIComponent(query);

            if (engine === 'youtube') {
                window.open(`https://www.youtube.com/results?search_query=${encodedQuery}`, '_blank');
                return `Searching YouTube for ${query}.`;
            } else {
                window.open(`https://www.google.com/search?q=${encodedQuery}`, '_blank');
                return `Searching Google for ${query}.`;
            }
        },

        handleUnknownCommand(input) {
            const responses = [
                'I did not understand that command. Please try again.',
                'I am not sure how to help with that. Try saying "help" for available commands.',
                'That command is not recognized. Would you like help?',
                'I could not process that. Please rephrase your request.'
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }
    };
})();
