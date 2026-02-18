/* ========================================
   API Tutorial - JavaScript
   Lógica interactiva para aprender APIs
   ======================================== */

// URL base de JSONPlaceholder
const BASE_URL = 'https://jsonplaceholder.typicode.com';

// Estado del constructor de peticiones
let currentRequest = {
    method: 'GET',
    resource: 'posts',
    resourceId: '',
    contentType: 'application/json',
    body: ''
};

// ========================================
// Navegación Móvil
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');

    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });

    // Cerrar menú al hacer clic en un enlace
    navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
        });
    });

    // Inicializar el constructor de peticiones
    updateCodePreview();
    updateBodyVisibility();
});

// ========================================
// Sección: Métodos HTTP - Probar métodos
// ========================================
async function tryMethod(method, endpoint) {
    const resultContainer = document.getElementById('method-result');
    const resultMethod = document.getElementById('result-method');
    const resultUrl = document.getElementById('result-url');
    const resultStatus = document.getElementById('result-status');
    const resultBody = document.getElementById('result-body');

    // Mostrar loading
    resultBody.textContent = 'Cargando...';
    resultMethod.textContent = method;
    resultUrl.textContent = BASE_URL + endpoint;
    resultStatus.textContent = '';
    resultStatus.className = 'result-status';

    try {
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        // Agregar body para métodos que lo requieren
        if (['POST', 'PUT', 'PATCH'].includes(method)) {
            options.body = JSON.stringify({
                title: 'Ejemplo de ' + method,
                body: 'Este es un ejemplo de petición ' + method,
                userId: 1
            });
        }

        const startTime = performance.now();
        const response = await fetch(BASE_URL + endpoint, options);
        const endTime = performance.now();
        const time = Math.round(endTime - startTime);

        const data = await response.json();

        // Mostrar resultado
        resultStatus.textContent = `${response.status} ${response.statusText} (${time}ms)`;
        resultStatus.classList.add(response.ok ? 'success' : 'error');

        // Limitar la cantidad de datos mostrados
        let displayData = data;
        if (Array.isArray(data) && data.length > 3) {
            displayData = data.slice(0, 3);
            resultBody.textContent = JSON.stringify(displayData, null, 2) + 
                `\n\n// ... y ${data.length - 3} elementos más`;
        } else {
            resultBody.textContent = JSON.stringify(displayData, null, 2);
        }

    } catch (error) {
        resultStatus.textContent = 'Error';
        resultStatus.classList.add('error');
        resultBody.textContent = 'Error: ' + error.message;
    }

    // Scroll al resultado
    resultContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ========================================
// Sección: Status Codes - Probar códigos
// ========================================
async function testStatusCode(endpoint) {
    const resultDiv = document.getElementById('status-result');
    const button = event.currentTarget;
    const method = button.dataset.method || 'GET';

    resultDiv.innerHTML = '<span style="color: #64748b;">Cargando...</span>';

    try {
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (method === 'POST') {
            options.body = JSON.stringify({
                title: 'Nuevo post',
                body: 'Contenido del post',
                userId: 1
            });
        }

        const startTime = performance.now();
        const response = await fetch(BASE_URL + endpoint, options);
        const endTime = performance.now();
        const time = Math.round(endTime - startTime);

        let data;
        try {
            data = await response.json();
        } catch {
            data = {};
        }

        const statusColor = getStatusColor(response.status);

        resultDiv.innerHTML = `
            <div style="margin-bottom: 10px;">
                <span style="color: ${statusColor}; font-weight: bold; font-size: 1.2em;">
                    ${response.status} ${response.statusText}
                </span>
                <span style="color: #64748b; margin-left: 15px;">${time}ms</span>
            </div>
            <div style="color: #94a3b8;">
                ${method} ${BASE_URL}${endpoint}
            </div>
            <div style="margin-top: 10px; color: #e2e8f0;">
                ${Object.keys(data).length > 0 ? 
                    `Respuesta: ${JSON.stringify(data).substring(0, 100)}${JSON.stringify(data).length > 100 ? '...' : ''}` : 
                    'Sin contenido en la respuesta'}
            </div>
        `;

    } catch (error) {
        resultDiv.innerHTML = `<span style="color: #ef4444;">Error: ${error.message}</span>`;
    }
}

function getStatusColor(status) {
    if (status >= 200 && status < 300) return '#22c55e';
    if (status >= 300 && status < 400) return '#3b82f6';
    if (status >= 400 && status < 500) return '#f59e0b';
    if (status >= 500) return '#ef4444';
    return '#64748b';
}

// ========================================
// Sección: Headers - Ver headers
// ========================================
async function viewHeaders() {
    const requestHeadersDiv = document.getElementById('request-headers');
    const responseHeadersDiv = document.getElementById('response-headers');

    requestHeadersDiv.textContent = 'Cargando...';
    responseHeadersDiv.textContent = 'Cargando...';

    try {
        // Mostrar los headers que enviamos
        const requestHeaders = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'User-Agent': navigator.userAgent.substring(0, 50) + '...'
        };

        requestHeadersDiv.textContent = Object.entries(requestHeaders)
            .map(([key, value]) => `${key}: ${value}`)
            .join('\n');

        // Hacer la petición y obtener los headers de respuesta
        const response = await fetch(BASE_URL + '/posts/1');

        // Obtener headers de respuesta
        const responseHeaders = {};
        response.headers.forEach((value, key) => {
            responseHeaders[key] = value;
        });

        responseHeadersDiv.textContent = Object.entries(responseHeaders)
            .map(([key, value]) => `${key}: ${value}`)
            .join('\n');

    } catch (error) {
        requestHeadersDiv.textContent = 'Error al obtener headers';
        responseHeadersDiv.textContent = 'Error: ' + error.message;
    }
}

