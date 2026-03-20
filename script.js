let loanChartInstance = null;

document.getElementById('loan-form').addEventListener('submit', function(event) {
    event.preventDefault();

    const amount = parseFloat(document.getElementById('amount').value);
    const interest = parseFloat(document.getElementById('interest').value);
    const years = parseFloat(document.getElementById('years').value);

    if (isNaN(amount) || isNaN(interest) || isNaN(years) || amount <= 0 || interest <= 0 || years <= 0) {
        alert("Please enter valid positive numbers.");
        return;
    }

    const monthlyPayment = calculateMonthlyPayment(amount, interest, years);
    const totalPayments = monthlyPayment * years * 12;
    const totalInterest = totalPayments - amount;

    document.getElementById('monthly-payment').textContent =
        `Monthly Payment: $${monthlyPayment.toFixed(2)}`;

    document.getElementById('total-payment').textContent =
        `Total Payment: $${totalPayments.toFixed(2)}`;

    document.getElementById('total-interest').textContent =
        `Total Interest: $${totalInterest.toFixed(2)}`;

    const amortizationData = generateAmortizationTable(amount, interest, monthlyPayment);
    generateLoanChart(amortizationData);
});

function calculateMonthlyPayment(amount, interest, years) {
    const monthlyInterest = interest / 100 / 12;
    const numberOfPayments = years * 12;

    return (amount * monthlyInterest) /
        (1 - Math.pow(1 + monthlyInterest, -numberOfPayments));
}

function generateAmortizationTable(amount, interest, monthlyPayment) {
    const tableBody = document.querySelector('#amortization-table tbody');
    tableBody.innerHTML = '';

    let balance = amount;
    const monthlyInterestRate = interest / 100 / 12;
    const monthsToShow = 12;

    const amortizationData = [];

    for (let month = 1; month <= monthsToShow; month++) {
        const interestPayment = balance * monthlyInterestRate;
        const principalPayment = monthlyPayment - interestPayment;
        balance -= principalPayment;

        if (balance < 0) {
            balance = 0;
        }

        amortizationData.push({
            month: month,
            balance: balance,
            interest: interestPayment,
            principal: principalPayment
        });

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${month}</td>
            <td>$${monthlyPayment.toFixed(2)}</td>
            <td>$${interestPayment.toFixed(2)}</td>
            <td>$${principalPayment.toFixed(2)}</td>
            <td>$${balance.toFixed(2)}</td>
        `;
        tableBody.appendChild(row);
    }

    return amortizationData;
}

function generateLoanChart(amortizationData) {
    const labels = amortizationData.map(item => `Month ${item.month}`);
    const balances = amortizationData.map(item => item.balance.toFixed(2));

    const ctx = document.getElementById('loanChart').getContext('2d');

    if (loanChartInstance) {
        loanChartInstance.destroy();
    }

    loanChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Remaining Balance',
                data: balances,
                borderWidth: 3,
                tension: 0.3,
                fill: false
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: true
                }
            },
            scales: {
                y: {
                    beginAtZero: false
                }
            }
        }
    });
}