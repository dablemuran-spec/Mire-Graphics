document.addEventListener('DOMContentLoaded', () => {
    // Fetch and load content
    fetch('/api/content')
        .then(response => response.json())
        .then(data => {
            if (data.hero) {
                document.getElementById('hero-title').textContent = data.hero.title;
                document.getElementById('hero-description').textContent = data.hero.description;
            }
            if (data.services && data.services.length > 0) {
                const servicesContainer = document.getElementById('services-container');
                servicesContainer.innerHTML = '';
                data.services.forEach(service => {
                    const card = document.createElement('div');
                    card.className = 'service-card';
                    card.innerHTML = `
                        <div class="icon">${service.icon}</div>
                        <h3>${service.title}</h3>
                        <p>${service.description}</p>
                    `;
                    servicesContainer.appendChild(card);
                });
            }
        })
        .catch(err => console.error('Error loading content:', err));

    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();

            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);

            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80, // Adjust for sticky header (80px)
                    behavior: 'smooth'
                });
            }
        });
    });

    // Contact form handling
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const formData = new FormData(contactForm);
            const data = Object.fromEntries(formData.entries());
            
            fetch('/api/inquiry', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            })
            .then(response => {
                if (response.ok) {
                    alert('Thank you for your message! We will get back to you soon.');
                    contactForm.reset();
                } else {
                    alert('Error sending message. Please try again later.');
                }
            })
            .catch(err => {
                console.error('Error submitting inquiry:', err);
                alert('Error sending message. Please try again later.');
            });
        });
    }
});