// ========================================
// Constructor de Peticiones
// ========================================

// Seleccionar método
function selectMethod(button) {
    // Remover active de todos
    document.querySelectorAll('.method-option').forEach(btn => {
        btn.classList.remove('active');
    });

    // Agregar active al seleccionado
    button.classList.add('active');

    // Actualizar estado
    currentRequest.method = button.dataset.method;

    // Actualizar visibilidad del body
    updateBodyVisibility();

    // Actualizar preview del código
    updateCodePreview();
}

// Actualizar endpoint
function updateEndpoint() {
    const resource = document.getElementById('resource-select').value;
    const resourceId = document.getElementById('resource-id').value;

    currentRequest.resource = resource;
    currentRequest.resourceId = resourceId;

    // Actualizar preview visual
    const endpointPreview = document.getElementById('endpoint-preview');
    endpointPreview.textContent = '/' + resource + (resourceId ? '/' + resourceId : '');

    // Actualizar preview del código
    updateCodePreview();
}

// Mostrar/ocultar el body según el método
function updateBodyVisibility() {
    const bodyStep = document.getElementById('body-step');
    const needsBody = ['POST', 'PUT', 'PATCH'].includes(currentRequest.method);

    if (needsBody) {
        bodyStep.style.display = 'flex';
    } else {
        bodyStep.style.display = 'none';
    }
}

// Plantillas de body
function useTemplate(type) {
    const bodyTextarea = document.getElementById('request-body');
    const templates = {
        post: {
            title: 'Mi nuevo post',
            body: 'Este es el contenido de mi post',
            userId: 1
        },
        comment: {
            postId: 1,
            name: 'Mi comentario',
            email: 'usuario@ejemplo.com',
            body: 'Este es un comentario de ejemplo'
        },
        todo: {
            userId: 1,
            title: 'Mi nueva tarea',
            completed: false
        }
    };

    bodyTextarea.value = JSON.stringify(templates[type], null, 2);
    currentRequest.body = bodyTextarea.value;
    updateCodePreview();
}

