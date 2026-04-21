// INITIAL STATE & STORAGE
let currentUser = null;
let polls = JSON.parse(localStorage.getItem('bv_polls')) || [];
let sharedPolls = JSON.parse(localStorage.getItem('bv_shared_polls')) || [];
let currentEditingPoll = null;
let pollVotes = JSON.parse(localStorage.getItem('bv_poll_votes')) || {};
let pollOptionImages = {};
let wheelSpinning = false;

// LANDING DEMO STATE
let landingDemoVotes = {
    straw: { 'Design': 0, 'Speed': 0, 'Security': 0 },
    image: { 'Image1': 0, 'Image2': 0 },
    political: { 'Agree': 0, 'Neutral': 0, 'Disagree': 0 },
    class: { 'Python': 0, 'JavaScript': 0 },
    wheel: { 'Spin': 0 },
    quiz: { 'Option1': 0, 'Option2': 0, 'Option3': 0, 'Option4': 0 }
};

let demoVoted = {
    straw: false,
    image: false,
    political: false,
    class: false,
    wheel: false,
    quiz: false
};

const ADMIN_EMAIL = 'admin@brightvote.com';
const ADMIN_PASSWORD = 'admin123';

const mockUsers = {
    'demo@brightvote.com': { 
        name: 'Demo', 
        fullName: 'Demo User', 
        email: 'demo@brightvote.com',
        premium: true,
        isAdmin: false,
        pollsCreated: 3,
        maxPolls: 999
    },
    'test@test.com': { 
        name: 'Test', 
        fullName: 'Test User', 
        email: 'test@test.com',
        premium: false,
        isAdmin: false,
        pollsCreated: 2,
        maxPolls: 5
    },
    [ADMIN_EMAIL]: {
        name: 'Admin',
        fullName: 'Admin User',
        email: ADMIN_EMAIL,
        premium: true,
        isAdmin: true,
        pollsCreated: 0,
        maxPolls: 999
    }
};

const pollTemplates = {
    'Straw Poll': {
        defaultOptions: ['Option 1', 'Option 2', 'Option 3'],
        allowMultiple: false,
        description: 'Quick simple poll - single vote only',
        type: 'straw'
    },
    'Image Poll': {
        defaultOptions: ['Image 1', 'Image 2', 'Image 3'],
        allowMultiple: false,
        description: 'Visual voting poll - vote on images',
        type: 'image'
    },
    'Political Poll': {
        defaultOptions: ['Question 1', 'Question 2', 'Question 3'],
        allowMultiple: false,
        description: 'Matrix comparison with percentage bars',
        type: 'political',
        matrixOptions: ['Option A', 'Option B']
    },
    'Class Poll': {
        defaultOptions: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
        allowMultiple: false,
        description: 'Vote and see results ranked highest to lowest',
        type: 'class'
    },
    'Spin the Wheel': {
        defaultOptions: ['Option 1', 'Option 2', 'Option 3', 'Option 4', 'Option 5'],
        allowMultiple: false,
        description: 'Interactive spinning wheel',
        type: 'wheel',
        wheelSize: 'medium'
    },
    'Quiz Poll': {
        defaultOptions: [{ question: 'Question 1', answers: ['Option A', 'Option B', 'Option C', 'Option D'] }],
        allowMultiple: false,
        description: 'Multiple questions with 4 choices each',
        type: 'quiz'
    },
    'Text Answer Poll': {
        defaultOptions: [{ question: 'Question 1' }],
        allowMultiple: false,
        description: 'Multiple open-ended text response questions',
        type: 'textAnswer'
    }
};

let adminContent = JSON.parse(localStorage.getItem('bv_admin_content')) || {
    political: {
        title: 'Political Sentiment',
        description: 'Measure public approval ratings and demographic shifts using our matrix-logic polls.',
        imageUrl: ''
    },
    straw: {
        title: 'Quick Straw Polls',
        description: 'The fastest way to get a non-binding "temperature check" of any group instantly.',
        imageUrl: ''
    }
};

// INITIALIZE ON PAGE LOAD
window.addEventListener('DOMContentLoaded', function() {
    console.log('Page loaded');
    checkAuth();
    checkVotingPage();
    if (localStorage.getItem('bv_theme') === 'dark') {
        document.body.classList.add('dark-mode');
    }
    loadAdminContent();
    drawWheelDemo();
    initDemoButtons();
    initGlobalButtons();
});

// INITIALIZE GLOBAL BUTTON EVENTS
function initGlobalButtons() {
    // Get Started button on landing
    const getStartedBtns = document.querySelectorAll('.btn-primary[onclick*="showAuthModal"]');
    getStartedBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            showAuthModal();
        });
    });

    // Live Demo button
    const demoBtns = document.querySelectorAll('.btn-outline[onclick*="scrollToSection"]');
    demoBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.getAttribute('onclick').match(/'([^']+)'/)[1];
            scrollToSection(sectionId);
        });
    });
}

// --- DEMO BUTTONS INITIALIZATION ---
function initDemoButtons() {
    // Straw Poll Demo
    const strawButtons = document.querySelectorAll('#landing-demo-straw .btn-demo-opt');
    strawButtons.forEach((btn, idx) => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            voteLandingDemo(['Design', 'Speed', 'Security'][idx], 'straw');
            updateStrawDemoDisplay();
        });
    });

    // Image Poll Demo
    const imageButtons = document.querySelectorAll('#landing-demo-image .image-option-btn');
    imageButtons.forEach((btn, idx) => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            voteLandingDemo(['Image1', 'Image2'][idx], 'image');
            updateImageDemoDisplay();
        });
    });

    // Political Poll Demo
    const politicalButtons = document.querySelectorAll('#landing-demo-political .btn-political');
    politicalButtons.forEach((btn, idx) => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            voteLandingDemo(['Agree', 'Neutral', 'Disagree'][idx], 'political');
            updatePoliticalDemoDisplay();
        });
    });

    // Class Poll Demo
    const classButtons = document.querySelectorAll('#landing-demo-class .btn-demo-class');
    classButtons.forEach((btn, idx) => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            voteLandingDemo(['Python', 'JavaScript'][idx], 'class');
            updateClassDemoDisplay();
        });
    });

    // Quiz Demo
    const quizButtons = document.querySelectorAll('#landing-demo-quiz .quiz-option-btn');
    quizButtons.forEach((btn, idx) => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            voteLandingDemo('Option' + (idx + 1), 'quiz');
            updateQuizDemoDisplay();
        });
    });
}

// --- WHEEL DEMO CANVAS ---
function drawWheelDemo() {
    const canvas = document.getElementById('wheelCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 70;
    
    const options = ['Option 1', 'Option 2', 'Option 3', 'Option 4', 'Option 5'];
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const sliceAngle = (Math.PI * 2) / options.length;
    
    options.forEach((option, i) => {
        const startAngle = i * sliceAngle;
        const endAngle = (i + 1) * sliceAngle;
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = colors[i];
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        const textAngle = startAngle + sliceAngle / 2;
        const textX = centerX + Math.cos(textAngle) * (radius * 0.65);
        const textY = centerY + Math.sin(textAngle) * (radius * 0.65);
        
        ctx.save();
        ctx.translate(textX, textY);
        ctx.rotate(textAngle);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 10px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(option, 0, 0);
        ctx.restore();
    });
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = '#ff9500';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    canvas.addEventListener('click', spinWheelDemo);
}

function spinWheelDemo() {
    if (wheelSpinning || demoVoted.wheel) return;
    wheelSpinning = true;
    
    const canvas = document.getElementById('wheelCanvas');
    const ctx = canvas.getContext('2d');
    let rotation = 0;
    const spinAmount = Math.random() * 360 + 720;
    const duration = 2000;
    const startTime = Date.now();
    
    function animate() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeOut = 1 - Math.pow(1 - progress, 3);
        rotation = spinAmount * easeOut;
        
        redrawWheel(rotation);
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            wheelSpinning = false;
            demoVoted.wheel = true;
            voteLandingDemo('Spin', 'wheel');
            updateWheelDemoDisplay();
        }
    }
    
    animate();
}

