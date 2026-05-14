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
        } else {
            alert('Incorrect password');
        }
    });

    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('mire_admin_token');
        window.location.reload();
    });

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