// Actualizar preview del código
function updateCodePreview() {
    const codePreview = document.getElementById('code-preview');
    const method = currentRequest.method;
    const endpoint = '/' + currentRequest.resource + 
        (currentRequest.resourceId ? '/' + currentRequest.resourceId : '');
    const url = BASE_URL + endpoint;

    let body = '';
    try {
        const bodyTextarea = document.getElementById('request-body');
        if (bodyTextarea && bodyTextarea.value) {
            body = bodyTextarea.value;
        }
    } catch (e) {}

    let code = '';

    if (method === 'GET' || method === 'DELETE') {
        code = `// Petición ${method} a la API
fetch('${url}', {
    method: '${method}',
    headers: {
        'Accept': 'application/json'
    }
})
.then(response => {
    console.log('Status:', response.status);
    return response.json();
})
.then(data => {
    console.log('Datos:', data);
})
.catch(error => {
    console.error('Error:', error);
});`;
    } else {
        // POST, PUT, PATCH
        const bodyStr = body || JSON.stringify({
            title: 'Ejemplo',
            body: 'Contenido de ejemplo',
            userId: 1
        }, null, 4);

        code = `// Petición ${method} a la API
fetch('${url}', {
    method: '${method}',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    },
    body: JSON.stringify(${bodyStr.split('\n').join('\n    ')})
})
.then(response => {
    console.log('Status:', response.status);
    return response.json();
})
.then(data => {
    console.log('Datos:', data);
})
.catch(error => {
    console.error('Error:', error);
});`;
    }

    codePreview.textContent = code;
}

// Copiar código al portapapeles
function copyCode() {
    const codePreview = document.getElementById('code-preview');
    const code = codePreview.textContent;

    navigator.clipboard.writeText(code).then(() => {
        const copyBtn = document.querySelector('.copy-btn');
        const originalText = copyBtn.textContent;
        copyBtn.textContent = '✅ ¡Copiado!';
        copyBtn.style.background = '#22c55e';

        setTimeout(() => {
            copyBtn.textContent = originalText;
            copyBtn.style.background = '';
        }, 2000);
    }).catch(err => {
        console.error('Error al copiar:', err);
        alert('No se pudo copiar. Selecciona el código manualmente.');
    });
}

// Enviar petición personalizada
async function sendCustomRequest() {
    const method = currentRequest.method;
    const endpoint = '/' + currentRequest.resource + 
        (currentRequest.resourceId ? '/' + currentRequest.resourceId : '');
    const url = BASE_URL + endpoint;

    const responseMeta = document.getElementById('response-meta');
    const resultBody = document.getElementById('custom-result-body');

    // Mostrar loading
    resultBody.textContent = 'Enviando petición...';
    responseMeta.innerHTML = '';

    try {
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        };

        // Agregar body si es necesario
        if (['POST', 'PUT', 'PATCH'].includes(method)) {
            const bodyTextarea = document.getElementById('request-body');
            let bodyData;

            try {
                bodyData = JSON.parse(bodyTextarea.value);
            } catch (e) {
                resultBody.textContent = '❌ Error: El JSON del body no es válido.\n\n' + e.message;
                return;
            }

            options.body = JSON.stringify(bodyData);
        }

        const startTime = performance.now();
        const response = await fetch(url, options);
        const endTime = performance.now();
        const time = Math.round(endTime - startTime);

        let data;
        const contentType = response.headers.get('content-type');
        
        if (contentType && contentType.includes('application/json')) {
            data = await response.json();
        } else {
            data = await response.text();
        }

        // Mostrar meta información
        const statusColor = response.ok ? 'var(--success-color)' : 'var(--client-error-color)';
        responseMeta.innerHTML = `
            <span class="meta-status" style="background: ${statusColor}">
                ${response.status} ${response.statusText}
            </span>
            <span class="meta-time">⏱️ ${time}ms</span>
            <span class="meta-method" style="background: var(--bg-alt); padding: 5px 12px; border-radius: 15px;">
                ${method} ${endpoint}
            </span>
        `;

        // Mostrar datos
        if (typeof data === 'object') {
            // Limitar si es un array grande
            if (Array.isArray(data) && data.length > 5) {
                const limitedData = data.slice(0, 5);
                resultBody.textContent = JSON.stringify(limitedData, null, 2) + 
                    `\n\n// ... y ${data.length - 5} elementos más (total: ${data.length})`;
            } else {
                resultBody.textContent = JSON.stringify(data, null, 2);
            }
        } else {
            resultBody.textContent = data;
        }

    } catch (error) {
        responseMeta.innerHTML = `
            <span class="meta-status" style="background: var(--delete-color)">
                Error
            </span>
        `;
        resultBody.textContent = '❌ Error de conexión:\n\n' + error.message;
    }

    // Scroll al resultado
    document.querySelector('.custom-result').scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
    });
}

