document.addEventListener('DOMContentLoaded', () => {
    // --- State & Selectors ---
    const app = {
        user: null,
        apiUrl: '/api/posts',
        currentTab: 'global'
    };

    const views = {
        login: document.getElementById('login-view'),
        dashboard: document.getElementById('dashboard-view')
    };

    const forms = {
        login: document.getElementById('login-form'),
        create: document.getElementById('create-post-form')
    };

    const modals = {
        create: document.getElementById('create-modal'),
        read: document.getElementById('read-modal')
    };

    const buttons = {
        fab: document.getElementById('fab-btn'),
        closeCreate: document.getElementById('btn-close-create'),
        cancelCreate: document.getElementById('btn-cancel-create'),
        closeRead: document.getElementById('btn-close-read'),
        logout: document.querySelector('.user-info span') // Dirty selector but works based on HTML structure
    };

    const containers = {
        feed: document.getElementById('feed-container')
    };

    // --- Init ---
    function init() {
        if (window.location.protocol === 'file:') {
            alert('UYARI: Bu projeyi doğrudan dosya olarak açtınız (file://). Veritabanı işlemleri için sunucuyu başlatmalısınız!\n\nLütfen terminalde "node server.js" çalıştırın ve http://localhost:3000 adresine gidin.');
        }
        checkSession();
        setupEventListeners();
    }

    // --- Authentication ---
    function checkSession() {
        const storedUser = localStorage.getItem('nkblog_user');
        if (storedUser) {
            app.user = JSON.parse(storedUser);
            showDashboard();
        } else {
            showLogin();
        }
    }

    function login(username, password) {
        if ((username === 'gokhan' || username === 'ahmet') && password === '1234') {
            app.user = {
                username: username,
                name: username.charAt(0).toUpperCase() + username.slice(1),
                avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`
            };
            localStorage.setItem('nkblog_user', JSON.stringify(app.user));
            showDashboard();
        } else {
            alert('Hatalı kullanıcı adı veya şifre!');
        }
    }

    function logout() {
        app.user = null;
        localStorage.removeItem('nkblog_user');
        showLogin();
    }

    // --- Navigation / View Switching ---
    function showLogin() {
        views.login.classList.remove('hidden');
        views.dashboard.classList.add('hidden');
    }

    function showDashboard() {
        views.login.classList.add('hidden');
        views.dashboard.classList.remove('hidden');

        // Update Sidebar
        document.getElementById('sidebar-name').textContent = app.user.name;
        document.getElementById('sidebar-avatar').src = app.user.avatar;

        loadPosts();
    }

    // --- Post Management ---
    async function loadPosts() {
        try {
            const res = await fetch(app.apiUrl);
            if (!res.ok) throw new Error('API Hatası');
            let posts = await res.json();

            // Filter based on current tab
            if (app.currentTab === 'global') {
                document.getElementById('page-heading').textContent = 'Keşfet';
                document.getElementById('page-subheading').textContent = 'Topluluğun paylaştığı en son yazılar';
                posts = posts.filter(p => p.privacy !== 'private');
            } else if (app.currentTab === 'personal') {
                document.getElementById('page-heading').textContent = 'Günlüğüm';
                document.getElementById('page-subheading').textContent = 'Sadece senin görebileceğin özel notlar';
                // Only show PRIVATE posts belonging to THIS user
                posts = posts.filter(p => p.privacy === 'private' && p.author === app.user.name);
            }

            renderPosts(posts);
        } catch (err) {
            console.error('Failed to load posts:', err);
        }
    }

    async function createPost(postData) {
        const newPost = {
            id: Date.now(),
            author: app.user.name,
            authorAvatar: app.user.avatar,
            date: new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }),
            ...postData
        };

        try {
            const res = await fetch(app.apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newPost)
            });

            if (res.ok) {
                closeModal('create');
                forms.create.reset();
                loadPosts(); // Refresh feed
            } else {
                throw new Error('Sunucu hatası: ' + res.status);
            }
        } catch (err) {
            alert('Gönderi kaydedilemedi! \n\n' + err.message + '\n\nLütfen sunucunun çalıştığından (node server.js) emin olun.');
        }
    }

    async function deletePost(id) {
        if (!confirm('Bu gönderiyi silmek istediğine emin misin?')) return;

        try {
            const res = await fetch(`${app.apiUrl}/${id}`, {
                method: 'DELETE'
            });

            if (res.ok) {
                loadPosts();
            } else {
                alert('Silme işlemi başarısız.');
            }
        } catch (err) {
            console.error(err);
        }
    }

    // --- Rendering ---
    function renderPosts(posts) {
        containers.feed.innerHTML = '';

        if (posts.length === 0) {
            containers.feed.innerHTML = `
                <div style="text-align:center; padding:40px; color:var(--text-muted); grid-column:1/-1;">
                    <i class="ri-quill-pen-line" style="font-size:48px; margin-bottom:10px; display:block;"></i>
                    <p>Henüz hiç gönderi yok. İlkini sen yaz!</p>
                </div>`;
            return;
        }

        posts.forEach(post => {
            const card = document.createElement('article');
            card.className = 'post-card';

            // Generate tags HTML
            const tagsHtml = post.tags ? post.tags.split(',').map(tag => `<span class="tag">#${tag.trim()}</span>`).join('') : '';

            // Generate Privacy Badge
            const privacyLabel = post.privacy === 'private' ? 'Özel' : 'Herkese Açık';
            const privacyClass = post.privacy === 'private' ? 'badge-private' : 'badge-public';
            const privacyIcon = post.privacy === 'private' ? 'ri-lock-line' : 'ri-earth-line';

            card.innerHTML = `
                <div class="post-header">
                    <div class="post-author">
                        <img src="${post.authorAvatar}" alt="${post.author}">
                        <div>
                            <span class="author-name">${post.author}</span>
                            <span class="post-date">${post.date}</span>
                        </div>
                    </div>
                    <span class="badge ${privacyClass}" style="display:flex; align-items:center; gap:4px;">
                        <i class="${privacyIcon}"></i> ${privacyLabel}
                    </span>
                </div>
                
                <h3 class="post-title">${post.title}</h3>
                
                <div style="position: absolute; top: 20px; right: 20px; display: flex; gap: 10px;">
                     <!-- Badge moved to header flex, but delete button needs positioning too if we want both -->
                </div>

                <div style="position:absolute; top:32px; right:32px; display:flex; align-items:center; gap:10px;">
                     <!-- Re-position Delete Button next to badge or replace badge area -->
                </div>
            `;

            // Wait, let's do a cleaner flexbox layout in header
            card.innerHTML = `
                <div class="post-header">
                    <div class="post-author">
                        <img src="${post.authorAvatar}" alt="${post.author}">
                        <div>
                            <span class="author-name">${post.author}</span>
                            <span class="post-date">${post.date}</span>
                        </div>
                    </div>
                    <div style="display:flex; align-items:center; gap:8px;">
                        <span class="badge ${privacyClass}">
                            <i class="${privacyIcon}"></i> ${privacyLabel}
                        </span>
                        <button class="btn-delete" data-id="${post.id}" style="border:none; background:transparent; cursor:pointer; color:#ef4444; font-size:18px;" title="Sil">
                            <i class="ri-delete-bin-line"></i>
                        </button>
                    </div>
                </div>
                
                <h3 class="post-title">${post.title}</h3>
                <p class="post-excerpt">${post.content.substring(0, 100)}${post.content.length > 100 ? '...' : ''}</p>
                
                <div class="post-footer">
                    <div class="tags">${tagsHtml}</div>
                    <button class="btn-read-more" data-id="${post.id}">Devamını Oku</button>
                </div>
            `;

            // Add Event Listeners for this card
            card.querySelector('.btn-read-more').addEventListener('click', () => openReadModal(post));
            card.querySelector('.btn-delete').addEventListener('click', (e) => {
                e.stopPropagation();
                deletePost(post.id);
            });

            containers.feed.appendChild(card);
        });
    }

    // --- Modals ---
    function openModal(name) {
        modals[name].classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeModal(name) {
        modals[name].classList.remove('active');
        document.body.style.overflow = '';
    }

    function openReadModal(post) {
        document.getElementById('read-badge').textContent = post.category || 'Genel';
        document.getElementById('read-date').textContent = post.date;
        document.getElementById('read-title').textContent = post.title;
        document.getElementById('read-avatar').src = post.authorAvatar;
        document.getElementById('read-author').textContent = post.author;
        document.getElementById('read-content').innerText = post.content; // Use innerText to respect newlines or implement simple markdown later

        openModal('read');
    }

    // --- Event Listeners Setup ---
    function setupEventListeners() {
        // Login
        forms.login.addEventListener('submit', (e) => {
            e.preventDefault();
            const u = document.getElementById('usernameInput').value;
            const p = document.getElementById('passwordInput').value;
            login(u, p);
        });

        // Logout
        buttons.logout.addEventListener('click', logout);

        // Fab & Create Modal
        buttons.fab.addEventListener('click', () => openModal('create'));
        buttons.closeCreate.addEventListener('click', () => closeModal('create'));
        buttons.cancelCreate.addEventListener('click', () => closeModal('create'));

        buttons.closeRead.addEventListener('click', () => closeModal('read'));

        // Handle outsied click to close modals
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay')) {
                e.target.classList.remove('active');
                document.body.style.overflow = '';
            }
        });

        // Create Post Submit
        forms.create.addEventListener('submit', (e) => {
            e.preventDefault();
            const data = {
                title: document.getElementById('postTitle').value,
                category: document.getElementById('postCategory').value,
                privacy: document.querySelector('.privacy-option.selected').id === 'opt-private' ? 'private' : 'public',
                content: document.getElementById('postContent').value,
                tags: document.getElementById('postTags').value
            };
            createPost(data);
        });

        // Privacy Selector logic
        document.querySelectorAll('.privacy-option').forEach(opt => {
            opt.addEventListener('click', () => {
                document.querySelectorAll('.privacy-option').forEach(o => o.classList.remove('selected'));
                opt.classList.add('selected');
            });
        });

        // Tab switching logic (Global vs Personal) - Visual only for now as requested by scope
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', () => {
                const tab = item.getAttribute('data-tab');
                if (!tab) return; // Alert items or others

                document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
                item.classList.add('active');

                app.currentTab = tab;
                loadPosts();
            });
        });
    }

    // Start App
    init();
});
