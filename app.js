
        // Initialize EmailJS
        (function() {
            // Initialize EmailJS with a default public key (you'll need to replace this with your actual key)
            if (typeof emailjs !== 'undefined') {
                emailjs.init("YOUR_EMAILJS_PUBLIC_KEY"); // Replace with your actual EmailJS public key
            }
        })();

        // Global variables
        let scene, camera, renderer, brainMesh;
        let chatbotOpen = false;

        // Loading screen
        window.addEventListener('load', function() {
            setTimeout(() => {
                document.getElementById('loadingScreen').style.opacity = '0';
                setTimeout(() => {
                    document.getElementById('loadingScreen').style.display = 'none';
                }, 500);
            }, 2000);
        });

        // Initialize particles
        if (typeof particlesJS !== 'undefined') {
            particlesJS('particles-js', {
                particles: {
                    number: { value: 80, density: { enable: true, value_area: 800 } },
                    color: { value: "#ffffff" },
                    shape: { type: "circle" },
                    opacity: { value: 0.5, random: false },
                    size: { value: 3, random: true },
                    line_linked: {
                        enable: true,
                        distance: 150,
                        color: "#ffffff",
                        opacity: 0.4,
                        width: 1
                    },
                    move: {
                        enable: true,
                        speed: 6,
                        direction: "none",
                        random: false,
                        straight: false,
                        out_mode: "out",
                        bounce: false
                    }
                },
                interactivity: {
                    detect_on: "canvas",
                    events: {
                        onhover: { enable: true, mode: "repulse" },
                        onclick: { enable: true, mode: "push" },
                        resize: true
                    }
                },
                retina_detect: true
            });
        } else {
            console.warn('Particles.js library not loaded. Background particles will not be displayed.');
        }

        // Three.js setup for hero animation
        function initThreeJS() {
            if (typeof THREE === 'undefined') {
                console.warn('Three.js library not loaded. 3D animation will not be displayed.');
                return;
            }
            
            const canvas = document.getElementById('hero-canvas');
            scene = new THREE.Scene();
            camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
            
            renderer = new THREE.WebGLRenderer({ 
                canvas: canvas, 
                alpha: true,
                antialias: true 
            });
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(window.devicePixelRatio);

            // Create neural network nodes
            const nodes = [];
            const edges = [];
            const layers = [3, 5, 8, 5, 3]; // Neural network architecture
            const layerSpacing = 3.5;
            const nodeSpacing = 1.8;

            // Create nodes for each layer
            let totalNodes = 0;
            layers.forEach((nodeCount, layerIndex) => {
                const layerNodes = [];
                for (let i = 0; i < nodeCount; i++) {
                    const geometry = new THREE.SphereGeometry(0.2, 16, 16);
                    const material = new THREE.MeshPhongMaterial({
                        color: 0x64d2ff,
                        emissive: 0x5a67d8,
                        emissiveIntensity: 0.3,
                        transparent: true,
                        opacity: 0.9
                    });
                    
                    const node = new THREE.Mesh(geometry, material);
                    const x = layerIndex * layerSpacing - (layers.length - 1) * layerSpacing / 2;
                    const y = i * nodeSpacing - (nodeCount - 1) * nodeSpacing / 2;
                    node.position.set(x, y, 0);
                    
                    scene.add(node);
                    nodes.push(node);
                    layerNodes.push(node);
                }

                // Create edges between layers
                if (layerIndex > 0) {
                    const prevLayerNodes = nodes.slice(totalNodes - layers[layerIndex - 1]);
                    layerNodes.forEach(currentNode => {
                        prevLayerNodes.forEach(prevNode => {
                            const edgeGeometry = new THREE.BufferGeometry();
                            const points = [prevNode.position, currentNode.position];
                            edgeGeometry.setFromPoints(points);
                            
                            const edgeMaterial = new THREE.LineBasicMaterial({ 
                                color: 0x64d2ff,
                                transparent: true,
                                opacity: 0.15,
                                linewidth: 1
                            });
                            
                            const edge = new THREE.Line(edgeGeometry, edgeMaterial);
                            scene.add(edge);
                            edges.push(edge);
                        });
                    });
                }
                
                totalNodes += nodeCount;
            });

            // Add ambient light
            const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
            scene.add(ambientLight);

            // Add directional light
            const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
            directionalLight.position.set(5, 5, 5);
            scene.add(directionalLight);

            camera.position.z = 15;

            // Handle window resize
            window.addEventListener('resize', () => {
                camera.aspect = window.innerWidth / window.innerHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(window.innerWidth, window.innerHeight);
            });

            // Animation properties
            const networkAnimation = {
                rotationSpeed: 0.0005,
                pulseSpeed: 0.001,
                nodes: nodes,
                edges: edges
            };

            animate(networkAnimation);
        }

        function animate(networkAnimation) {
            if (typeof THREE === 'undefined' || !renderer) {
                return;
            }
            
            requestAnimationFrame(() => animate(networkAnimation));

            // Rotate the entire scene
            scene.rotation.y += networkAnimation.rotationSpeed;
            
            // Animate nodes
            const time = Date.now();
            networkAnimation.nodes.forEach((node, index) => {
                const scale = 1 + 0.2 * Math.sin(time * networkAnimation.pulseSpeed + index * 0.2);
                node.scale.set(scale, scale, scale);
                node.material.emissiveIntensity = 0.2 + 0.3 * Math.sin(time * networkAnimation.pulseSpeed + index * 0.2);
            });

            // Animate edges
            networkAnimation.edges.forEach((edge, index) => {
                edge.material.opacity = 0.2 + 0.2 * Math.sin(time * networkAnimation.pulseSpeed + index * 0.1);
            });
            
            renderer.render(scene, camera);
        }

        // GSAP animations
        if (typeof gsap !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);

            // Animate sections on scroll
            gsap.utils.toArray('.section').forEach((section, i) => {
                gsap.fromTo(section, 
                    { opacity: 0, y: 100 },
                    {
                        opacity: 1,
                        y: 0,
                        duration: 1,
                        scrollTrigger: {
                            trigger: section,
                            start: "top 80%",
                            end: "bottom 20%",
                            toggleActions: "play none none reverse"
                        }
                    }
                );
            });

            // Animate skill bars
            ScrollTrigger.create({
                trigger: "#skills",
                start: "top 60%",
                onEnter: () => {
                    document.querySelectorAll('.skill-progress').forEach(bar => {
                        const width = bar.getAttribute('data-width');
                        gsap.to(bar, { width: width, duration: 2, ease: "power2.out" });
                    });
                }
            });

            // Animate project cards
            gsap.utils.toArray('.project-card').forEach((card, i) => {
                gsap.fromTo(card,
                    { opacity: 0, rotationY: -90, scale: 0.8 },
                    {
                        opacity: 1,
                        rotationY: 0,
                        scale: 1,
                        duration: 1,
                        delay: i * 0.2,
                        scrollTrigger: {
                            trigger: card,
                            start: "top 80%",
                            toggleActions: "play none none reverse"
                        }
                    }
                );
            });
        } else {
            console.warn('GSAP library not loaded. Animations will not be displayed.');
        }

        // Smooth scrolling
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const targetId = this.getAttribute('href');
                if (targetId && targetId !== '#') {
                    const target = document.querySelector(targetId);
                    if (target) {
                        const targetPosition = target.offsetTop - 70;
                        window.scrollTo({
                            top: targetPosition,
                            behavior: 'smooth'
                        });
                    }
                }
            });
        });

        // Navbar scroll effect
        window.addEventListener('scroll', () => {
            const navbar = document.querySelector('.navbar');
            if (window.scrollY > 50) {
                navbar.style.background = 'rgba(0, 0, 0, 0.95)';
                navbar.style.backdropFilter = 'blur(20px)';
            } else {
                navbar.style.background = 'rgba(0, 0, 0, 0.9)';
                navbar.style.backdropFilter = 'blur(10px)';
            }
        });

        // Contact form handling
        document.getElementById('contactForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                message: document.getElementById('message').value
            };
            
            // Check if EmailJS is available
            if (typeof emailjs !== 'undefined') {
                // EmailJS send (replace with your service details)
                emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', formData)
                    .then(function(response) {
                        showNotification('Message sent successfully!', 'success');
                        document.getElementById('contactForm').reset();
                    }, function(error) {
                        showNotification('Failed to send message. Please try again.', 'error');
                        console.log('EmailJS Error:', error);
                    });
            } else {
                // Fallback for demo purposes
                showNotification('Demo mode: Message would be sent in production!', 'info');
                console.log('Contact form data:', formData);
                document.getElementById('contactForm').reset();
            }
        });

        // Notification system
        function showNotification(message, type = 'info') {
            console.log('Showing notification:', message, type); // Debug log
            
            const notification = document.createElement('div');
            notification.className = `notification notification-${type}`;
            notification.textContent = message;
            
            // Add notification styles if not already added
            if (!document.getElementById('notification-styles')) {
                const notificationStyles = `
                    .notification {
                        position: fixed;
                        top: 100px;
                        right: 30px;
                        padding: 15px 25px;
                        border-radius: 10px;
                        color: white;
                        font-weight: bold;
                        z-index: 100000;
                        transform: translateX(400px);
                        transition: transform 0.3s ease;
                        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                        min-width: 200px;
                        text-align: center;
                    }
                    .notification-success {
                        background: linear-gradient(45deg, #00ff88, #00d4ff);
                    }
                    .notification-error {
                        background: linear-gradient(45deg, #ff0044, #ff00d4);
                    }
                    .notification-info {
                        background: linear-gradient(45deg, #00d4ff, #ff00d4);
                    }
                    .notification.show {
                        transform: translateX(0);
                    }
                `;
                
                const styleSheet = document.createElement('style');
                styleSheet.id = 'notification-styles';
                styleSheet.textContent = notificationStyles;
                document.head.appendChild(styleSheet);
            }
            
            document.body.appendChild(notification);
            console.log('Notification element created:', notification); // Debug log
            
            // Animate in
            setTimeout(() => {
                notification.classList.add('show');
                console.log('Notification show class added'); // Debug log
            }, 100);
            
            // Remove after 3 seconds
            setTimeout(() => {
                notification.classList.remove('show');
                setTimeout(() => notification.remove(), 300);
            }, 3000);
        }

        // Chatbot functionality
        function toggleChatbot() {
            const chatbotWindow = document.getElementById('chatbotWindow');
            chatbotOpen = !chatbotOpen;
            
            if (chatbotOpen) {
                chatbotWindow.style.display = 'flex';
                gsap.fromTo(chatbotWindow, 
                    { opacity: 0, scale: 0.8 },
                    { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(1.7)" }
                );
            } else {
                gsap.to(chatbotWindow, {
                    opacity: 0,
                    scale: 0.8,
                    duration: 0.3,
                    onComplete: () => {
                        chatbotWindow.style.display = 'none';
                    }
                });
            }
        }

        function handleChatInput(event) {
            if (event.key === 'Enter') {
                const input = document.getElementById('chatInput');
                const message = input.value.trim();
                if (message) {
                    addMessage('user', message);
                    input.value = '';
                    
                    // Show typing indicator
                    showTypingIndicator();
                    
                    // Send message to backend API
                    sendMessageToAPI(message);
                }
            }
        }

        async function sendMessageToAPI(message) {
            try {
                const response = await fetch('http://localhost:5000/api/chat', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        message: message,
                        user_id: 'portfolio_visitor'
                    })
                });

                const data = await response.json();
                
                // Hide typing indicator
                hideTypingIndicator();
                
                if (data.response) {
                    addMessage('bot', data.response);
                } else if (data.error) {
                    addMessage('bot', 'I apologize, but I encountered an error. Please try again later.');
                    console.error('Chatbot API error:', data.error);
                }
                
            } catch (error) {
                console.error('Error sending message to API:', error);
                hideTypingIndicator();
                addMessage('bot', 'I apologize, but I cannot connect to my AI service right now. Please try again later.');
            }
        }

        function showTypingIndicator() {
            const messagesContainer = document.getElementById('chatbotMessages');
            const typingDiv = document.createElement('div');
            typingDiv.className = 'message bot typing-indicator';
            typingDiv.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
            messagesContainer.appendChild(typingDiv);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }

        function hideTypingIndicator() {
            const typingIndicator = document.querySelector('.typing-indicator');
            if (typingIndicator) {
                typingIndicator.remove();
            }
        }

        function addMessage(sender, text) {
            const messagesContainer = document.getElementById('chatbotMessages');
            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${sender}`;
            messageDiv.textContent = text;
            messagesContainer.appendChild(messageDiv);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }

        // Legacy function for fallback responses
        function generateBotResponse(userMessage) {
            const responses = {
                'hello': 'Hello! I\'m Sanjay\'s AI assistant. How can I help you learn about his work?',
                'hi': 'Hi there! I\'m here to help you explore Sanjay\'s portfolio and projects.',
                'projects': 'Sanjay has worked on several interesting projects including MindMate AI (a RAG-based assistant) and a Sepsis Prediction System. Would you like to know more about any specific project?',
                'skills': 'Sanjay specializes in Python, Langchain, Ollama, Vector DB, Flask, and web technologies. He\'s particularly strong in AI/ML and data science.',
                'contact': 'You can reach Sanjay at sanjay06.ai@gmail.com or connect with him on GitHub and LinkedIn.',
                'default': 'I\'m here to help you learn about Sanjay\'s work! You can ask me about his projects, skills, or how to contact him.'
            };

            const message = userMessage.toLowerCase();
            for (const [key, response] of Object.entries(responses)) {
                if (message.includes(key)) {
                    return response;
                }
            }
            return responses.default;
        }

        // Resume download
        function downloadResume() {
            try {
                // Create a sample resume download (replace with actual resume file)
                const link = document.createElement('a');
                link.href = 'data/SANJAY_T_Resume.pdf';
                link.download = 'SANJAY_T_Resume.pdf';
                // link.target = '_blank';
                // Show notification
                showNotification('Resume download started!', 'success');
            } catch (error) {
                console.error('Resume download error:', error);
                showNotification('Resume download failed. Please try again.', 'error');
            }
        }

        // Project modal functionality
        function openProjectModal(projectId) {
            const projectInfo = {
                mindmate: {
                    title: "🧠 MindMate AI Assistant",
                    description: "MindMate is an AI personal assistant for students that speaks without any judgement.",
                    features: [
                        "Personal assistant for student",
                        "Interactive teacher dashboard",
                        "Human Like Converstation",
                        "RAG based Chatbot"
                    ],
                    tech: "Python, Flask, LangChain, RAG, VectorDB, Pinecone, HTML, CSS, JS"
                },
                sepsis: {
                    title: "🏥 Sepsis Prediction System",
                    description: "A machine learning-powered early warning system that analyzes patient vital signs, lab results, and medical history to predict sepsis onset. The system aims to improve patient outcomes by enabling healthcare providers to intervene before the condition becomes critical.",
                    features: [
                        "Real-time patient monitoring",
                        "Multi-parameter analysis",
                        "Risk stratification",
                        "Alert system for healthcare providers",
                        "Integration with hospital information systems"
                    ],
                    tech: "Python, Scikit-learn, Pandas, NumPy, React, Flask"
                },
                
            };
            
            const project = projectInfo[projectId];
            if (project) {
                const modal = document.createElement('div');
                modal.className = 'project-modal';
                modal.innerHTML = `
                    <div class="modal-overlay" onclick="closeProjectModal()"></div>
                    <div class="modal-content">
                        <button class="modal-close" onclick="closeProjectModal()">✕</button>
                        <h2>${project.title}</h2>
                        <p>${project.description}</p>
                        <h3>Key Features:</h3>
                        <ul>
                            ${project.features.map(feature => `<li>${feature}</li>`).join('')}
                        </ul>
                        <h3>Technologies Used:</h3>
                        <p><strong>${project.tech}</strong></p>
                        <div class="modal-actions">
                            <button class="btn btn-primary" onclick="window.open('https://github.com/sanjay/${projectId}', '_blank')">View Code</button>
                            <button class="btn btn-secondary" onclick="window.open('https://demo.example.com/${projectId}', '_blank')">Live Demo</button>
                        </div>
                    </div>
                `;
                
                // Add modal styles
                const modalStyles = `
                    .project-modal {
                        position: fixed;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                        z-index: 10000;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }
                    .modal-overlay {
                        position: absolute;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                        background: rgba(0, 0, 0, 0.8);
                        backdrop-filter: blur(10px);
                    }
                    .modal-content {
                        position: relative;
                        background: rgba(20, 20, 20, 0.95);
                        border: 1px solid #00d4ff;
                        border-radius: 20px;
                        padding: 40px;
                        max-width: 600px;
                        max-height: 80vh;
                        overflow-y: auto;
                        backdrop-filter: blur(20px);
                    }
                    .modal-close {
                        position: absolute;
                        top: 20px;
                        right: 20px;
                        background: none;
                        border: none;
                        color: #ff00d4;
                        font-size: 1.5rem;
                        cursor: pointer;
                    }
                    .modal-content h2 {
                        color: #00d4ff;
                        margin-bottom: 20px;
                    }
                    .modal-content h3 {
                        color: #ff00d4;
                        margin: 20px 0 10px;
                    }
                    .modal-content ul {
                        margin-left: 20px;
                        margin-bottom: 20px;
                    }
                    .modal-content li {
                        margin-bottom: 5px;
                        opacity: 0.9;
                    }
                    .modal-actions {
                        display: flex;
                        gap: 15px;
                        margin-top: 30px;
                        justify-content: center;
                    }
                `;
                
                if (!document.getElementById('modal-styles')) {
                    const styleSheet = document.createElement('style');
                    styleSheet.id = 'modal-styles';
                    styleSheet.textContent = modalStyles;
                    document.head.appendChild(styleSheet);
                }
                
                document.body.appendChild(modal);
                
                // Animate modal
                gsap.fromTo(modal.querySelector('.modal-content'),
                    { opacity: 0, scale: 0.8, y: 50 },
                    { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: "back.out(1.7)" }
                );
            }
        }

        function closeProjectModal() {
            const modal = document.querySelector('.project-modal');
            if (modal) {
                gsap.to(modal.querySelector('.modal-content'), {
                    opacity: 0,
                    scale: 0.8,
                    y: 50,
                    duration: 0.3,
                    onComplete: () => {
                        modal.remove();
                    }
                });
            }
        }

        // Initialize everything when DOM is loaded
        document.addEventListener('DOMContentLoaded', function() {
            initThreeJS();
            
            // Add cursor trail effect
            let cursor = { x: 0, y: 0 };
            let trail = [];
            
            document.addEventListener('mousemove', (e) => {
                cursor.x = e.clientX;
                cursor.y = e.clientY;
                
                trail.push({ x: cursor.x, y: cursor.y, life: 1 });
                if (trail.length > 20) trail.shift();
            });
            
            // Mobile responsiveness for Three.js
            window.addEventListener('resize', () => {
                if (camera && renderer) {
                    const canvas = document.getElementById('hero-canvas');
                    const size = Math.min(window.innerWidth * 0.8, 400);
                    renderer.setSize(size, size);
                    camera.aspect = 1;
                    camera.updateProjectionMatrix();
                }
            });
        });

        // Preloader for better UX
        function preloadImages() {
            const imageUrls = [
                // Add any image URLs here
            ];
            
            imageUrls.forEach(url => {
                const img = new Image();
                img.src = url;
            });
        }

        // Call preloader
        preloadImages();

        // Add typing effect for hero text
        function typeWriter(element, text, speed = 100) {
            let i = 0;
            element.innerHTML = '';
            function type() {
                if (i < text.length) {
                    element.innerHTML += text.charAt(i);
                    i++;
                    setTimeout(type, speed);
                }
            }
            type();
        }

        // Initialize typing effect after load
        window.addEventListener('load', () => {
            setTimeout(() => {
                const heroTitle = document.querySelector('.hero h1');
                if (heroTitle) {
                    typeWriter(heroTitle, "Hey, I'm Sanjay", 150);
                }
            }, 2500);
        });
    
function toggleMobileMenu() {
    const navLinks = document.getElementById('navLinks');
    navLinks.classList.toggle('open');
}