// Actualizar código cuando cambia el body
document.addEventListener('DOMContentLoaded', () => {
    const bodyTextarea = document.getElementById('request-body');
    if (bodyTextarea) {
        bodyTextarea.addEventListener('input', updateCodePreview);
    }

    const contentTypeSelect = document.getElementById('content-type-select');
    if (contentTypeSelect) {
        contentTypeSelect.addEventListener('change', (e) => {
            currentRequest.contentType = e.target.value;
            updateCodePreview();
        });
    }
});

// ========================================
// Smooth Scroll para navegación
// ========================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const navHeight = document.querySelector('.navbar').offsetHeight;
            const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 20;

            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// ========================================
// Animaciones al hacer scroll
// ========================================
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.method-card, .status-category, .headers-column, .builder-step');
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(el);
    });
});

// ========================================
// Resaltar sección activa en navegación
// ========================================
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id], header[id]');
    const navLinks = document.querySelectorAll('.nav-menu a');
    const navHeight = document.querySelector('.navbar').offsetHeight;

    let current = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop - navHeight - 100;
        const sectionBottom = sectionTop + section.offsetHeight;

        if (window.scrollY >= sectionTop && window.scrollY < sectionBottom) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.style.color = '';
        if (link.getAttribute('href') === '#' + current) {
            link.style.color = 'var(--primary-color)';
        }
    });
});

// ========================================
// Visualizador de Posts
// ========================================

// Estado de los posts
let postsData = [];
let usersData = [];
let isEditing = false;

// Cargar posts al iniciar
document.addEventListener('DOMContentLoaded', () => {
    // Cargar usuarios primero
    loadUsers().then(() => {
        loadPosts();
    });
});

// Cargar usuarios
async function loadUsers() {
    try {
        const response = await fetch(BASE_URL + '/users');
        usersData = await response.json();
    } catch (error) {
        console.error('Error cargando usuarios:', error);
    }
}

// Obtener usuario por ID
function getUser(userId) {
    return usersData.find(u => u.id === userId) || {
        id: userId,
        name: 'Usuario ' + userId,
        email: 'user' + userId + '@example.com'
    };
}

// Cargar posts
async function loadPosts() {
    const feed = document.getElementById('posts-feed');
    const limit = document.getElementById('posts-limit')?.value || 5;

    // Mostrar loading
    feed.innerHTML = `
        <div class="loading-posts">
            <div class="spinner"></div>
            <p>Cargando posts...</p>
        </div>
    `;

    setActivity('loading', `GET /posts?_limit=${limit}`);

    try {
        const startTime = performance.now();
        const response = await fetch(`${BASE_URL}/posts?_limit=${limit}`);
        const endTime = performance.now();
        const time = Math.round(endTime - startTime);

        postsData = await response.json();

        logRequest('GET', `/posts?_limit=${limit}`, response.status, time);
        setActivity('success', `${postsData.length} posts cargados`);

        renderPosts();

    } catch (error) {
        feed.innerHTML = `<p style="color: var(--delete-color);">Error: ${error.message}</p>`;
        setActivity('error', 'Error al cargar posts');
        logRequest('GET', `/posts?_limit=${limit}`, 'Error', 0);
    }
}

