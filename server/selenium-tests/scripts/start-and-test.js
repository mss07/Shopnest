const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting ShopNest application and running tests...\n');

// Start backend server
const serverProcess = spawn('npm', ['start'], {
  cwd: path.join(__dirname, '../../'),
  stdio: 'pipe'
});

// Start frontend client
const clientProcess = spawn('npm', ['start'], {
  cwd: path.join(__dirname, '../../../client'),
  stdio: 'pipe'
});

// Wait for servers to start
setTimeout(() => {
  console.log('⏳ Waiting for servers to start...\n');
  
  // Run tests after 10 seconds
  setTimeout(() => {
    console.log('🧪 Starting Selenium tests...\n');
    
    const testProcess = spawn('npm', ['test'], {
      cwd: __dirname + '/..',
      stdio: 'inherit'
    });
    
    testProcess.on('close', (code) => {
      console.log(`\n✅ Tests completed with code ${code}`);
      
      // Clean up processes
      serverProcess.kill();
      clientProcess.kill();
      process.exit(code);
    });
    
  }, 10000);
}, 2000);

// Handle cleanup on exit
process.on('SIGINT', () => {
  console.log('\n🛑 Cleaning up processes...');
  serverProcess.kill();
  clientProcess.kill();
  process.exit(0);
});