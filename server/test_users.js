async function register(username, email, password) {
    try {
        const res = await fetch('http://localhost:5000/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });
        const data = await res.json();
        console.log(`Register ${username}:`, data);
    } catch (err) {
        console.error(`Error registering ${username}:`, err);
    }
}

async function run() {
    await register('biswajit', 'biswajit@gmail.com', '123456');
    await register('gf', 'gf@gmail.com', '123456');
}

run();