function redrawWheel(rotation) {
    const canvas = document.getElementById('wheelCanvas');
    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 70;
    
    const options = ['Option 1', 'Option 2', 'Option 3', 'Option 4', 'Option 5'];
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];
    
    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.translate(centerX, centerY);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.translate(-centerX, -centerY);
    
    const sliceAngle = (Math.PI * 2) / options.length;
    
    options.forEach((option, i) => {
        const startAngle = i * sliceAngle;
        const endAngle = (i + 1) * sliceAngle;
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = colors[i];
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
    });
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = '#ff9500';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.restore();
}

// --- LANDING DEMO FUNCTIONS ---
function voteLandingDemo(optionName, pollType) {
    if (demoVoted[pollType] && pollType !== 'wheel') return;
    
    if (!landingDemoVotes[pollType]) {
        landingDemoVotes[pollType] = {};
    }
    
    if (!landingDemoVotes[pollType][optionName]) {
        landingDemoVotes[pollType][optionName] = 0;
    }
    
    landingDemoVotes[pollType][optionName]++;
    if (pollType !== 'wheel') {
        demoVoted[pollType] = true;
    }
}

function updateStrawDemoDisplay() {
    const container = document.getElementById('landing-demo-straw');
    if (!container) return;
    
    const buttons = container.querySelectorAll('button');
    const options = ['Design', 'Speed', 'Security'];
    const emojis = ['🎨', '⚡', '🔒'];
    
    buttons.forEach((btn, idx) => {
        const votes = landingDemoVotes.straw[options[idx]] || 0;
        if (demoVoted.straw) {
            btn.style.background = votes > 0 ? '#0066ff' : 'white';
            btn.style.color = votes > 0 ? 'white' : '#0066ff';
            btn.style.border = '2px solid #0066ff';
        }
        btn.textContent = `${emojis[idx]} ${options[idx]} (${votes})`;
    });
}

function updateImageDemoDisplay() {
    const container = document.getElementById('landing-demo-image');
    if (!container) return;
    
    const buttons = container.querySelectorAll('button');
    const optionKeys = ['Image1', 'Image2'];
    const emojis = ['🌆', '🌅'];
    
    buttons.forEach((btn, idx) => {
        const votes = landingDemoVotes.image[optionKeys[idx]] || 0;
        const imageDiv = btn.querySelector('.demo-image');
        if (imageDiv) {
            imageDiv.textContent = `${emojis[idx]}`;
        }
        if (demoVoted.image) {
            btn.style.background = votes > 0 ? '#ec4899' : 'white';
            btn.style.borderColor = '#ec4899';
        }
        const span = btn.querySelector('span');
        if (span) span.textContent = `${['Sunset', 'Sunrise'][idx]} (${votes})`;
    });
}

function updatePoliticalDemoDisplay() {
    const container = document.getElementById('landing-demo-political');
    if (!container) return;
    
    const buttons = container.querySelectorAll('button');
    const options = ['Agree', 'Neutral', 'Disagree'];
    
    buttons.forEach((btn, idx) => {
        const votes = landingDemoVotes.political[options[idx]] || 0;
        if (options[idx] === 'Agree') {
            btn.textContent = `✓ Agree (${votes})`;
        } else if (options[idx] === 'Neutral') {
            btn.textContent = `= Neutral (${votes})`;
        } else if (options[idx] === 'Disagree') {
            btn.textContent = `✗ Disagree (${votes})`;
        }
        if (demoVoted.political) {
            if (votes > 0) {
                if (options[idx] === 'Agree') btn.style.background = '#22c55e';
                else if (options[idx] === 'Neutral') btn.style.background = '#f59e0b';
                else btn.style.background = '#ef4444';
                btn.style.color = 'white';
            }
        }
    });
}

function updateClassDemoDisplay() {
    const container = document.getElementById('landing-demo-class');
    if (!container) return;
    
    const buttons = container.querySelectorAll('button');
    const options = ['Python', 'JavaScript'];
    const emojis = ['🐍', '⚡'];
    
    buttons.forEach((btn, idx) => {
        const votes = landingDemoVotes.class[options[idx]] || 0;
        btn.textContent = `${emojis[idx]} ${options[idx]} (${votes})`;
        if (demoVoted.class) {
            btn.style.background = votes > 0 ? '#10b981' : 'white';
            btn.style.color = votes > 0 ? 'white' : '#10b981';
            btn.style.border = '2px solid #10b981';
        }
    });
}

function updateQuizDemoDisplay() {
    const container = document.getElementById('landing-demo-quiz');
    if (!container) return;
    
    const buttons = container.querySelectorAll('button');
    const options = ['Option A', 'Option B', 'Option C', 'Option D'];
    
    buttons.forEach((btn, idx) => {
        const votes = landingDemoVotes.quiz['Option' + (idx + 1)] || 0;
        btn.textContent = `${options[idx]} (${votes})`;
        if (demoVoted.quiz) {
            btn.style.background = votes > 0 ? '#ef4444' : 'white';
            btn.style.color = votes > 0 ? 'white' : '#ef4444';
            btn.style.border = '2px solid #ef4444';
        }
    });
}

function updateWheelDemoDisplay() {
    drawWheelDemo();
}

// --- REST OF THE CODE CONTINUES BELOW ---
// (All the other functions remain the same as before)

// CHECK VOTING PAGE
function checkVotingPage() {
    const params = new URLSearchParams(window.location.search);
    const pollId = params.get('vote');
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const sharedData = hashParams.get('data') || params.get('data');
    const editId = params.get('edit');
    
    if (pollId) {
        showVotingPage(pollId, sharedData);
    } else if (editId && currentUser) {
        const sharedPoll = sharedPolls.find(p => p.shareKey === editId);
        if (sharedPoll) {
            openSharedEditorModal(editId);
        }
    }
}

function decodeSharePayload(encodedPayload) {
    try {
        const json = atob(decodeURIComponent(encodedPayload));
        const parsed = JSON.parse(json);
        if (!parsed || typeof parsed !== 'object' || !parsed.id || !parsed.title || !Array.isArray(parsed.options)) {
            return null;
        }
        return parsed;
    } catch (error) {
        return null;
    }
}

function encodeSharePayload(poll) {
    const normalizeShareImage = (imageValue) => {
        if (!imageValue) return null;
        // Data URLs from uploaded images are too large for reliable URL sharing.
        if (typeof imageValue === 'string' && imageValue.startsWith('data:image/')) {
            return null;
        }
        return imageValue;
    };

    const sharePayload = {
        id: poll.id,
        title: poll.title,
        description: poll.description,
        type: poll.type,
        pollType: poll.pollType,
        allowMultiple: poll.allowMultiple,
        matrixOptions: poll.matrixOptions || [],
        wheelSize: poll.wheelSize || 'medium',
        primaryColor: poll.primaryColor || '#0066ff',
        secondaryColor: poll.secondaryColor || '#ff5c00',
        totalVotes: poll.totalVotes || 0,
        options: (poll.options || []).map(opt => ({
            text: opt.text,
            votes: typeof opt.votes === 'number' ? opt.votes : 0,
            image: normalizeShareImage(opt.image),
            answers: opt.answers || null
        }))
    };

    return encodeURIComponent(btoa(JSON.stringify(sharePayload)));
}

function getShareBaseUrl() {
    const href = window.location.href || '';
    const hasInvalidOrigin = !window.location.origin || window.location.origin === 'null';
    const isEmbeddedPreview = href.startsWith('about:srcdoc') || window.location.pathname === 'srcdoc';

    if (hasInvalidOrigin || isEmbeddedPreview) {
        return null;
    }

    return window.location.origin + window.location.pathname;
}

