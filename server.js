const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'posts.json');

const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
    // Enable CORS manually
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    // Helper to send JSON response
    const sendJSON = (statusCode, data) => {
        res.writeHead(statusCode, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(data));
    };

    // Helper to read request body
    const readBody = (callback) => {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                callback(JSON.parse(body));
            } catch (e) {
                sendJSON(400, { message: 'Invalid JSON' });
            }
        });
    };

    const url = new URL(req.url, `http://${req.headers.host}`);
    const pathname = url.pathname;

    // API Routes
    if (pathname === '/api/posts') {
        if (req.method === 'GET') {
            fs.readFile(DATA_FILE, 'utf8', (err, data) => {
                if (err) {
                    if (err.code === 'ENOENT') return sendJSON(200, []);
                    return sendJSON(500, { message: 'Internal Server Error' });
                }
                try {
                    sendJSON(200, JSON.parse(data));
                } catch (e) {
                    sendJSON(200, []);
                }
            });
            return;
        }

        if (req.method === 'POST') {
            readBody((newPost) => {
                try {
                    let posts = [];
                    try {
                        const fileContent = fs.readFileSync(DATA_FILE, 'utf8');
                        posts = JSON.parse(fileContent);
                    } catch (e) {
                        // If file missing or invalid, start fresh
                        posts = [];
                    }

                    posts.unshift(newPost);
                    fs.writeFileSync(DATA_FILE, JSON.stringify(posts, null, 2));
                    sendJSON(201, { message: 'Post saved', post: newPost });
                } catch (err) {
                    sendJSON(500, { message: 'Failed to write data: ' + err.message });
                }
            });
            return;
        }
    }

    // Handle DELETE /api/posts/:id
    if (pathname.startsWith('/api/posts/') && req.method === 'DELETE') {
        const id = parseInt(pathname.split('/').pop());
        const posts = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '[]');
        const newPosts = posts.filter(p => p.id !== id);

        if (posts.length === newPosts.length) {
            return sendJSON(404, { message: 'Post not found' });
        }

        fs.writeFileSync(DATA_FILE, JSON.stringify(newPosts, null, 2));
        sendJSON(200, { message: 'Post deleted' });
        return;
    }

    // Static File Serving
    let filePath = fileName = pathname === '/' ? 'index.html' : pathname.substring(1);
    filePath = path.join(__dirname, filePath);

    const extname = path.extname(filePath);
    const contentType = MIME_TYPES[extname] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
        if (err) {
            if (err.code === 'ENOENT') {
                // 404 Page or simple message
                res.writeHead(404, { 'Content-Type': 'text/plain' });
                res.end('404 Not Found');
            } else {
                res.writeHead(500);
                res.end(`Server Error: ${err.code}`);
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