// Renderizar posts
function renderPosts() {
    const feed = document.getElementById('posts-feed');

    if (postsData.length === 0) {
        feed.innerHTML = '<p style="text-align: center; color: var(--text-light);">No hay posts para mostrar</p>';
        return;
    }

    feed.innerHTML = postsData.map(post => {
        const user = getUser(post.userId);
        const initials = user.name.split(' ').map(n => n[0]).join('').substring(0, 2);

        return `
            <article class="post-card" data-post-id="${post.id}">
                <div class="post-header">
                    <div class="post-user">
                        <div class="user-avatar">${initials}</div>
                        <div class="user-info">
                            <span class="user-name">${user.name}</span>
                            <span class="user-email">${user.email}</span>
                        </div>
                    </div>
                    <span class="post-id">Post #${post.id}</span>
                </div>
                <div class="post-content">
                    <h3 class="post-title">${escapeHtml(post.title)}</h3>
                    <p class="post-body">${escapeHtml(post.body)}</p>
                </div>
                <div class="post-actions">
                    <div class="action-buttons">
                        <button class="action-btn edit" onclick="openEditModal(${post.id})">
                            ✏️ Editar
                        </button>
                        <button class="action-btn delete" onclick="deletePost(${post.id})">
                            🗑️ Eliminar
                        </button>
                    </div>
                    <button class="comments-btn" onclick="openComments(${post.id})">
                        💬 Ver Comentarios
                    </button>
                </div>
            </article>
        `;
    }).join('');
}

// Escapar HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Actividad API
function setActivity(status, text) {
    const activity = document.getElementById('api-activity');
    const activityText = document.getElementById('activity-text');

    activity.className = 'api-activity ' + status;
    activityText.textContent = text;
}

// Log de peticiones
function logRequest(method, url, status, time) {
    const logEntries = document.getElementById('log-entries');
    const now = new Date();
    const timeStr = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const entry = document.createElement('div');
    entry.className = 'log-entry ' + method.toLowerCase();
    entry.innerHTML = `
        <span class="log-time">${timeStr}</span>
        <span class="log-method">${method}</span>
        <span class="log-url">${url}</span>
        <span class="log-status">${status}</span>
        ${time ? `<span>(${time}ms)</span>` : ''}
    `;

    // Remover mensaje inicial si existe
    const initialMsg = logEntries.querySelector('.info');
    if (initialMsg && initialMsg.textContent.includes('aparecer')) {
        initialMsg.remove();
    }

    // Agregar al principio
    logEntries.insertBefore(entry, logEntries.firstChild);

    // Mantener solo los últimos 20 logs
    while (logEntries.children.length > 20) {
        logEntries.removeChild(logEntries.lastChild);
    }
}

// ========================================
// Modal de Crear/Editar Post
// ========================================

function openCreateModal() {
    isEditing = false;
    document.getElementById('modal-title').textContent = 'Crear Nuevo Post';
    document.getElementById('modal-submit').textContent = 'Crear Post';
    document.getElementById('edit-post-id').value = '';
    document.getElementById('post-title').value = '';
    document.getElementById('post-body').value = '';
    document.getElementById('post-user').value = '1';

    updateModalCode();
    document.getElementById('post-modal').classList.add('active');
}

function openEditModal(postId) {
    const post = postsData.find(p => p.id === postId);
    if (!post) return;

    isEditing = true;
    document.getElementById('modal-title').textContent = 'Editar Post #' + postId;
    document.getElementById('modal-submit').textContent = 'Guardar Cambios';
    document.getElementById('edit-post-id').value = postId;
    document.getElementById('post-title').value = post.title;
    document.getElementById('post-body').value = post.body;
    document.getElementById('post-user').value = post.userId;

    updateModalCode();
    document.getElementById('post-modal').classList.add('active');
}