function showVotingPage(pollId, sharedData = null) {
    const poll = polls.find(p => p.id == pollId);

    if (!poll && sharedData) {
        const sharedPoll = decodeSharePayload(sharedData);
        if (sharedPoll && String(sharedPoll.id) === String(pollId)) {
            polls.unshift(sharedPoll);
            localStorage.setItem('bv_polls', JSON.stringify(polls));
        }
    }

    const resolvedPoll = polls.find(p => p.id == pollId);
    if (!resolvedPoll) {
        alert('Poll not found! Ask the owner to regenerate the share link.');
        return;
    }
    
    document.getElementById('landing-page').style.display = 'none';
    document.getElementById('auth-overlay').style.display = 'none';
    document.getElementById('app-shell').style.display = 'none';
    document.getElementById('top-navbar').style.display = 'none';
    document.getElementById('poll-voting-page').style.display = 'block';
    
    loadPollVotingInterface(resolvedPoll);
}

// AUTHENTICATION
function showAuthModal() {
    console.log('Show auth modal');
    document.getElementById('auth-overlay').style.display = 'flex';
}

function closeAuthModal() {
    document.getElementById('auth-overlay').style.display = 'none';
}

function switchAuth(mode) {
    const loginBox = document.getElementById('login-box');
    const regBox = document.getElementById('reg-box');
    
    if (mode === 'login') {
        loginBox.classList.add('active');
        regBox.classList.remove('active');
    } else {
        loginBox.classList.remove('active');
        regBox.classList.add('active');
    }
}

function clearAuthForms() {
    document.getElementById('l-email').value = '';
    document.getElementById('l-pass').value = '';
    document.getElementById('r-fname').value = '';
    document.getElementById('r-lname').value = '';
    document.getElementById('r-email').value = '';
    document.getElementById('r-pass').value = '';
    document.getElementById('r-confirm').value = '';
}

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('l-email').value.trim();
    const password = document.getElementById('l-pass').value;
    
    if (!email || !password) {
        alert('Please enter email and password');
        return;
    }
    
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        currentUser = mockUsers[ADMIN_EMAIL];
        localStorage.setItem('bv_session', JSON.stringify(currentUser));
        checkAuth();
        closeAuthModal();
        clearAuthForms();
        alert('✅ Welcome Admin!');
        return;
    }
    
    if (mockUsers[email] && password === 'password') {
        currentUser = mockUsers[email];
        localStorage.setItem('bv_session', JSON.stringify(currentUser));
        checkAuth();
        closeAuthModal();
        clearAuthForms();
        alert('✅ Welcome back, ' + currentUser.name + '!');
    } else {
        alert('❌ Email or password incorrect');
    }
}

function handleRegister(e) {
    e.preventDefault();
    const fname = document.getElementById('r-fname').value.trim();
    const lname = document.getElementById('r-lname').value.trim();
    const email = document.getElementById('r-email').value.trim();
    const pass = document.getElementById('r-pass').value;
    const confirm = document.getElementById('r-confirm').value;
    
    if (!fname || !email || !pass) {
        alert('Please fill all required fields');
        return;
    }
    
    if (pass !== confirm) {
        alert('Passwords do not match');
        return;
    }
    
    if (mockUsers[email]) {
        alert('Email already registered');
        return;
    }
    
    currentUser = {
        name: fname,
        fullName: `${fname} ${lname}`,
        email: email,
        premium: false,
        isAdmin: false,
        pollsCreated: 0,
        maxPolls: 5
    };
    
    mockUsers[email] = currentUser;
    localStorage.setItem('bv_session', JSON.stringify(currentUser));
    checkAuth();
    closeAuthModal();
    clearAuthForms();
    alert('🎉 Account created successfully!');
}

function logout() {
    localStorage.removeItem('bv_session');
    currentUser = null;
    checkAuth();
    document.getElementById('profile-dropdown').classList.remove('active');
}

function handleContactSubmit(e) {
    e.preventDefault();
    alert('Thank you for contacting us! We will get back to you soon.');
    e.target.reset();
}

function checkAuth() {
    currentUser = JSON.parse(localStorage.getItem('bv_session'));
    
    const landingPage = document.getElementById('landing-page');
    const appShell = document.getElementById('app-shell');
    const topNavbar = document.getElementById('top-navbar');
    
    if (currentUser) {
        landingPage.style.display = 'none';
        appShell.style.display = 'flex';
        topNavbar.style.display = 'flex';
        updateUserUI();
        renderWorkspace();
        renderSharedPolls();
        
        if (currentUser.isAdmin) {
            document.getElementById('admin-nav-link').style.display = 'block';
        } else {
            document.getElementById('admin-nav-link').style.display = 'none';
        }
    } else {
        landingPage.style.display = 'block';
        appShell.style.display = 'none';
        topNavbar.style.display = 'none';
    }
}

function updateUserUI() {
    const dropName = document.querySelector('#profile-dropdown .dropdown-header strong');
    if (dropName) dropName.textContent = currentUser.name;
    
    const planDisplay = document.getElementById('drop-user-plan');
    if (planDisplay) {
        const triesLeft = currentUser.maxPolls - currentUser.pollsCreated;
        planDisplay.innerHTML = `<strong>${currentUser.premium ? 'Professional Plan' : 'Starter Plan'}</strong>
        <div style="font-size: 0.8rem; color: #64748b; margin-top: 5px;">Polls left: ${triesLeft}/${currentUser.maxPolls}</div>`;
    }
    
    const avatarImg = document.getElementById('header-avatar-img');
    avatarImg.src = `https://ui-avatars.com/api/?name=${currentUser.name}&background=ff5c00&color=fff`;
}

function showView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.style.display = 'none');
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    
    document.getElementById('view-' + viewId).style.display = 'block';
    const navItem = Array.from(document.querySelectorAll('.nav-link')).find(l => 
        l.textContent.includes(viewId.charAt(0).toUpperCase() + viewId.slice(1))
    );
    if (navItem) navItem.classList.add('active');
    
    document.getElementById('main-scroll').scrollTop = 0;
    
    if (viewId === 'admin') {
        loadAdminForm();
    }
}

function toggleDropdown() {
    document.getElementById('profile-dropdown').classList.toggle('active');
}

function toggleTheme() {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('bv_theme', isDark ? 'dark' : 'light');
}

function scrollToSection(sectionId) {
    const matchingSections = Array.from(document.querySelectorAll(`#${sectionId}`));
    const visibleSection = matchingSections.find((section) => section.offsetParent !== null) || matchingSections[0];
    if (!visibleSection) return;

    const offset = 20;
    const mainScroll = document.getElementById('main-scroll');
    const isLoggedInView = Boolean(currentUser && mainScroll && document.getElementById('app-shell').style.display !== 'none');

    if (isLoggedInView) {
        const containerRect = mainScroll.getBoundingClientRect();
        const targetRect = visibleSection.getBoundingClientRect();
        const targetTop = mainScroll.scrollTop + (targetRect.top - containerRect.top) - offset;
        mainScroll.scrollTo({ top: targetTop, behavior: 'smooth' });
        return;
    }

    const elementPosition = visibleSection.getBoundingClientRect().top + window.pageYOffset;
    window.scrollTo({ top: elementPosition - 80, behavior: 'smooth' });
}

function goToInformationSection(sectionId) {
    if (currentUser) {
        showView('information');
        setTimeout(() => {
            scrollToSection(sectionId);
        }, 20);
        return;
    }

    scrollToSection(sectionId);
}

function goHome() {
    window.location.href = window.location.pathname;
}

// ADMIN FUNCTIONS
function loadAdminForm() {
    document.getElementById('pol-title-input').value = adminContent.political.title;
    document.getElementById('pol-desc-input').value = adminContent.political.description;
    document.getElementById('pol-image-input').value = adminContent.political.imageUrl;
    
    document.getElementById('str-title-input').value = adminContent.straw.title;
    document.getElementById('str-desc-input').value = adminContent.straw.description;
    document.getElementById('str-image-input').value = adminContent.straw.imageUrl;
    
    updatePreview('pol');
    updatePreview('str');
}

function updatePreview(type) {
    const imageInput = document.getElementById(type + '-image-input');
    const preview = document.getElementById(type + '-preview');
    const url = imageInput.value.trim();
    
    if (url) {
        preview.style.backgroundImage = `url('${url}')`;
        preview.textContent = '';
    } else {
        preview.style.backgroundImage = 'none';
        preview.textContent = 'Image Preview';
    }
}

