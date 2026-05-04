import { spawn } from 'child_process'

const PORT = 3000

function startServer() {
  console.log(`[dev-server] Starting Next.js dev server on port ${PORT}...`)
  
  const child = spawn('bun', ['run', 'dev'], {
    cwd: '/home/z/my-project',
    stdio: 'inherit',
    detached: false,
  })

  child.on('exit', (code) => {
    console.log(`[dev-server] Process exited with code ${code}, restarting in 3s...`)
    setTimeout(startServer, 3000)
  })

  child.on('error', (err) => {
    console.error(`[dev-server] Error: ${err.message}, restarting in 3s...`)
    setTimeout(startServer, 3000)
  })
}

startServer()