function closeModal() {
    document.getElementById('post-modal').classList.remove('active');
}

function updateModalCode() {
    const codePreview = document.getElementById('modal-code-preview');
    const postId = document.getElementById('edit-post-id').value;
    const title = document.getElementById('post-title').value || 'Título del post';
    const body = document.getElementById('post-body').value || 'Contenido del post';
    const userId = document.getElementById('post-user').value;

    if (isEditing) {
        codePreview.textContent = `fetch('${BASE_URL}/posts/${postId}', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        id: ${postId},
        title: "${title.substring(0, 30)}...",
        body: "${body.substring(0, 30)}...",
        userId: ${userId}
    })
})`;
    } else {
        codePreview.textContent = `fetch('${BASE_URL}/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        title: "${title.substring(0, 30)}...",
        body: "${body.substring(0, 30)}...",
        userId: ${userId}
    })
})`;
    }
}

// Actualizar código al escribir
document.addEventListener('DOMContentLoaded', () => {
    ['post-title', 'post-body', 'post-user'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('input', updateModalCode);
        }
    });
});

// Enviar post (crear o editar)
async function submitPost() {
    const postId = document.getElementById('edit-post-id').value;
    const title = document.getElementById('post-title').value;
    const body = document.getElementById('post-body').value;
    const userId = parseInt(document.getElementById('post-user').value);

    if (!title || !body) {
        alert('Por favor completa todos los campos');
        return;
    }

    const method = isEditing ? 'PUT' : 'POST';
    const url = isEditing ? `/posts/${postId}` : '/posts';

    setActivity('loading', `${method} ${url}`);

    try {
        const startTime = performance.now();
        const response = await fetch(BASE_URL + url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id: isEditing ? parseInt(postId) : undefined,
                title: title,
                body: body,
                userId: userId
            })
        });
        const endTime = performance.now();
        const time = Math.round(endTime - startTime);

        const data = await response.json();

        logRequest(method, url, response.status, time);

        if (isEditing) {
            // Actualizar post en la lista
            const index = postsData.findIndex(p => p.id === parseInt(postId));
            if (index !== -1) {
                postsData[index] = { ...postsData[index], title, body, userId };
            }
            setActivity('success', `Post #${postId} actualizado`);
        } else {
            // Agregar nuevo post al inicio
            const newPost = {
                id: data.id || postsData.length + 1,
                title: title,
                body: body,
                userId: userId
            };
            postsData.unshift(newPost);
            setActivity('success', `Nuevo post creado (ID: ${newPost.id})`);
        }

        renderPosts();
        closeModal();

        // Resaltar el post nuevo/editado
        setTimeout(() => {
            const postCard = document.querySelector(`[data-post-id="${isEditing ? postId : postsData[0].id}"]`);
            if (postCard) {
                postCard.classList.add('new-post');
                postCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }, 100);

    } catch (error) {
        setActivity('error', 'Error: ' + error.message);
        logRequest(method, url, 'Error', 0);
    }
}

// Eliminar post
async function deletePost(postId) {
    if (!confirm(`¿Estás seguro de eliminar el Post #${postId}?`)) {
        return;
    }

    setActivity('loading', `DELETE /posts/${postId}`);

    try {
        const startTime = performance.now();
        const response = await fetch(`${BASE_URL}/posts/${postId}`, {
            method: 'DELETE'
        });
        const endTime = performance.now();
        const time = Math.round(endTime - startTime);

        logRequest('DELETE', `/posts/${postId}`, response.status, time);

        // Remover de la lista
        postsData = postsData.filter(p => p.id !== postId);

        // Animación de eliminación
        const postCard = document.querySelector(`[data-post-id="${postId}"]`);
        if (postCard) {
            postCard.style.transition = 'all 0.3s ease';
            postCard.style.opacity = '0';
            postCard.style.transform = 'translateX(-100px)';
            setTimeout(() => {
                renderPosts();
            }, 300);
        }

        setActivity('success', `Post #${postId} eliminado`);

    } catch (error) {
        setActivity('error', 'Error: ' + error.message);
        logRequest('DELETE', `/posts/${postId}`, 'Error', 0);
    }
}

