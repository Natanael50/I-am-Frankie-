document.addEventListener('DOMContentLoaded', () => {
    const app = {
        // Sample data
        sampleData: {
            users: [
                { id: 1, username: 'donchuy', avatar: 'assets/donchuy.png', bio: 'Elotero profesional y contador de historias.' },
                { id: 2, username: 'mariela_art', avatar: 'assets/mariela.png', bio: 'Dibujando el pueblo, un kiosko a la vez.' },
                { id: 3, username: 'elburro_adventures', avatar: 'assets/burro.png', bio: 'A veces terco, siempre aventurero.' }
            ],
            posts: [
                {
                    id: 1,
                    userId: 1,
                    type: 'image',
                    caption: 'Don Chuy vendiendo elotes — edición épica',
                    mediaUrl: 'https://via.placeholder.com/600x400.png?text=Elotes+Don+Chuy',
                    likes: 120,
                    comments: [
                        { userId: 2, text: '¡Los mejores elotes del pueblo!' },
                        { userId: 3, text: '¡Quiero uno!' }
                    ]
                },
                {
                    id: 2,
                    userId: 3,
                    type: 'video',
                    caption: 'Sketch: El burro que no quería entrar al corral',
                    mediaUrl: 'https://archive.org/embed/BigBuckBunny_124', // Placeholder video
                    likes: 250,
                    comments: []
                },
                {
                    id: 3,
                    userId: 2,
                    type: 'image',
                    caption: 'Dibujo del kiosko por Mariela',
                    mediaUrl: 'https://via.placeholder.com/600x600.png?text=Kiosko+Dibujo',
                    likes: 180,
                    comments: []
                },
                {
                    id: 4,
                    userId: 1,
                    type: 'text',
                    caption: 'Hoy el cielo del pueblo se ve increíble. Salgan a ver.',
                    mediaUrl: null,
                    likes: 95,
                    comments: []
                }
            ]
        },

        currentUser: null,

        // DOM Elements
        elements: {
            // Main views
            feedSection: document.getElementById('feed'),
            profileSection: document.getElementById('profile'),
            featuredContainer: document.getElementById('featured-container'),
            searchInput: document.getElementById('search-input'),
            userSwitcher: document.getElementById('user-switcher'),

            // Feed
            feedContainer: document.getElementById('feed-container'),
            postTemplate: document.getElementById('post-template'),

            // Profile
            profileUsername: document.getElementById('profile-username'),
            profileBio: document.getElementById('profile-bio'),
            profileAvatar: document.querySelector('.profile-avatar'),
            profilePostsContainer: document.getElementById('profile-posts-container'),

            // Post Creation
            postModal: document.getElementById('post-modal'),
            createPostForm: document.getElementById('create-post-form'),
            postButton: document.querySelector('nav a[href="#post"]'),
            closeModalButton: document.querySelector('.close-button'),

            // Navigation
            navLinks: document.querySelectorAll('nav a'),
        },

        // Initialize the app
        init() {
            this.initData();
            this.initUserSwitcher();
            this.addEventListeners();
            this.router(); // Handle initial route
        },

        // Initialize the user switcher dropdown
        initUserSwitcher() {
            const users = this.getData('ldp_users');
            users.forEach(user => {
                const option = document.createElement('option');
                option.value = user.id;
                option.textContent = user.username;
                this.elements.userSwitcher.appendChild(option);
            });
            this.currentUser = users[0].id; // Set initial user
            localStorage.setItem('ldp_currentUser', this.currentUser);
        },

        // Switch the current user
        switchUser(userId) {
            this.currentUser = userId;
            localStorage.setItem('ldp_currentUser', this.currentUser);
            // Optionally, re-render the feed to reflect the new user's perspective
            this.renderFeed();
            this.renderFeatured();
        },

        // Initialize localStorage with sample data if it's empty
        initData() {
            if (!localStorage.getItem('ldp_users')) {
                localStorage.setItem('ldp_users', JSON.stringify(this.sampleData.users));
            }
            if (!localStorage.getItem('ldp_posts')) {
                localStorage.setItem('ldp_posts', JSON.stringify(this.sampleData.posts));
            }
        },

        // Get data from localStorage
        getData(key) {
            return JSON.parse(localStorage.getItem(key));
        },

        // Render the main feed
        renderFeed() {
            const posts = this.getData('ldp_posts');
            const users = this.getData('ldp_users');
            this.elements.feedContainer.innerHTML = ''; // Clear existing feed

            posts.reverse().forEach(post => {
                const user = users.find(u => u.id === post.userId);
                if (!user) return;

                const postElement = this.createPostElement(post, user);
                this.elements.feedContainer.appendChild(postElement);
            });
        },

        // Create a single post element from the template
        createPostElement(post, user) {
            const clone = this.elements.postTemplate.content.cloneNode(true);

            clone.querySelector('.post-avatar').src = user.avatar || 'assets/default-avatar.png';
            clone.querySelector('.post-username').textContent = user.username;
            clone.querySelector('.post-username').dataset.userId = user.id;
            clone.querySelector('.post-caption').textContent = post.caption;
            clone.querySelector('.likes-count').textContent = post.likes;
            clone.querySelector('.comments-count').textContent = post.comments.length;

            const imageElement = clone.querySelector('.post-image');
            const videoElement = clone.querySelector('.post-video');

            if ((post.type === 'image' || post.type === 'drawing') && post.mediaUrl) {
                imageElement.src = post.mediaUrl;
                imageElement.classList.remove('hidden');
            } else if (post.type === 'video' && post.mediaUrl) {
                videoElement.querySelector('iframe').src = post.mediaUrl;
                videoElement.classList.remove('hidden');
            }

            // Add event listener for liking a post
            const likeButton = clone.querySelector('.like-button');
            likeButton.addEventListener('click', () => this.toggleLike(post.id));

            // Render comments
            const commentsContainer = clone.querySelector('.post-comments');
            post.comments.forEach(comment => {
                const user = this.getData('ldp_users').find(u => u.id === comment.userId);
                const commentElement = document.createElement('p');
                commentElement.innerHTML = `<strong>${user.username}</strong> ${comment.text}`;
                commentsContainer.appendChild(commentElement);
            });

            // Add event listener for commenting
            const commentButton = clone.querySelector('.comment-button');
            commentButton.addEventListener('click', () => this.addComment(post.id));

            return clone;
        },

        // Toggle like on a post
        toggleLike(postId) {
            const posts = this.getData('ldp_posts');
            const post = posts.find(p => p.id === postId);
            if (!post) return;

            // For this simulation, we'll just increment.
            post.likes++;
            localStorage.setItem('ldp_posts', JSON.stringify(posts));
            this.renderFeed();
        },

        // Add a comment to a post
        addComment(postId) {
            const commentText = prompt('Escribe tu comentario:');
            if (!commentText || commentText.trim() === '') return;

            const posts = this.getData('ldp_posts');
            const post = posts.find(p => p.id === postId);
            if (!post) return;

            // Simulate the logged-in user
            const newComment = { userId: this.currentUser, text: commentText };
            post.comments.push(newComment);
            localStorage.setItem('ldp_posts', JSON.stringify(posts));
            this.renderFeed();
        },

        // Add all event listeners
        addEventListeners() {
            this.elements.postButton.addEventListener('click', () => this.toggleModal(true));
            this.elements.closeModalButton.addEventListener('click', () => this.toggleModal(false));
            this.elements.createPostForm.addEventListener('submit', (e) => this.createPost(e));
            this.elements.searchInput.addEventListener('input', (e) => this.filterFeed(e.target.value));
            this.elements.userSwitcher.addEventListener('change', (e) => this.switchUser(parseInt(e.target.value)));

            // Handle nav link clicks
            this.elements.navLinks.forEach(link => {
                link.addEventListener('click', (e) => {
                    const href = link.getAttribute('href');
                    if (href === '#profile') {
                        // Navigate to the current user's profile
                        window.location.hash = `#profile/${this.currentUser}`;
                    } else {
                        window.location.hash = href;
                    }
                });
            });

            // Handle clicks on usernames in the feed to navigate to profiles
            this.elements.feedContainer.addEventListener('click', (e) => {
                if (e.target.classList.contains('post-username')) {
                    e.preventDefault();
                    const userId = e.target.dataset.userId;
                    window.location.hash = `#profile/${userId}`;
                }
            });
        },

        // Show or hide the post creation modal
        toggleModal(show) {
            this.elements.postModal.classList.toggle('hidden', !show);
        },

        // Create a new post
        createPost(event) {
            event.preventDefault();
            const form = event.target;
            const newPost = {
                id: Date.now(),
                userId: this.currentUser, // Use the current user
                type: form.querySelector('#post-type').value,
                caption: form.querySelector('#post-caption').value,
                mediaUrl: form.querySelector('#post-media-url').value || null,
                likes: 0,
                comments: []
            };

            const posts = this.getData('ldp_posts');
            posts.push(newPost);
            localStorage.setItem('ldp_posts', JSON.stringify(posts));

            this.toggleModal(false);
            this.renderFeed();
            form.reset();
        },

        // Filter the feed based on a search query
        filterFeed(query) {
            const lowerCaseQuery = query.toLowerCase().trim();
            if (!lowerCaseQuery) {
                this.renderFeed(); // If search is cleared, render the full feed
                return;
            }

            const posts = this.getData('ldp_posts');
            const users = this.getData('ldp_users');

            const filteredPosts = posts.filter(post => {
                const user = users.find(u => u.id === post.userId);
                const captionMatch = post.caption.toLowerCase().includes(lowerCaseQuery);
                const userMatch = user.username.toLowerCase().includes(lowerCaseQuery);
                const tagMatch = post.caption.toLowerCase().split(' ').some(word => word.startsWith('#') && word.includes(lowerCaseQuery));

                return captionMatch || userMatch || tagMatch;
            });

            // Re-render the feed with the filtered posts
            this.elements.feedContainer.innerHTML = '';
            filteredPosts.reverse().forEach(post => {
                const user = users.find(u => u.id === post.userId);
                if (!user) return;
                const postElement = this.createPostElement(post, user);
                this.elements.feedContainer.appendChild(postElement);
            });
        },


        // Simple client-side router
        router() {
            const hash = window.location.hash || '#feed';
            this.elements.feedSection.classList.add('hidden');
            this.elements.profileSection.classList.add('hidden');

            if (hash.startsWith('#profile')) {
                const userId = parseInt(hash.split('/')[1]);
                this.renderProfile(userId || 1); // Default to user 1 if no ID
                this.elements.profileSection.classList.remove('hidden');
            } else {
                this.renderFeed();
                this.renderFeatured();
                this.elements.feedSection.classList.remove('hidden');
            }
        },

        // Render featured posts
        renderFeatured() {
            const posts = this.getData('ldp_posts');
            const featuredPosts = posts.sort((a, b) => b.likes - a.likes).slice(0, 3); // Get top 3
            this.elements.featuredContainer.innerHTML = '';

            featuredPosts.forEach(post => {
                const user = this.getData('ldp_users').find(u => u.id === post.userId);
                const postElement = this.createPostElement(post, user);
                this.elements.featuredContainer.appendChild(postElement);
            });
        },

        // Render profile page
        renderProfile(userId) {
            const users = this.getData('ldp_users');
            const user = users.find(u => u.id === userId);
            if (!user) {
                window.location.hash = '#feed'; // Redirect if user not found
                return;
            }

            this.elements.profileUsername.textContent = user.username;
            this.elements.profileBio.textContent = user.bio;
            this.elements.profileAvatar.src = user.avatar || 'assets/default-avatar.png';

            const posts = this.getData('ldp_posts').filter(p => p.userId === userId);
            this.elements.profilePostsContainer.innerHTML = '';
            posts.forEach(post => {
                const postPreview = document.createElement('div');
                postPreview.classList.add('profile-post-preview');

                if ((post.type === 'image' || post.type === 'drawing') && post.mediaUrl) {
                    const img = document.createElement('img');
                    img.src = post.mediaUrl;
                    postPreview.appendChild(img);
                } else if (post.type === 'video' && post.mediaUrl) {
                    postPreview.innerHTML = '🎬'; // Simple icon for video
                } else if (post.type === 'text') {
                    postPreview.innerHTML = '📝'; // Simple icon for text
                }
                this.elements.profilePostsContainer.appendChild(postPreview);
            });
        },
    };

    window.addEventListener('hashchange', () => app.router());
    app.init();
    window.app = app; // Make app globally accessible for interactions
});