document.addEventListener('input', (e) => {
    if (e.target.id === 'pol-image-input') {
        updatePreview('pol');
    } else if (e.target.id === 'str-image-input') {
        updatePreview('str');
    }
});

function savePoliticalSection() {
    adminContent.political = {
        title: document.getElementById('pol-title-input').value,
        description: document.getElementById('pol-desc-input').value,
        imageUrl: document.getElementById('pol-image-input').value
    };
    
    localStorage.setItem('bv_admin_content', JSON.stringify(adminContent));
    loadAdminContent();
    alert('✅ Political Sentiment section saved!');
}

function saveStrawSection() {
    adminContent.straw = {
        title: document.getElementById('str-title-input').value,
        description: document.getElementById('str-desc-input').value,
        imageUrl: document.getElementById('str-image-input').value
    };
    
    localStorage.setItem('bv_admin_content', JSON.stringify(adminContent));
    loadAdminContent();
    alert('✅ Straw Polls section saved!');
}

function loadAdminContent() {
    document.getElementById('pol-title').textContent = adminContent.political.title;
    document.getElementById('pol-desc').textContent = adminContent.political.description;
    if (adminContent.political.imageUrl) {
        document.getElementById('pol-image').style.backgroundImage = `url('${adminContent.political.imageUrl}')`;
        document.getElementById('pol-image').style.backgroundSize = 'cover';
        document.getElementById('pol-image').style.backgroundPosition = 'center';
    }
    
    document.getElementById('str-title').textContent = adminContent.straw.title;
    document.getElementById('str-desc').textContent = adminContent.straw.description;
    if (adminContent.straw.imageUrl) {
        document.getElementById('str-image').style.backgroundImage = `url('${adminContent.straw.imageUrl}')`;
        document.getElementById('str-image').style.backgroundSize = 'cover';
        document.getElementById('str-image').style.backgroundPosition = 'center';
    }
}

// POLL VOTING
function loadPollVotingInterface(poll) {
    const votingCard = document.getElementById('poll-voting-card');
    votingCard.className = 'poll-voting-card ' + poll.pollType + '-poll';
    
    document.getElementById('vote-poll-title').textContent = poll.title;
    document.getElementById('vote-poll-desc').textContent = poll.description;
    
    const optionsContainer = document.getElementById('vote-poll-options');
    optionsContainer.innerHTML = '';
    optionsContainer.className = 'vote-options';
    
    const pollVoteKey = `poll_${poll.id}`;
    const hasVoted = localStorage.getItem(pollVoteKey);
    
    if (poll.pollType === 'image') {
        renderImagePollVoting(poll, optionsContainer, hasVoted, pollVoteKey);
    } else if (poll.pollType === 'political') {
        renderPoliticalPollVoting(poll, optionsContainer, hasVoted, pollVoteKey);
    } else if (poll.pollType === 'class') {
        renderClassPollVoting(poll, optionsContainer, hasVoted, pollVoteKey);
    } else if (poll.pollType === 'wheel') {
        renderWheelPollVoting(poll, optionsContainer, hasVoted, pollVoteKey);
    } else if (poll.pollType === 'quiz') {
        renderQuizPollVoting(poll, optionsContainer, hasVoted, pollVoteKey);
    } else if (poll.pollType === 'textAnswer') {
        renderTextAnswerPollVoting(poll, optionsContainer, hasVoted, pollVoteKey);
    } else {
        renderStrawPollVoting(poll, optionsContainer, hasVoted, pollVoteKey);
    }
}

function renderImagePollVoting(poll, container, hasVoted, pollVoteKey) {
    container.className = 'vote-options image-voting-grid';
    poll.options.forEach((option, index) => {
        const btn = document.createElement('div');
        btn.className = 'image-vote-card';
        const votesText = hasVoted ? `<p>${option.votes} vote${option.votes !== 1 ? 's' : ''}</p>` : '';
        btn.innerHTML = `
            <div class="image-vote-preview" style="background-image: url('${option.image || 'https://via.placeholder.com/200?text=No+Image'}')"></div>
            <h4>${option.text}</h4>
            ${votesText}
            <button class="vote-option-btn ${hasVoted && JSON.parse(hasVoted) === index ? 'voted' : ''}" 
                onclick="castVote(${poll.id}, ${index}, event.currentTarget, '${poll.pollType}'); return false;">
                ${hasVoted && JSON.parse(hasVoted) === index ? '✓ Voted' : 'Vote'}
            </button>
        `;
        container.appendChild(btn);
    });
}

function renderPoliticalPollVoting(poll, container, hasVoted, pollVoteKey) {
    container.className = 'vote-options';
    container.style.background = 'transparent';
    container.style.padding = '0';
    
    const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0) || 1;
    
    poll.options.forEach((option, index) => {
        const percentage = totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;
        const rowDiv = document.createElement('div');
        rowDiv.style.marginBottom = '20px';
        rowDiv.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <label style="font-weight: 600; min-width: 120px; color: var(--text);">${option.text}</label>
                <span style="font-weight: 700; font-size: 1.1rem; color: var(--primary);">${percentage}%</span>
            </div>
            <div style="background: #e2e8f0; border-radius: 8px; height: 30px; overflow: hidden; position: relative;">
                <div style="background: linear-gradient(90deg, var(--primary), var(--accent)); width: ${percentage}%; height: 100%; transition: width 0.3s; display: flex; align-items: center; justify-content: flex-end; padding-right: 10px;">
                    <span style="color: white; font-weight: 700; font-size: 0.9rem;">${option.votes}</span>
                </div>
            </div>
        `;
        container.appendChild(rowDiv);
    });
}

function renderClassPollVoting(poll, container, hasVoted, pollVoteKey) {
    container.className = 'vote-options';
    container.style.background = 'var(--class-light)';
    container.style.padding = '20px';
    container.style.borderRadius = '12px';
    
    if (hasVoted) {
        const sortedOptions = [...poll.options].sort((a, b) => b.votes - a.votes);
        const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0) || 1;
        
        sortedOptions.forEach((option) => {
            const percentage = totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;
            const rowDiv = document.createElement('div');
            rowDiv.style.marginBottom = '15px';
            rowDiv.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                    <span style="font-weight: 600; color: var(--text);">${option.text}</span>
                    <span style="font-weight: 700; color: var(--class-primary);">${percentage}%</span>
                </div>
                <div style="background: #e2e8f0; border-radius: 8px; height: 25px; overflow: hidden;">
                    <div style="background: linear-gradient(90deg, var(--class-primary), #10b981); width: ${percentage}%; height: 100%; transition: width 0.3s; display: flex; align-items: center; justify-content: flex-end; padding-right: 8px;">
                        <span style="color: white; font-weight: 700; font-size: 0.85rem;">${option.votes}</span>
                    </div>
                </div>
            `;
            container.appendChild(rowDiv);
        });
    } else {
        poll.options.forEach((option, index) => {
            const btn = document.createElement('button');
            btn.className = 'vote-option-btn';
            btn.textContent = option.text;
            btn.style.justifyContent = 'center';
            btn.style.background = 'white';
            btn.style.color = 'var(--class-primary)';
            btn.style.border = '2px solid var(--class-primary)';
            btn.style.padding = '15px 20px';
            btn.style.marginBottom = '10px';
            btn.addEventListener('click', function(e) { 
                e.preventDefault();
                castVote(poll.id, index, this, poll.pollType);
            });
            container.appendChild(btn);
        });
    }
}

