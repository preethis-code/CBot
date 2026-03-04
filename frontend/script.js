console.log("script loaded");

document.addEventListener('DOMContentLoaded', () => {

    /* ---------- API BASE (VERY IMPORTANT) ---------- */
    const API_BASE = window.location.origin + '/api';

    /* ---------- SESSION STATE ---------- */
    let currentUser = {
        email: null,
        role: 'student'
    };

    /* ---------- ELEMENTS ---------- */
    const authContainer = document.getElementById('auth-container');
    const loginView = document.getElementById('login-view');
    const signupView = document.getElementById('signup-view');
    const chatContainer = document.getElementById('chat-container');
    const chatMessages = document.getElementById('chat-messages');
    const userInput = document.getElementById('user-input');
    const sendButton = document.getElementById('send-button');
    const logoutBtn = document.getElementById('logout-btn');
    const themeToggle = document.getElementById('theme-toggle');
    const homeBtn = document.getElementById('home-btn');
    const backBtn = document.getElementById('back-btn');
    const sunIcon = document.querySelector('.sun-icon');
    const moonIcon = document.querySelector('.moon-icon');
    const roleBadge = document.getElementById('user-role-badge');

    const dashboardView = document.getElementById('dashboard-view');
    const messagesView = document.getElementById('messages-view');
    const typingIndicator = document.getElementById('typing-indicator');

    const feedbackText = document.getElementById('feedback-text');
    const submitFeedback = document.getElementById('submit-feedback');
    const feedbackMsg = document.getElementById('feedback-msg');

    const loginBtn = document.getElementById('login-btn');
    const loginEmail = document.getElementById('login-email');
    const loginPassword = document.getElementById('login-password');
    const loginMessage = document.getElementById('login-message');
    const showSignup = document.getElementById('show-signup');

    const signupBtn = document.getElementById('signup-btn');
    const signupEmail = document.getElementById('signup-email');
    const signupPassword = document.getElementById('signup-password');
    const signupRole = document.getElementById('signup-role');
    const signupMessage = document.getElementById('signup-message');
    const showLogin = document.getElementById('show-login');

    /* ---------- THEME ---------- */
    const currentTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcons(currentTheme);

    themeToggle?.addEventListener('click', () => {
        const theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        updateThemeIcons(theme);
    });

    function updateThemeIcons(theme) {
        if (!sunIcon || !moonIcon) return;
        sunIcon.style.display = theme === 'dark' ? 'block' : 'none';
        moonIcon.style.display = theme === 'dark' ? 'none' : 'block';
    }

    /* ---------- VIEW SWITCH ---------- */
    function switchToView(view) {
        const viewport = document.querySelector('.chat-viewport');
        if (view === 'chat') {
            dashboardView.style.display = 'none';
            messagesView.style.display = 'block';
            backBtn.style.display = 'flex';
            homeBtn.style.display = 'none';
        } else {
            dashboardView.style.display = 'block';
            messagesView.style.display = 'none';
            backBtn.style.display = 'none';
            homeBtn.style.display = 'flex';
        }
        if (viewport) viewport.scrollTop = 0;
    }

    /* ---------- CHAT ---------- */
    function addMessage(text, isBot = true) {
        if (!text) return;

        if (messagesView.style.display === 'none') switchToView('chat');

        const msg = document.createElement('div');
        msg.className = `message ${isBot ? 'bot-message' : 'user-message'}`;

        const bubble = document.createElement('div');
        bubble.className = 'message-bubble';
        bubble.textContent = text;

        msg.appendChild(bubble);
        chatMessages.appendChild(msg);

        setTimeout(() => {
            const viewport = document.querySelector('.chat-viewport');
            if (viewport) viewport.scrollTop = viewport.scrollHeight;
        }, 50);
    }

    async function getBotResponse(query) {
        typingIndicator.style.display = 'flex';

        // Add 1 second typing delay for human-like feel
        await new Promise(resolve => setTimeout(resolve, 1000));

        try {
            const res = await fetch(`${API_BASE}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: query, email: currentUser.email })
            });

            const data = await res.json();
            return data.reply;
        } catch (error) {
            console.error("Chat error:", error);
            return "Oops! I'm having a little trouble connecting to my brain. Please try again in a moment! 🔌";
        } finally {
            typingIndicator.style.display = 'none';
        }
    }

    async function handleSend(textOverride = null) {
        const text = textOverride || userInput.value.trim();
        if (!text) return;

        addMessage(text, false);
        userInput.value = '';

        const reply = await getBotResponse(text);
        addMessage(reply, true);
    }

    sendButton.addEventListener('click', () => handleSend());
    userInput.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    });

    // Quick Suggestion buttons
    document.querySelectorAll('.suggestion-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const query = btn.getAttribute('data-query');
            handleSend(query.charAt(0).toUpperCase() + query.slice(1));
        });
    });

    /* ---------- LOGIN ---------- */
    loginBtn.addEventListener('click', async () => {
        const email = loginEmail.value.trim();
        const password = loginPassword.value.trim();

        if (!email || !password) {
            loginMessage.textContent = 'Enter email & password';
            return;
        }

        try {
            const res = await fetch(`${API_BASE}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (!data.success) {
                loginMessage.textContent = data.message;
                return;
            }

            currentUser = data.user;

            roleBadge.textContent = currentUser.role;
            authContainer.style.display = 'none';
            chatContainer.style.display = 'flex';
            switchToView('dashboard');

        } catch {
            loginMessage.textContent = 'Server error';
        }
    });

    /* ---------- SIGNUP ---------- */
    signupBtn.addEventListener('click', async () => {
        const email = signupEmail.value.trim();
        const password = signupPassword.value.trim();
        const role = signupRole.value;

        if (!email || !password) {
            signupMessage.textContent = 'Please fill in all fields';
            signupMessage.style.color = "var(--error)";
            return;
        }

        signupBtn.disabled = true;
        signupBtn.textContent = 'Creating...';

        try {
            console.log("Attempting signup for:", email);
            const res = await fetch(`${API_BASE}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, role })
            });

            const data = await res.json();

            if (data.success) {
                signupMessage.textContent = 'Account created! Switching to login...';
                signupMessage.style.color = "#4ade80"; // Bright/success green

                // Clear fields
                signupEmail.value = '';
                signupPassword.value = '';

                // Redirect to login after a short delay
                setTimeout(() => {
                    signupView.style.display = 'none';
                    loginView.style.display = 'flex';
                    loginMessage.textContent = 'Please login with your new account';
                    loginMessage.style.color = "var(--accent)";
                    signupMessage.textContent = '';
                }, 2000);
            } else {
                signupMessage.textContent = data.message || 'Signup failed';
                signupMessage.style.color = "var(--error)";
            }
        } catch (error) {
            console.error("Signup error:", error);
            signupMessage.textContent = 'Server connection error';
            signupMessage.style.color = "var(--error)";
        } finally {
            signupBtn.disabled = false;
            signupBtn.textContent = 'Sign Up';
        }
    });

    showSignup?.addEventListener('click', (e) => {
        e.preventDefault();
        loginView.style.display = 'none';
        signupView.style.display = 'flex';
    });

    showLogin?.addEventListener('click', (e) => {
        e.preventDefault();
        signupView.style.display = 'none';
        loginView.style.display = 'flex';
    });

    /* ---------- LOGOUT ---------- */
    logoutBtn.addEventListener('click', () => {
        chatContainer.style.display = 'none';
        authContainer.style.display = 'flex';
        chatMessages.innerHTML = '';
        currentUser = { email: null, role: 'student' };
    });

    /* ---------- NAVIGATION & CARDS ---------- */
    backBtn?.addEventListener('click', () => switchToView('dashboard'));
    homeBtn?.addEventListener('click', () => switchToView('dashboard'));

    document.querySelectorAll('.category-card').forEach(card => {
        card.addEventListener('click', () => {
            const query = card.getAttribute('data-query');
            handleSend(query);
        });
    });

    /* ---------- FEEDBACK ---------- */
    submitFeedback?.addEventListener('click', () => {
        const text = feedbackText.value.trim();
        if (text) {
            feedbackMsg.textContent = "Thank you for your feedback!";
            feedbackMsg.style.color = "var(--accent)";
            feedbackText.value = "";
            setTimeout(() => {
                feedbackMsg.textContent = "";
            }, 3000);
        } else {
            feedbackMsg.textContent = "Please enter some feedback.";
            feedbackMsg.style.color = "var(--error)";
        }
    });

});
