
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

async function test() {
    const userId = 1; // Assuming user 1 exists (the admin or a test user)
    const baseUrl = 'http://localhost:5000/api';

    console.log('--- Testing Monthly Reset Logic ---');

    // 1. Get current budget
    let res = await fetch(`${baseUrl}/budget/${userId}`);
    let data = await res.json();
    console.log('Current Budget:', data);

    // 2. Set budget
    res = await fetch(`${baseUrl}/budget`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, amount: 5000 })
    });
    data = await res.json();
    console.log('Set Budget Result:', data);

    // 3. Get expenses
    res = await fetch(`${baseUrl}/expenses/${userId}`);
    let expenses = await res.json();
    console.log('Expenses Count (Current Month):', expenses.length);

    // 4. Add expense
    res = await fetch(`${baseUrl}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            userId,
            amount: 100,
            category: 'Food',
            date: new Date().toISOString().split('T')[0]
        })
    });
    data = await res.json();
    console.log('Add Expense Result:', data);

    // 5. Verify prediction
    res = await fetch(`${baseUrl}/prediction/${userId}`);
    data = await res.json();
    console.log('Prediction:', data);

    // 6. Test Reset
    res = await fetch(`${baseUrl}/reset/${userId}`, { method: 'POST' });
    data = await res.json();
    console.log('Reset Result:', data);

    // 7. Verify after reset
    res = await fetch(`${baseUrl}/budget/${userId}`);
    data = await res.json();
    console.log('Budget After Reset:', data);

    res = await fetch(`${baseUrl}/expenses/${userId}`);
    expenses = await res.json();
    console.log('Expenses Count After Reset:', expenses.length);
}

test();
