const express = require('express');
const { spawn, exec } = require('child_process');
const path = require('path');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Project Configuration
const projects = [
    {
        id: 'ni',
        name: 'مستقبلي ذكي (NI)',
        path: path.join(__dirname, 'NI'),
        type: 'static',
        url: 'http://localhost:3000/NI/NI.HTML', // Served statically by this server
        status: 'online', // Static sites are always "online" if this server is running
        process: null
    },
    {
        id: 'btec',
        name: 'بوابة BTEC',
        path: path.join(__dirname, '.'),
        type: 'static',
        url: 'http://localhost:3000/btec_guide.html',
        status: 'online',
        process: null
    },
    {
        id: 'ai_checker',
        name: 'كاشف الذكاء الاصطناعي',
        path: path.join(__dirname, 'ai_plagiarism_checker'),
        type: 'node',
        command: 'npm',
        args: ['run', 'dev'],
        url: 'http://localhost:5174', // Vite typically increments
        status: 'offline',
        process: null
    },
    {
        id: 'image_platform',
        name: 'منصة الصور',
        path: path.join(__dirname, 'image_platform_complete'),
        type: 'node',
        command: 'npm',
        args: ['run', 'dev'],
        url: 'http://localhost:5175', // Vite typically increments
        status: 'offline',
        process: null
    }
];

// Helper to kill process tree (simplified for Windows)
const killProcess = (pid) => {
    try {
        exec(`taskkill /pid ${pid} /T /F`);
    } catch (e) {
        console.error('Error killing process:', e);
    }
};

// API routes MUST be defined before express.static

// API: Get all projects
app.get('/api/projects', (req, res) => {
    const projectList = projects.map(p => ({
        id: p.id,
        name: p.name,
        type: p.type,
        url: p.url,
        status: p.status
    }));
    res.json(projectList);
});

// API: Start a project
app.post('/api/start/:id', (req, res) => {
    const projectId = req.params.id;
    const project = projects.find(p => p.id === projectId);

    if (!project) {
        return res.status(404).json({ error: 'Project not found' });
    }

    if (project.status === 'online') {
        return res.json({ message: 'Project already running', url: project.url });
    }

    if (project.type === 'static') {
        return res.json({ message: 'Static project is always ready', url: project.url });
    }

    console.log(`Starting ${project.name}...`);

    // Spawn the process
    const child = spawn('npm.cmd', ['run', 'dev'], {
        cwd: project.path,
        shell: true,
        stdio: 'pipe'
    });

    project.process = child;
    project.status = 'starting';

    setTimeout(() => {
        project.status = 'online';
    }, 5000);

    child.stdout.on('data', (data) => {
        console.log(`[${project.name}] ${data}`);
    });

    child.stderr.on('data', (data) => {
        console.error(`[${project.name} ERR] ${data}`);
    });

    child.on('close', (code) => {
        console.log(`[${project.name}] exited with code ${code}`);
        project.status = 'offline';
        project.process = null;
    });

    res.json({ message: 'Project starting...', url: project.url });
});

// API: Stop a project
app.post('/api/stop/:id', (req, res) => {
    const projectId = req.params.id;
    const project = projects.find(p => p.id === projectId);

    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (project.type === 'static') return res.status(400).json({ error: 'Cannot stop static project' });

    if (project.process) {
        killProcess(project.process.pid);
        project.status = 'offline';
        project.process = null;
    } else {
        project.status = 'offline';
    }

    res.json({ message: 'Project stopped' });
});

// Serve static files AFTER API routes
app.use(express.static(path.join(__dirname, '.')));

const server = app.listen(PORT, () => {
    console.log(`Manager server running at http://localhost:${PORT}`);
});

server.on('error', (e) => {
    if (e.code === 'EADDRINUSE') {
        console.log(`Port ${PORT} is busy, trying ${PORT + 1}...`);
        app.listen(PORT + 1, () => {
            console.log(`Manager server running at http://localhost:${PORT + 1}`);
        });
    } else {
        console.error(e);
    }
});