function renderWheelPollVoting(poll, container, hasVoted, pollVoteKey) {
    container.innerHTML = '';
    container.className = 'vote-options';
    container.style.background = 'transparent';
    container.style.padding = '0';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.alignItems = 'center';
    
    const wheelDiv = document.createElement('div');
    wheelDiv.style.textAlign = 'center';
    wheelDiv.style.paddingBottom = '30px';
    wheelDiv.style.display = 'flex';
    wheelDiv.style.flexDirection = 'column';
    wheelDiv.style.alignItems = 'center';
    wheelDiv.style.width = '100%';
    
    const wheelSize = poll.wheelSize === 'large' ? 250 : poll.wheelSize === 'small' ? 150 : 200;
    
    const canvas = document.createElement('canvas');
    canvas.id = 'votingWheelCanvas';
    canvas.width = wheelSize;
    canvas.height = wheelSize;
    canvas.style.cursor = 'pointer';
    canvas.style.border = '3px solid var(--wheel-primary)';
    canvas.style.borderRadius = '50%';
    canvas.style.boxShadow = '0 4px 12px rgba(255, 149, 0, 0.2)';
    canvas.style.display = 'block';
    canvas.style.margin = '20px auto';
    
    const instructions = document.createElement('p');
    instructions.style.textAlign = 'center';
    instructions.style.color = '#64748b';
    instructions.style.marginTop = '20px';
    instructions.style.fontWeight = '600';
    instructions.style.fontSize = '1rem';
    instructions.textContent = 'Click the wheel to spin and vote!';
    
    wheelDiv.appendChild(canvas);
    wheelDiv.appendChild(instructions);
    
    if (hasVoted) {
        const confirmation = document.createElement('p');
        confirmation.style.textAlign = 'center';
        confirmation.style.color = 'var(--success)';
        confirmation.style.fontWeight = '600';
        confirmation.style.marginTop = '10px';
        confirmation.textContent = '✅ Vote recorded!';
        wheelDiv.appendChild(confirmation);
    }
    
    container.appendChild(wheelDiv);
    
    setTimeout(() => {
        drawVotingWheel(poll);
    }, 100);
}

function drawVotingWheel(poll) {
    const canvas = document.getElementById('votingWheelCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(canvas.width, canvas.height) / 2 - 10;
    
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA15E', '#BC6C25'];
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const sliceAngle = (Math.PI * 2) / poll.options.length;
    
    poll.options.forEach((option, i) => {
        const startAngle = i * sliceAngle;
        const endAngle = (i + 1) * sliceAngle;
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = colors[i % colors.length];
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        const textAngle = startAngle + sliceAngle / 2;
        const textX = centerX + Math.cos(textAngle) * (radius * 0.65);
        const textY = centerY + Math.sin(textAngle) * (radius * 0.65);
        
        ctx.save();
        ctx.translate(textX, textY);
        ctx.rotate(textAngle);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(option.text.substring(0, 15), 0, 0);
        ctx.restore();
    });
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = '#ff9500';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    canvas.addEventListener('click', () => spinVotingWheel(poll.id, canvas));
}

function spinVotingWheel(pollId, canvas) {
    const poll = polls.find(p => p.id == pollId);
    if (!poll || wheelSpinning) return;
    
    wheelSpinning = true;
    const ctx = canvas.getContext('2d');
    let rotation = 0;
    const spinAmount = Math.random() * 360 + 720;
    const duration = 2000;
    const startTime = Date.now();
    
    function animate() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeOut = 1 - Math.pow(1 - progress, 3);
        rotation = spinAmount * easeOut;
        
        redrawVotingWheel(poll, canvas, rotation);
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            wheelSpinning = false;
            const landedIndex = Math.floor(((360 - (spinAmount % 360)) / 360) * poll.options.length) % poll.options.length;
            castVote(pollId, landedIndex, null, 'wheel');
        }
    }
    
    animate();
}

function redrawVotingWheel(poll, canvas, rotation) {
    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(canvas.width, canvas.height) / 2 - 10;
    
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA15E', '#BC6C25'];
    
    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.translate(centerX, centerY);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.translate(-centerX, -centerY);
    
    const sliceAngle = (Math.PI * 2) / poll.options.length;
    
    poll.options.forEach((option, i) => {
        const startAngle = i * sliceAngle;
        const endAngle = (i + 1) * sliceAngle;
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = colors[i % colors.length];
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
    });
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = '#ff9500';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.restore();
}

function renderQuizPollVoting(poll, container, hasVoted, pollVoteKey) {
    container.className = 'vote-options';
    container.style.background = '#f0e8ff';
    container.style.padding = '20px';
    container.style.borderRadius = '12px';
    
    const votedData = hasVoted ? JSON.parse(hasVoted) : null;
    
    poll.options.forEach((option, questionIdx) => {
        const questionDiv = document.createElement('div');
        questionDiv.style.marginBottom = '25px';
        questionDiv.style.padding = '15px';
        questionDiv.style.background = 'white';
        questionDiv.style.borderRadius = '8px';
        questionDiv.style.border = '2px solid var(--quiz-primary)';
        
        const questionTitle = document.createElement('h4');
        questionTitle.style.margin = '0 0 15px 0';
        questionTitle.style.color = 'var(--text)';
        questionTitle.style.fontSize = '1rem';
        questionTitle.textContent = `Q${questionIdx + 1}: ${option.text}`;
        questionDiv.appendChild(questionTitle);
        
        const answers = option.answers || ['Option A', 'Option B', 'Option C', 'Option D'];
        const answersContainer = document.createElement('div');
        answersContainer.style.display = 'flex';
        answersContainer.style.flexDirection = 'column';
        answersContainer.style.gap = '5px';
        
        answers.forEach((ans, ansIdx) => {
            const isChecked = votedData && votedData[questionIdx] === String(ansIdx);
            
            const label = document.createElement('label');
            label.style.display = 'flex';
            label.style.alignItems = 'center';
            label.style.gap = '10px';
            label.style.padding = '10px';
            label.style.background = '#f8f9fa';
            label.style.border = `2px solid ${isChecked ? 'var(--quiz-primary)' : 'var(--border)'}`;
            label.style.borderRadius = '6px';
            label.style.cursor = 'pointer';
            label.style.transition = 'all 0.2s';
            label.style.marginBottom = '8px';
            
            const input = document.createElement('input');
            input.type = 'radio';
            input.name = `quiz-${questionIdx}`;
            input.value = String(ansIdx);
            input.checked = isChecked;
            input.style.cursor = 'pointer';
            input.style.width = '18px';
            input.style.height = '18px';
            input.style.accentColor = 'var(--quiz-primary)';
            input.addEventListener('change', function(e) {
                castVote(poll.id, questionIdx, this, 'quiz', String(ansIdx));
            });
            
            const span = document.createElement('span');
            span.style.fontWeight = '600';
            span.style.color = 'var(--text)';
            span.textContent = ans;
            
            label.appendChild(input);
            label.appendChild(span);
            answersContainer.appendChild(label);
        });
        
        questionDiv.appendChild(answersContainer);
        container.appendChild(questionDiv);
    });
}

function renderTextAnswerPollVoting(poll, container, hasVoted, pollVoteKey) {
    container.className = 'vote-options';
    container.style.background = '#e8f4f8';
    container.style.padding = '20px';
    container.style.borderRadius = '12px';
    
    const votedData = hasVoted ? JSON.parse(hasVoted) : new Array(poll.options.length).fill('');
    
    poll.options.forEach((option, questionIdx) => {
        const questionDiv = document.createElement('div');
        questionDiv.style.marginBottom = '25px';
        questionDiv.style.padding = '15px';
        questionDiv.style.background = 'white';
        questionDiv.style.borderRadius = '8px';
        questionDiv.style.border = '2px solid var(--textanswer-primary)';
        
        const label = document.createElement('label');
        label.style.display = 'block';
        label.style.marginBottom = '10px';
        label.style.fontWeight = '600';
        label.style.color = 'var(--text)';
        label.textContent = `Q${questionIdx + 1}: ${option.text}`;
        
        const textarea = document.createElement('textarea');
        textarea.placeholder = 'Type your answer here...';
        textarea.value = votedData[questionIdx] || '';
        textarea.style.width = '100%';
        textarea.style.padding = '12px';
        textarea.style.border = '2px solid var(--border)';
        textarea.style.borderRadius = '8px';
        textarea.style.minHeight = '100px';
        textarea.style.fontFamily = 'inherit';
        textarea.style.resize = 'vertical';
        textarea.style.fontSize = '1rem';
        textarea.addEventListener('change', function(e) {
            castVote(poll.id, questionIdx, this, 'textAnswer');
        });
        
        questionDiv.appendChild(label);
        questionDiv.appendChild(textarea);
        container.appendChild(questionDiv);
    });
}

