document.addEventListener('DOMContentLoaded', () => {
    /* 1. CUSTOM CURSOR & MAGNETIC EFFECT */
    const cursorDot = document.getElementById('cursor-dot');
    const cursorOutline = document.getElementById('cursor-outline');

    if (window.matchMedia('(pointer: fine)').matches) {
        window.addEventListener('mousemove', (e) => {
            const { clientX, clientY } = e;
            cursorDot.style.left = `${clientX}px`;
            cursorDot.style.top = `${clientY}px`;
            cursorOutline.animate(
                { left: `${clientX}px`, top: `${clientY}px` },
                { duration: 350, fill: 'forwards' }
            );
        });

        document.querySelectorAll('a, button, input, textarea, .tilt-card').forEach((el) => {
            el.addEventListener('mouseenter', () => cursorOutline.classList.add('hover'));
            el.addEventListener('mouseleave', () => cursorOutline.classList.remove('hover'));
        });
    }

    document.querySelectorAll('.magnetic').forEach((btn) => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            btn.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'translate(0px, 0px)';
        });
    });

    /* 2. INTERACTIVE PARTICLE CONSTELLATION CANVAS */
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: null, y: null, radius: 140 };

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.6;
            this.speedX = (Math.random() - 0.5) * 0.6;
            this.speedY = (Math.random() - 0.5) * 0.6;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x > canvas.width || this.x < 0) this.speedX *= -1;
            if (this.y > canvas.height || this.y < 0) this.speedY *= -1;
        }
        draw() {
            ctx.fillStyle = 'rgba(129, 140, 248, 0.55)';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function initParticles() {
        particles = [];
        const count = Math.min(85, Math.floor((canvas.width * canvas.height) / 16000));
        for (let i = 0; i < count; i++) particles.push(new Particle());
    }
    initParticles();

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.hypot(dx, dy);
                if (dist < 120) {
                    ctx.strokeStyle = `rgba(99, 102, 241, ${0.18 * (1 - dist / 120)})`;
                    ctx.lineWidth = 0.8;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
            if (mouse.x !== null) {
                const dx = particles[i].x - mouse.x;
                const dy = particles[i].y - mouse.y;
                const dist = Math.hypot(dx, dy);
                if (dist < mouse.radius) {
                    ctx.strokeStyle = `rgba(6, 182, 212, ${0.35 * (1 - dist / mouse.radius)})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    /* 3. HERO PHOTO 3D PARALLAX ON MOUSE MOVE */
    const heroSection = document.getElementById('home');
    const heroImg = document.getElementById('hero-img');
    const floatCards = document.querySelectorAll('.float-card');

    heroSection.addEventListener('mousemove', (e) => {
        const { innerWidth, innerHeight } = window;
        const xOffset = (e.clientX / innerWidth - 0.5) * 20;
        const yOffset = (e.clientY / innerHeight - 0.5) * 14;
        heroImg.style.transform = `translate(${xOffset * 0.6}px, ${yOffset * 0.4}px)`;
        floatCards.forEach((card) => {
            const speed = parseFloat(card.getAttribute('data-speed')) || 1;
            card.style.transform = `translate(${xOffset * speed}px, ${yOffset * speed}px)`;
        });
    });

    heroSection.addEventListener('mouseleave', () => {
        heroImg.style.transform = '';
        floatCards.forEach((card) => (card.style.transform = ''));
    });

    /* 4. TYPING EFFECT IN HERO */
    const roles = [
        'Full-Stack Development',
        'Frontend & Backend (Laravel)',
        'Database & API Integration',
        'UI/UX & Digital Creation'
    ];
    const typingEl = document.getElementById('typing-text');
    let roleIdx = 0;
    let charIdx = 0;
    let isDeleting = false;

    function typeLoop() {
        const currentRole = roles[roleIdx];
        if (!isDeleting) {
            typingEl.textContent = currentRole.slice(0, charIdx + 1);
            charIdx++;
            if (charIdx === currentRole.length) {
                isDeleting = true;
                setTimeout(typeLoop, 1800);
                return;
            }
        } else {
            typingEl.textContent = currentRole.slice(0, charIdx - 1);
            charIdx--;
            if (charIdx === 0) {
                isDeleting = false;
                roleIdx = (roleIdx + 1) % roles.length;
            }
        }
        setTimeout(typeLoop, isDeleting ? 50 : 90);
    }
    typeLoop();

    /* 5. SCROLL PROGRESS, NAVBAR & ACTIVE LINK */
    const navbar = document.getElementById('navbar');
    const progressBar = document.getElementById('scroll-progress');
    const sections = document.querySelectorAll('section[id]');
    const navItems = document.querySelectorAll('.nav-item');

    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        progressBar.style.width = `${(scrollTop / docHeight) * 100}%`;

        if (scrollTop > 50) navbar.classList.add('scrolled');
        else navbar.classList.remove('scrolled');

        sections.forEach((sec) => {
            const top = sec.offsetTop - 160;
            const height = sec.offsetHeight;
            const id = sec.getAttribute('id');
            if (scrollTop >= top && scrollTop < top + height) {
                navItems.forEach((item) => {
                    item.classList.remove('active');
                    if (item.getAttribute('href') === `#${id}`) item.classList.add('active');
                });
            }
        });
    });

    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');

    function closeMobileMenu() {
        hamburger.classList.remove('active');
        navLinks.classList.remove('open');
        document.body.style.overflow = '';
    }

    hamburger.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('open');
        hamburger.classList.toggle('active', isOpen);
        document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    navItems.forEach((item) => item.addEventListener('click', closeMobileMenu));
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) closeMobileMenu();
    });

    /* 6. INTERSECTION OBSERVER (REVEAL, COUNTERS, SKILL BARS) */
    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    entry.target.querySelectorAll('.progress-fill').forEach((bar) => {
                        bar.style.width = bar.getAttribute('data-width');
                    });
                    entry.target.querySelectorAll('.stat-num').forEach((counter) => {
                        if (counter.dataset.animated) return;
                        counter.dataset.animated = 'true';
                        const target = +counter.getAttribute('data-target');
                        let count = 0;
                        const step = Math.max(1, Math.ceil(target / 30));
                        const timer = setInterval(() => {
                            count += step;
                            if (count >= target) {
                                counter.textContent = target;
                                clearInterval(timer);
                            } else {
                                counter.textContent = count;
                            }
                        }, 45);
                    });
                }
            });
        },
        { threshold: 0.15 }
    );

    document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-scale').forEach((el) => {
        revealObserver.observe(el);
    });

    /* 7. 3D TILT EFFECT ON GLASS CARDS */
    document.querySelectorAll('.tilt-card').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -5;
            const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 5;
            card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
        });
    });

    /* 8. PROJECT CATEGORY FILTER */
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            filterBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.getAttribute('data-filter');
            projectCards.forEach((card) => {
                if (filter === 'all' || card.getAttribute('data-category') === filter) card.classList.remove('hide');
                else card.classList.add('hide');
            });
        });
    });

    /* 9. CONTACT FORM INTERACTION */
    const contactForm = document.getElementById('contact-form');
    const formFeedback = document.getElementById('form-feedback');

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('name').value.trim();
        formFeedback.textContent = `Terima kasih, ${name}! Pesan untuk Tangguh berhasil tercatat.`;
        contactForm.reset();
        setTimeout(() => (formFeedback.textContent = ''), 5000);
    });
});
