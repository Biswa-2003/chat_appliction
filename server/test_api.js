async function runTests() {
    try {
        const uname = 'testuser_' + Date.now();
        const email = uname + '@example.com';

        console.log('--- Register ---');
        const regRes = await fetch('http://localhost:5000/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: uname, email, password: 'password123' })
        });
        console.log('Status:', regRes.status);
        console.log('Body:', await regRes.json());

        console.log('\n--- Login ---');
        const loginRes = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password: 'password123' })
        });
        console.log('Status:', loginRes.status);
        const loginData = await loginRes.json();
        console.log('Body:', loginData);

        if (loginData.token) {
            console.log('\n--- Get Me ---');
            const meRes = await fetch('http://localhost:5000/api/auth/me', {
                headers: { 'Authorization': 'Bearer ' + loginData.token }
            });
            console.log('Status:', meRes.status);
            console.log('Body:', await meRes.json());
        }
    } catch (err) {
        console.error('Test failed:', err);
    }
}
runTests();