function renderStrawPollVoting(poll, container, hasVoted, pollVoteKey) {
    container.className = 'vote-options';
    container.style.background = 'var(--straw-light)';
    container.style.padding = '20px';
    container.style.borderRadius = '12px';
    
    poll.options.forEach((option, index) => {
        const btn = document.createElement('button');
        btn.className = 'vote-option-btn';
        const votesDisplay = hasVoted ? ` (${option.votes} votes)` : '';
        btn.textContent = option.text + votesDisplay;
        btn.style.justifyContent = 'space-between';
        
        if (hasVoted && !poll.allowMultiple) {
            if (JSON.parse(hasVoted) === index) {
                btn.classList.add('voted');
                btn.textContent = '✓ ' + option.text + ` (${option.votes} votes)`;
            }
        } else if (hasVoted && poll.allowMultiple) {
            const votedIndices = JSON.parse(hasVoted);
            if (votedIndices.includes(index)) {
                btn.classList.add('voted');
                btn.textContent = '✓ ' + option.text + ` (${option.votes} votes)`;
            }
        }
        
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            castVote(poll.id, index, this, poll.pollType);
        });
        container.appendChild(btn);
    });
}

function castVote(pollId, optionIndex, element, pollType, subVote = null) {
    const pollVoteKey = `poll_${pollId}`;
    const hasVoted = localStorage.getItem(pollVoteKey);
    const pollIndex = polls.findIndex(p => p.id == pollId);
    const poll = polls[pollIndex];
    
    if (!poll.allowMultiple && hasVoted && pollType !== 'quiz' && pollType !== 'textAnswer') {
        alert('You have already voted on this poll!');
        return;
    }
    
    let votedIndices = [];
    if (pollType === 'quiz' || pollType === 'textAnswer') {
        if (hasVoted) {
            votedIndices = JSON.parse(hasVoted);
        } else {
            votedIndices = new Array(poll.options.length).fill(null);
        }
        votedIndices[optionIndex] = pollType === 'quiz' ? subVote : (element ? element.value : null);
    } else if (poll.allowMultiple && hasVoted) {
        votedIndices = JSON.parse(hasVoted);
        if (votedIndices.includes(optionIndex)) {
            votedIndices = votedIndices.filter(i => i !== optionIndex);
        } else {
            votedIndices.push(optionIndex);
        }
    } else {
        votedIndices = optionIndex;
    }
    
    if (pollIndex !== -1) {
        if (!poll.allowMultiple && (pollType !== 'quiz' && pollType !== 'textAnswer')) {
            if (!hasVoted) {
                poll.options.forEach(opt => opt.votes = 0);
            }
            poll.options[optionIndex].votes++;
            poll.totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);
        } else if (pollType === 'quiz' || pollType === 'textAnswer') {
            if (!hasVoted) {
                poll.options.forEach(opt => opt.votes++);
            }
        } else {
            if (!hasVoted) {
                votedIndices = [optionIndex];
            }
            votedIndices.forEach(idx => {
                if (typeof idx === 'number') {
                    poll.options[idx].votes++;
                }
            });
            poll.totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);
        }
        
        localStorage.setItem('bv_polls', JSON.stringify(polls));
        localStorage.setItem(pollVoteKey, JSON.stringify(votedIndices));
        
        loadPollVotingInterface(polls[pollIndex]);
        
        if (!poll.allowMultiple && (pollType !== 'quiz' && pollType !== 'textAnswer')) {
            document.getElementById('vote-confirmation').style.display = 'block';
            setTimeout(() => {
                document.getElementById('vote-confirmation').style.display = 'none';
            }, 3000);
        }
    }
}

// POLL MANAGEMENT
function handleUseTemplate(templateType) {
    if (!currentUser) {
        showAuthModal();
        return;
    }
    
    const triesLeft = currentUser.maxPolls - currentUser.pollsCreated;
    if (triesLeft <= 0) {
        alert('❌ You have reached your poll limit! Upgrade to Professional Plan for unlimited polls.');
        return;
    }
    
    openPollModal(templateType);
}

function openPollModal(templateType) {
    const template = pollTemplates[templateType];
    const modal = document.getElementById('poll-creation-modal');
    const modalContent = document.getElementById('modal-content-wrapper');
    
    modalContent.classList.remove('straw-modal', 'image-modal', 'political-modal', 'class-modal', 'wheel-modal', 'quiz-modal', 'textAnswer-modal');
    modalContent.classList.add(template.type + '-modal');
    
    document.getElementById('poll-modal-title').textContent = `Create ${templateType}`;
    document.getElementById('poll-title').value = '';
    document.getElementById('poll-description').value = template.description;
    document.getElementById('poll-allow-multiple').checked = template.allowMultiple;
    
    document.getElementById('custom-colors-group').style.display = templateType !== 'Image Poll' ? 'block' : 'none';
    document.getElementById('wheel-options-group').style.display = templateType === 'Spin the Wheel' ? 'block' : 'none';
    document.getElementById('matrix-options-group').style.display = templateType === 'Political Poll' ? 'block' : 'none';
    document.getElementById('allow-multiple-group').style.display = templateType !== 'Political Poll' && templateType !== 'Spin the Wheel' && templateType !== 'Image Poll' && templateType !== 'Quiz Poll' && templateType !== 'Text Answer Poll' ? 'block' : 'none';
    
    const container = document.getElementById('poll-options-container');
    container.innerHTML = '';
    container.className = 'poll-options-container';
    
    if (templateType === 'Quiz Poll') {
        template.defaultOptions.forEach((option) => {
            addQuizQuestion(option.question, option.answers);
        });
        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'btn-secondary add-question-btn';
        addBtn.textContent = '+ Add Question';
        addBtn.style.marginTop = '10px';
        addBtn.addEventListener('click', function(e) { 
            e.preventDefault();
            addQuizQuestion();
        });
        container.appendChild(addBtn);
    } else if (templateType === 'Text Answer Poll') {
        template.defaultOptions.forEach((option) => {
            addTextAnswerQuestion(option.question);
        });
        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'btn-secondary add-question-btn';
        addBtn.textContent = '+ Add Question';
        addBtn.style.marginTop = '10px';
        addBtn.addEventListener('click', function(e) { 
            e.preventDefault();
            addTextAnswerQuestion();
        });
        container.appendChild(addBtn);
    } else {
        template.defaultOptions.forEach((option) => {
            addPollOption(option, template.type);
        });
    }
    
    currentEditingPoll = templateType;
    modal.style.display = 'flex';
}

function addQuizQuestion(question = '', answers = ['Option A', 'Option B', 'Option C', 'Option D']) {
    const container = document.getElementById('poll-options-container');
    if (!container) return;
    
    const questionIndex = container.querySelectorAll('.quiz-question-block').length;
    const questionId = `quiz-question-${Date.now()}-${questionIndex}`;
    
    const questionBlock = document.createElement('div');
    questionBlock.className = 'quiz-question-block';
    questionBlock.id = questionId;
    questionBlock.style.padding = '15px';
    questionBlock.style.border = '2px solid var(--border)';
    questionBlock.style.borderRadius = '8px';
    questionBlock.style.marginBottom = '15px';
    questionBlock.style.background = 'var(--card)';
    
    const headerDiv = document.createElement('div');
    headerDiv.style.display = 'flex';
    headerDiv.style.justifyContent = 'space-between';
    headerDiv.style.alignItems = 'center';
    headerDiv.style.marginBottom = '12px';
    
    const label = document.createElement('label');
    label.style.fontWeight = '600';
    label.textContent = `Question ${questionIndex + 1}`;
    
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'remove-option-btn';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        questionBlock.remove();
    });
    
    headerDiv.appendChild(label);
    headerDiv.appendChild(removeBtn);
    
    const questionInput = document.createElement('input');
    questionInput.type = 'text';
    questionInput.placeholder = 'Enter question';
    questionInput.value = question;
    questionInput.required = true;
    questionInput.className = 'quiz-question-text';
    questionInput.style.cssText = 'width: 100%; padding: 10px; border: 1px solid var(--border); border-radius: 6px; margin-bottom: 12px; background: var(--light); color: var(--text); font-family: inherit;';
    
    const answersDiv = document.createElement('div');
    answersDiv.style.marginLeft = '10px';
    
    const answersLabel = document.createElement('label');
    answersLabel.textContent = 'Answer Choices:';
    answersLabel.style.cssText = 'display: block; margin-bottom: 8px; font-weight: 600; font-size: 0.9rem;';
    answersDiv.appendChild(answersLabel);
    
    answers.forEach((ans, idx) => {
        const answerInput = document.createElement('input');
        answerInput.type = 'text';
        answerInput.placeholder = `Choice ${String.fromCharCode(65 + idx)}`;
        answerInput.value = ans;
        answerInput.required = true;
        answerInput.className = `quiz-answer-${idx}`;
        answerInput.style.cssText = 'width: 100%; padding: 8px; margin-bottom: 8px; border: 1px solid var(--border); border-radius: 6px; background: var(--light); color: var(--text); font-family: inherit;';
        answersDiv.appendChild(answerInput);
    });
    
    questionBlock.appendChild(headerDiv);
    questionBlock.appendChild(questionInput);
    questionBlock.appendChild(answersDiv);
    
    const addBtn = container.querySelector(':scope > .add-question-btn');
    if (addBtn) {
        container.insertBefore(questionBlock, addBtn);
    } else {
        container.appendChild(questionBlock);
    }
}

