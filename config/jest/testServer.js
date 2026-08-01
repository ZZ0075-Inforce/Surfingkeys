const { spawn } = require('child_process');

export const setupTestServer = async () => {
    // Windows 上 npm 是 npm.cmd，spawn 不透過 shell 找不到它（ENOENT）
    spawn('npm', [
        'run',
        'build:testdata'
    ], { shell: true });
};

export const teardownTestServer = async () => {
};
