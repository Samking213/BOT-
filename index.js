const { spawn } = require("child_process");
const axios = require("axios");
const logger = require("./utils/log");
const fs = require("fs");

///////////////////////////////////////////////////////////
//========= Create website for dashboard/uptime =========//
///////////////////////////////////////////////////////////

const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 8080;

// Serve the index.html file
app.get('/', function (req, res) {
    res.sendFile(path.join(__dirname, '/index.html'));
});

// Start the server and add error handling
app.listen(port, () => {
    logger(`Server is running on port ${port}...`, "[ MirryKal ]");
}).on('error', (err) => {
    if (err.code === 'EACCES') {
        logger(`Permission denied. Cannot bind to port ${port}.`, "[ MirryKal ]");
    } else {
        logger(`Server error: ${err.message}`, "[ Rudra ]");
    }
});

/////////////////////////////////////////////////////////
//========= Start bot with auto-restart on crash =======//
/////////////////////////////////////////////////////////

// Initialize restart counter
global.countRestart = global.countRestart || 0;
const MAX_RESTARTS = 10; // Increased from 5 to 10
const RESTART_DELAY = 5000; // 5 seconds delay between restarts

function startBot(message) {
    if (message) logger(message, "[ MirryKal ]");

    // Check if rudra.js exists
    if (!fs.existsSync('./rudra.js')) {
        logger("rudra.js not found!", "[ ERROR ]");
        process.exit(1);
    }

    const child = spawn("node", ["--trace-warnings", "--async-stack-traces", "rudra.js"], {
        cwd: __dirname,
        stdio: "inherit",
        shell: true,
        env: {
            ...process.env,
            NODE_OPTIONS: "--max-old-space-size=512" // Memory limit to prevent leaks
        }
    });

    child.on("close", (codeExit) => {
        if (codeExit !== 0 && global.countRestart < MAX_RESTARTS) {
            global.countRestart++;
            logger(`Bot exited with code ${codeExit}. Restarting in ${RESTART_DELAY/1000}s... (${global.countRestart}/${MAX_RESTARTS})`, "[ Rudra ]");
            
            // Delay before restarting to prevent rapid restarts
            setTimeout(() => {
                startBot();
            }, RESTART_DELAY);
            
        } else if (codeExit === 0) {
            logger(`Bot stopped normally.`, "[ Rudra ]");
        } else {
            logger(`Bot stopped after ${global.countRestart} restarts.`, "[ Rudra ]");
        }
    });

    child.on("error", (error) => {
        logger(`An error occurred: ${JSON.stringify(error)}`, "[ Rudra ]");
        
        // Try to restart on error
        if (global.countRestart < MAX_RESTARTS) {
            global.countRestart++;
            logger(`Restarting due to error... (${global.countRestart}/${MAX_RESTARTS})`, "[ Rudra ]");
            setTimeout(() => {
                startBot();
            }, RESTART_DELAY);
        }
    });

    child.on("exit", (code) => {
        logger(`Bot process exited with code: ${code}`, "[ Rudra ]");
    });
    
    // Log child process ID
    logger(`Bot PID: ${child.pid}`, "[ Process ]");
}

////////////////////////////////////////////////
//========= Check update from GitHub =========//
////////////////////////////////////////////////

async function checkForUpdates() {
    try {
        const response = await axios.get("https://raw.githubusercontent.com/priyanshu192/bot/main/package.json", {
            timeout: 5000 // 5 second timeout
        });
        
        logger(response.data.name, "[ Rudra ]");
        logger(`Version: ${response.data.version}`, "[ Rudra ]");
        logger(response.data.description, "[ Rudra ]");
        
        // Check local package.json for version comparison
        if (fs.existsSync('./package.json')) {
            const localPackage = JSON.parse(fs.readFileSync('./package.json', 'utf8'));
            if (localPackage.version !== response.data.version) {
                logger(`New version available: ${response.data.version} (Current: ${localPackage.version})`, "[ Update Available ]");
            }
        }
    } catch (err) {
        logger(`Failed to fetch update info: ${err.message}`, "[ Rudra ]");
    }
}

// Check for updates (non-blocking)
checkForUpdates();

////////////////////////////////////////////////
//========= Graceful Shutdown Handler ========//
////////////////////////////////////////////////

process.on('SIGINT', () => {
    logger('Received SIGINT. Shutting down gracefully...', "[ Shutdown ]");
    process.exit(0);
});

process.on('SIGTERM', () => {
    logger('Received SIGTERM. Shutting down gracefully...', "[ Shutdown ]");
    process.exit(0);
});

process.on('uncaughtException', (err) => {
    logger(`Uncaught Exception: ${err.message}`, "[ Error ]");
    // Don't exit immediately, let the bot restart via the main process
});

process.on('unhandledRejection', (err) => {
    logger(`Unhandled Rejection: ${err.message}`, "[ Error ]");
    // Don't exit immediately, let the bot restart via the main process
});

// Start the bot with biar-fca support message
logger("Starting Rudra Bot with biar-fca support...", "[ Initializing ]");
startBot();