function addTextAnswerQuestion(question = '') {
    const container = document.getElementById('poll-options-container');
    if (!container) return;
    
    const questionIndex = container.querySelectorAll('.text-question-block').length;
    const questionId = `text-question-${Date.now()}-${questionIndex}`;
    
    const questionBlock = document.createElement('div');
    questionBlock.className = 'text-question-block';
    questionBlock.id = questionId;
    questionBlock.style.padding = '15px';
    questionBlock.style.border = '2px solid var(--border)';
    questionBlock.style.borderRadius = '8px';
    questionBlock.style.marginBottom = '15px';
    questionBlock.style.background = 'var(--card)';
    
    const headerDiv = document.createElement('div');
    headerDiv.style.display = 'flex';
    headerDiv.style.justifyContent = 'space-between';
    headerDiv.style.alignItems = 'center';
    headerDiv.style.marginBottom = '12px';
    
    const label = document.createElement('label');
    label.style.fontWeight = '600';
    label.textContent = `Question ${questionIndex + 1}`;
    
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'remove-option-btn';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        questionBlock.remove();
    });
    
    headerDiv.appendChild(label);
    headerDiv.appendChild(removeBtn);
    
    const questionInput = document.createElement('input');
    questionInput.type = 'text';
    questionInput.placeholder = 'Enter question';
    questionInput.value = question;
    questionInput.required = true;
    questionInput.className = 'text-question-text';
    questionInput.style.cssText = 'width: 100%; padding: 10px; border: 1px solid var(--border); border-radius: 6px; background: var(--light); color: var(--text); font-family: inherit;';
    
    questionBlock.appendChild(headerDiv);
    questionBlock.appendChild(questionInput);
    
    const addBtn = container.querySelector(':scope > .add-question-btn');
    if (addBtn) {
        container.insertBefore(questionBlock, addBtn);
    } else {
        container.appendChild(questionBlock);
    }
}

function addPollOption(defaultValue = '', pollType = null) {
    const container = document.getElementById('poll-options-container');
    const optionIndex = container.children.length;
    const optionId = `poll-option-${Date.now()}-${optionIndex}`;
    
    if (!pollType && currentEditingPoll) {
        pollType = pollTemplates[currentEditingPoll].type;
    }
    
    const optionDiv = document.createElement('div');
    optionDiv.className = 'poll-option';
    optionDiv.id = optionId;
    
    if (pollType === 'image') {
        optionDiv.className = 'poll-option image-option';
        optionDiv.innerHTML = `
            <div class="image-preview-box" id="preview-${optionId}">
                <span class="image-placeholder">🖼️</span>
            </div>
            <label class="image-upload-label">
                📤 Upload Image
                <input type="file" class="image-input" id="input-${optionId}" accept="image/*">
            </label>
            <div class="image-option-text-container">
                <input type="text" placeholder="Option text (e.g., Sunset)" value="${defaultValue}" class="image-option-text" required>
                <button type="button" class="remove-option-btn">Remove</button>
            </div>
        `;
        const fileInput = optionDiv.querySelector(`#input-${optionId}`);
        fileInput.addEventListener('change', function(e) {
            handleImageUpload(e, optionId);
        });
        const removeBtn = optionDiv.querySelector('.remove-option-btn');
        removeBtn.addEventListener('click', function(e) {
            e.preventDefault();
            optionDiv.remove();
            delete pollOptionImages[optionId];
        });
    } else {
        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = 'Option text';
        input.value = defaultValue;
        input.required = true;
        
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'remove-option-btn';
        btn.textContent = 'Remove';
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            optionDiv.remove();
        });
        
        optionDiv.appendChild(input);
        optionDiv.appendChild(btn);
    }
    
    container.appendChild(optionDiv);
}

function handleImageUpload(event, optionId) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
        const imageData = e.target.result;
        pollOptionImages[optionId] = imageData;
        
        const previewBox = document.getElementById(`preview-${optionId}`);
        previewBox.style.backgroundImage = `url('${imageData}')`;
        previewBox.classList.add('has-image');
        previewBox.innerHTML = '';
    };
    
    reader.readAsDataURL(file);
}

function closePollModal() {
    document.getElementById('poll-creation-modal').style.display = 'none';
    currentEditingPoll = null;
    pollOptionImages = {};
}

function savePoll(e) {
    e.preventDefault();
    
    const title = document.getElementById('poll-title').value.trim();
    const description = document.getElementById('poll-description').value.trim();
    const allowMultiple = document.getElementById('poll-allow-multiple').checked;
    const pollType = pollTemplates[currentEditingPoll].type;
    
    let options = [];
    
    if (pollType === 'quiz') {
        const questionBlocks = document.querySelectorAll('.quiz-question-block');
        questionBlocks.forEach((block) => {
            const question = block.querySelector('.quiz-question-text').value.trim();
            const answers = [
                block.querySelector('.quiz-answer-0').value.trim(),
                block.querySelector('.quiz-answer-1').value.trim(),
                block.querySelector('.quiz-answer-2').value.trim(),
                block.querySelector('.quiz-answer-3').value.trim()
            ];
            if (question && answers.every(a => a)) {
                options.push({
                    text: question,
                    votes: 0,
                    answers: answers
                });
            }
        });
        if (options.length === 0) {
            alert('Please add at least one complete question');
            return;
        }
    } else if (pollType === 'textAnswer') {
        const questionBlocks = document.querySelectorAll('.text-question-block');
        questionBlocks.forEach((block) => {
            const question = block.querySelector('.text-question-text').value.trim();
            if (question) {
                options.push({
                    text: question,
                    votes: 0
                });
            }
        });
        if (options.length === 0) {
            alert('Please add at least one question');
            return;
        }
    } else {
        const optionInputs = document.querySelectorAll('#poll-options-container input[type="text"]:not(.quiz-question-text):not(.text-question-text):not(.quiz-answer-0):not(.quiz-answer-1):not(.quiz-answer-2):not(.quiz-answer-3)');
        options = Array.from(optionInputs).map((input, idx) => {
            const optionId = input.closest('.poll-option')?.id;
            return {
                text: input.value.trim(),
                votes: 0,
                image: optionId && pollOptionImages[optionId] ? pollOptionImages[optionId] : null
            };
        }).filter(opt => opt.text);
        
        if (options.length < 2) {
            alert('Please add at least 2 options');
            return;
        }
    }
    
    if (!title) {
        alert('Please enter a poll title');
        return;
    }
    
    const template = pollTemplates[currentEditingPoll];
    
    let matrixOptions = template.matrixOptions;
    const matrixInput = document.getElementById('poll-matrix-options');
    if (matrixInput && matrixInput.value) {
        matrixOptions = matrixInput.value.split(',').map(opt => opt.trim());
    }
    
    let wheelSize = 'medium';
    const wheelSizeSelect = document.getElementById('poll-wheel-size');
    if (wheelSizeSelect && wheelSizeSelect.value) {
        wheelSize = wheelSizeSelect.value;
    }
    
    const newPoll = {
        id: Date.now(),
        title: title,
        description: description,
        type: currentEditingPoll,
        pollType: template.type,
        options: options,
        allowMultiple: allowMultiple,
        matrixOptions: matrixOptions,
        wheelSize: wheelSize,
        primaryColor: document.getElementById('poll-primary-color').value || '#0066ff',
        secondaryColor: document.getElementById('poll-secondary-color').value || '#ff5c00',
        status: 'Active',
        owner: currentUser.email,
        createdAt: new Date().toLocaleDateString(),
        totalVotes: 0
    };
    
    polls.unshift(newPoll);
    currentUser.pollsCreated++;
    localStorage.setItem('bv_polls', JSON.stringify(polls));
    localStorage.setItem('bv_session', JSON.stringify(currentUser));
    
    closePollModal();
    renderWorkspace();
    showView('workspace');
    updateUserUI();
    alert('✅ Poll created successfully!');
}