// ========================================
// Modal de Comentarios
// ========================================

async function openComments(postId) {
    const commentsList = document.getElementById('comments-list');
    document.getElementById('comment-post-id').value = postId;

    // Mostrar loading
    commentsList.innerHTML = `
        <div class="loading-comments">
            <div class="spinner"></div>
            <p>Cargando comentarios...</p>
        </div>
    `;

    document.getElementById('comments-modal').classList.add('active');

    setActivity('loading', `GET /posts/${postId}/comments`);

    try {
        const startTime = performance.now();
        const response = await fetch(`${BASE_URL}/posts/${postId}/comments`);
        const endTime = performance.now();
        const time = Math.round(endTime - startTime);

        const comments = await response.json();

        logRequest('GET', `/posts/${postId}/comments`, response.status, time);
        setActivity('success', `${comments.length} comentarios cargados`);

        if (comments.length === 0) {
            commentsList.innerHTML = `
                <div class="no-comments">
                    <p>💭 No hay comentarios aún</p>
                    <p>¡Sé el primero en comentar!</p>
                </div>
            `;
        } else {
            commentsList.innerHTML = comments.map(comment => `
                <div class="comment-card">
                    <div class="comment-header">
                        <span class="comment-name">${escapeHtml(comment.name)}</span>
                        <span class="comment-email">${escapeHtml(comment.email)}</span>
                    </div>
                    <p class="comment-body">${escapeHtml(comment.body)}</p>
                </div>
            `).join('');
        }

    } catch (error) {
        commentsList.innerHTML = `<p style="color: var(--delete-color);">Error: ${error.message}</p>`;
        setActivity('error', 'Error al cargar comentarios');
    }
}

function closeCommentsModal() {
    document.getElementById('comments-modal').classList.remove('active');
}

// Agregar comentario
async function addComment() {
    const postId = document.getElementById('comment-post-id').value;
    const name = document.getElementById('comment-name').value;
    const email = document.getElementById('comment-email').value;
    const body = document.getElementById('comment-body').value;

    if (!name || !email || !body) {
        alert('Por favor completa todos los campos');
        return;
    }

    setActivity('loading', 'POST /comments');

    try {
        const startTime = performance.now();
        const response = await fetch(`${BASE_URL}/comments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                postId: parseInt(postId),
                name: name,
                email: email,
                body: body
            })
        });
        const endTime = performance.now();
        const time = Math.round(endTime - startTime);

        const newComment = await response.json();

        logRequest('POST', '/comments', response.status, time);
        setActivity('success', 'Comentario agregado');

        // Agregar el comentario al DOM
        const commentsList = document.getElementById('comments-list');
        const noComments = commentsList.querySelector('.no-comments');
        if (noComments) {
            noComments.remove();
        }

        const commentHtml = `
            <div class="comment-card" style="animation: slideIn 0.4s ease-out; border-left-color: var(--secondary-color);">
                <div class="comment-header">
                    <span class="comment-name">${escapeHtml(name)}</span>
                    <span class="comment-email">${escapeHtml(email)}</span>
                </div>
                <p class="comment-body">${escapeHtml(body)}</p>
            </div>
        `;
        commentsList.insertAdjacentHTML('afterbegin', commentHtml);

        // Limpiar formulario
        document.getElementById('comment-name').value = '';
        document.getElementById('comment-email').value = '';
        document.getElementById('comment-body').value = '';

    } catch (error) {
        setActivity('error', 'Error: ' + error.message);
        logRequest('POST', '/comments', 'Error', 0);
    }
}

// Cerrar modales con Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
        closeCommentsModal();
    }
});

// Cerrar modales haciendo clic fuera
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
        closeModal();
        closeCommentsModal();
    }
});
