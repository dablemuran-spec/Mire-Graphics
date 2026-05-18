document.addEventListener('DOMContentLoaded', () => {
    let currentContent = null;
    let authToken = localStorage.getItem('mire_admin_token');

    const loginOverlay = document.getElementById('login-overlay');
    const passwordInput = document.getElementById('admin-password-input');
    const loginBtn = document.getElementById('login-btn');
    const logoutBtn = document.getElementById('logout-btn');

    if (authToken) {
        loginOverlay.style.display = 'none';
        loadContent();
        loadInquiries(); // Load in background or wait for tab click? Let's load it.
    }

    loginBtn.addEventListener('click', () => {
        const password = passwordInput.value;
        // Simple client-side check for UI experience, 
        // real check happens on the server during save.
        if (password === 'mire2024') {
            localStorage.setItem('mire_admin_token', password);
            authToken = password;
            loginOverlay.style.display = 'none';
            loadContent();
            loadInquiries();
        } else {
            alert('Incorrect password');
        }
    });

    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('mire_admin_token');
        window.location.reload();
    });

    window.showTab = function(tabId) {
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        document.getElementById(tabId).classList.add('active');
        
        const btns = document.querySelectorAll('.tab-btn');
        if (tabId === 'content-tab') {
            btns[0].classList.add('active');
        } else if (tabId === 'inquiries-tab') {
            btns[1].classList.add('active');
            loadInquiries();
        }
    };

    function loadInquiries() {
        const container = document.getElementById('inquiries-container');
        if (!container) return;
        
        fetch(`/api/inquiries?password=${authToken}`)
            .then(res => {
                if (!res.ok) throw new Error('Unauthorized or server error');
                return res.json();
            })
            .then(inquiries => {
                if (inquiries.length === 0) {
                    container.innerHTML = '<p>No inquiries yet.</p>';
                    return;
                }
                
                container.innerHTML = '';
                inquiries.forEach(inq => {
                    const card = document.createElement('div');
                    card.className = 'inquiry-card';
                    card.innerHTML = `
                        <div class="inquiry-header">
                            <strong>${inq.name} (${inq.email})</strong>
                            <span>${new Date(inq.timestamp).toLocaleString()}</span>
                        </div>
                        <div class="inquiry-body">${inq.message}</div>
                        <div style="text-align: right;">
                            <button class="reply-btn" data-email="${inq.email}" data-name="${inq.name}">Reply</button>
                        </div>
                    `;
                    container.appendChild(card);
                });

                // Add event listeners to reply buttons
                document.querySelectorAll('.reply-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const email = btn.getAttribute('data-email');
                        const name = btn.getAttribute('data-name');
                        openReplyModal(email, name);
                    });
                });
            })
            .catch(err => {
                console.error('Error loading inquiries:', err);
                container.innerHTML = `<p style="color: red;">Error: ${err.message}</p>`;
            });
    }

    const modal = document.getElementById('reply-modal');
    const closeBtn = document.getElementById('close-modal-btn');
    const sendBtn = document.getElementById('send-reply-btn');

    function openReplyModal(email, name) {
        document.getElementById('reply-to').value = email;
        document.getElementById('reply-subject').value = `Re: Inquiry from ${name} | Mire Graphics`;
        document.getElementById('reply-message').value = `Hi ${name},\n\nThank you for reaching out to Mire Graphics.\n\n[Your message here]\n\nBest regards,\nMire Graphics Team`;
        modal.style.display = 'flex';
    }

    if (closeBtn) {
        closeBtn.onclick = () => modal.style.display = 'none';
    }
    window.onclick = (e) => { if (e.target == modal) modal.style.display = 'none'; };

    if (sendBtn) {
        sendBtn.onclick = () => {
            const to = document.getElementById('reply-to').value;
            const subject = document.getElementById('reply-subject').value;
            const message = document.getElementById('reply-message').value;

            sendBtn.disabled = true;
            sendBtn.innerText = 'Sending...';

            fetch('/api/reply', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    password: authToken,
                    to,
                    subject,
                    message
                })
            })
            .then(res => {
                if (res.ok) {
                    alert('Reply sent successfully!');
                    modal.style.display = 'none';
                } else {
                    alert('Failed to send reply. Check server logs.');
                }
            })
            .finally(() => {
                sendBtn.disabled = false;
                sendBtn.innerText = 'Send Reply';
            });
        };
    }

    function loadContent() {
        fetch('/api/content')
            .then(res => res.json())
            .then(data => {
                currentContent = data;
                document.getElementById('admin-hero-title').value = data.hero.title;
                document.getElementById('admin-hero-description').value = data.hero.description;

                const servicesContainer = document.getElementById('admin-services-container');
                servicesContainer.innerHTML = '';
                data.services.forEach((service, index) => {
                    const card = document.createElement('div');
                    card.className = 'service-edit-card';
                    card.innerHTML = `
                        <h4>Service ${index + 1}</h4>
                        <div class="form-group">
                            <label>Icon (Emoji)</label>
                            <input type="text" class="service-icon" value="${service.icon}" data-index="${index}">
                        </div>
                        <div class="form-group">
                            <label>Title</label>
                            <input type="text" class="service-title" value="${service.title}" data-index="${index}">
                        </div>
                        <div class="form-group">
                            <label>Description</label>
                            <textarea class="service-description" data-index="${index}">${service.description}</textarea>
                        </div>
                    `;
                    servicesContainer.appendChild(card);
                });
            });
    }

    document.getElementById('save-content-btn').addEventListener('click', () => {
        const updatedContent = {
            hero: {
                title: document.getElementById('admin-hero-title').value,
                description: document.getElementById('admin-hero-description').value
            },
            services: []
        };

        const serviceCards = document.querySelectorAll('.service-edit-card');
        serviceCards.forEach((card, index) => {
            updatedContent.services.push({
                icon: card.querySelector('.service-icon').value,
                title: card.querySelector('.service-title').value,
                description: card.querySelector('.service-description').value
            });
        });

        fetch('/api/content', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                password: authToken,
                content: updatedContent
            })
        })
        .then(res => {
            if (res.ok) {
                alert('Website updated successfully!');
            } else {
                alert('Failed to update website. Check password.');
            }
        });
    });
});