function renderWorkspace() {
    if (!currentUser) return;
    
    const container = document.getElementById('poll-list');
    const userPolls = polls.filter(p => p.owner === currentUser.email);
    
    if (userPolls.length === 0) {
        container.innerHTML = `<p style="text-align:center; color:#64748b; padding:60px;">No active polls. Go to templates to start one!</p>`;
        return;
    }

    container.innerHTML = userPolls.map(p => {
        const pollTypeClass = p.pollType ? p.pollType + '-card' : '';
        const statusClass = p.pollType ? p.pollType : 'active';
        
        return `
        <div class="poll-card ${pollTypeClass}">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 15px;">
                <div>
                    <span class="poll-status ${statusClass}">${p.type}</span>
                    <h3 style="margin:10px 0 5px; font-size:1.2rem;">${p.title}</h3>
                    <p style="font-size:0.85rem; color:#64748b; margin:0;">${p.description}</p>
                    <p style="font-size:0.8rem; color:#94a3b8; margin:5px 0 0;">Created: ${p.createdAt}</p>
                </div>
            </div>
            <hr style="border:0; border-top:1px solid var(--border); margin:15px 0">
            <div style="margin-bottom: 15px;">
                ${p.options.map((opt) => `
                    <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--border);">
                        <span>${opt.text}</span>
                        <strong>${opt.votes} vote${opt.votes !== 1 ? 's' : ''}</strong>
                    </div>
                `).join('')}
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <strong style="color:var(--text);">Total: ${p.totalVotes} votes</strong>
                <div class="poll-actions">
                    <button class="btn-share" onclick="openShareModal(${p.id}); return false;">Share</button>
                    <button class="btn-edit" onclick="openEditModal(${p.id}); return false;">Edit</button>
                    <button class="btn-delete" onclick="deletePoll(${p.id}); return false;">Delete</button>
                </div>
            </div>
        </div>
        `;
    }).join('');
}

function openShareModal(pollId) {
    const poll = polls.find(p => p.id === pollId);
    if (!poll) return;
    
    const baseUrl = getShareBaseUrl();
    if (!baseUrl) {
        alert('Share links cannot be generated from embedded preview. Run this app from localhost or a deployed URL, then copy the link again.');
        return;
    }

    const encodedPollData = encodeSharePayload(poll);
    const votingLink = `${baseUrl}?vote=${poll.id}#data=${encodedPollData}`;
    const editLink = `${baseUrl}?edit=${poll.id}`;

    if (votingLink.length > 7000) {
        alert('This poll is too large to share reliably as a URL. Reduce content/images, then generate the share link again.');
        return;
    }
    
    document.getElementById('share-link-input').value = votingLink;
    document.getElementById('share-edit-link-input').value = editLink;
    document.getElementById('share-poll-modal').style.display = 'flex';
}

function closeShareModal() {
    document.getElementById('share-poll-modal').style.display = 'none';
    document.getElementById('share-confirmation-public').style.display = 'none';
    document.getElementById('share-confirmation-edit').style.display = 'none';
}

function copyShareLink(linkType) {
    const inputId = linkType === 'public' ? 'share-link-input' : 'share-edit-link-input';
    const confirmId = linkType === 'public' ? 'share-confirmation-public' : 'share-confirmation-edit';
    
    const input = document.getElementById(inputId);
    input.select();
    document.execCommand('copy');
    
    const confirmation = document.getElementById(confirmId);
    confirmation.style.display = 'block';
    setTimeout(() => {
        confirmation.style.display = 'none';
    }, 2000);
}

function deletePoll(pollId) {
    if (confirm('Are you sure you want to delete this poll?')) {
        polls = polls.filter(p => p.id !== pollId);
        currentUser.pollsCreated--;
        localStorage.setItem('bv_polls', JSON.stringify(polls));
        localStorage.setItem('bv_session', JSON.stringify(currentUser));
        renderWorkspace();
        updateUserUI();
        alert('✅ Poll deleted!');
    }
}

function openEditModal(pollId) {
    const poll = polls.find(p => p.id === pollId);
    if (!poll) return;
    
    document.getElementById('shared-poll-title').value = poll.title;
    document.getElementById('shared-poll-description').value = poll.description;
    
    const optionsContainer = document.getElementById('shared-poll-options');
    optionsContainer.innerHTML = poll.options.map((opt, idx) => `
        <div style="display: flex; gap: 10px; margin-bottom: 10px;">
            <input type="text" value="${opt.text}" style="flex:1; padding:10px; border:1px solid var(--border); border-radius:6px; background: var(--light); color: var(--text);" onchange="updatePollOption(${pollId}, ${idx}, this.value)">
            <button type="button" onclick="removePollOption(${pollId}, ${idx}); return false;" class="remove-option-btn">Remove</button>
        </div>
    `).join('');
    
    document.getElementById('shared-editor-modal').dataset.pollId = pollId;
    document.getElementById('shared-editor-modal').style.display = 'flex';
}

function closeSharedEditorModal() {
    document.getElementById('shared-editor-modal').style.display = 'none';
}

function updatePollOption(pollId, optionIdx, newText) {
    const poll = polls.find(p => p.id === pollId);
    if (poll) {
        poll.options[optionIdx].text = newText;
    }
}

function removePollOption(pollId, optionIdx) {
    const poll = polls.find(p => p.id === pollId);
    if (poll && poll.options.length > 2) {
        poll.options.splice(optionIdx, 1);
        openEditModal(pollId);
    } else {
        alert('Polls must have at least 2 options');
    }
}

function saveSharedPoll(e) {
    e.preventDefault();
    const modalId = document.getElementById('shared-editor-modal').dataset.pollId;
    const poll = polls.find(p => p.id == modalId);
    
    if (!poll) return;
    
    poll.title = document.getElementById('shared-poll-title').value;
    poll.description = document.getElementById('shared-poll-description').value;
    
    localStorage.setItem('bv_polls', JSON.stringify(polls));
    closeSharedEditorModal();
    renderWorkspace();
    alert('✅ Poll updated!');
}

function renderSharedPolls() {
    const container = document.getElementById('shared-poll-list');
    
    if (sharedPolls.length === 0) {
        container.innerHTML = `<p style="text-align:center; color:#64748b; padding:60px;">No polls shared with you yet.</p>`;
        return;
    }
    
    container.innerHTML = sharedPolls.map(p => `
        <div class="poll-card">
            <h3>${p.title}</h3>
            <p>${p.description}</p>
            <button class="btn-edit" onclick="openSharedEditorModal('${p.shareKey}'); return false;">Edit</button>
        </div>
    `).join('');
}

function openSharedEditorModal(shareKey) {
    const poll = sharedPolls.find(p => p.shareKey === shareKey);
    if (!poll) return;
    
    document.getElementById('shared-poll-title').value = poll.title;
    document.getElementById('shared-poll-description').value = poll.description;
    
    document.getElementById('shared-editor-modal').dataset.shareKey = shareKey;
    document.getElementById('shared-editor-modal').style.display = 'flex';
}