import pg from 'pg';
import fs from 'fs';
import { execSync } from 'child_process';

const passwords = ['postgres', '', 'password', 'root', 'admin', '123456', '1234', 'ecosphere', 'admin123', 'root123', 'harshiddh09'];
const hosts = ['127.0.0.1', 'localhost'];

async function checkPassword(password, host) {
  // Connect to 'template1' which is guaranteed to exist on ALL postgres installations
  const url = `postgres://postgres${password ? ':' + password : ''}@${host}:5432/template1`;
  const pool = new pg.Pool({ connectionString: url });
  try {
    await pool.query('SELECT 1');
    return { url, password, host };
  } catch (err) {
    return null;
  } finally {
    await pool.end();
  }
}

async function run() {
  console.log('1. Freeing port 3000...');
  try {
    const output = execSync('netstat -ano | findstr :3000').toString();
    const lines = output.trim().split('\n');
    for (const line of lines) {
      if (line.includes('LISTENING')) {
        const parts = line.trim().split(/\s+/);
        const pid = parts[parts.length - 1];
        console.log(`   Killing process ${pid} holding port 3000...`);
        execSync(`taskkill /PID ${pid} /F`, { stdio: 'ignore' });
      }
    }
  } catch(e) { }
  console.log('   Port 3000 is free.');

  console.log('\n2. Testing PostgreSQL passwords and hosts (127.0.0.1 vs localhost)...');
  let validCreds = null;
  
  // Test both 127.0.0.1 (IPv4) and localhost (IPv6)
  for (const host of hosts) {
    for (const pass of passwords) {
      validCreds = await checkPassword(pass, host);
      if (validCreds) {
        console.log(`   Success! Valid connection found using host: ${host}`);
        break;
      }
    }
    if (validCreds) break;
  }

  if (!validCreds) {
    console.error('\n   ERROR: Could not connect to PostgreSQL. Is the PostgreSQL service running on port 5432?');
    process.exit(1);
  }

  console.log('\n3. Ensuring "ecosphere" database exists...');
  const templatePool = new pg.Pool({ connectionString: validCreds.url });
  try {
    const res = await templatePool.query("SELECT datname FROM pg_database WHERE datname = 'ecosphere'");
    if (res.rowCount === 0) {
      console.log('   "ecosphere" database not found. Creating it now...');
      await templatePool.query('CREATE DATABASE ecosphere');
      console.log('   Database "ecosphere" created successfully.');
    } else {
      console.log('   "ecosphere" database already exists.');
    }
  } catch(e) {
    console.error('   Error checking/creating database:', e.message);
  } finally {
    await templatePool.end();
  }

  const ecosphereUrl = `postgres://postgres${validCreds.password ? ':' + validCreds.password : ''}@${validCreds.host}:5432/ecosphere`;
  const envContent = `PORT=3000\nDATABASE_URL=${ecosphereUrl}\nJWT_SECRET=super_secret\nNODE_ENV=development\n`;
  fs.writeFileSync('.env', envContent);
  console.log('\n4. Updated backend/.env automatically.');

  console.log('\n5. Running migrations...');
  execSync('npm run migrate', { stdio: 'inherit' });

  console.log('\n6. Running seeds...');
  execSync('npm run seed', { stdio: 'inherit' });

  console.log('\nSetup fully completed automatically! You can safely close this window.');
}

run();
