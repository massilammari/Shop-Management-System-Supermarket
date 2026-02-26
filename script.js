// Global filter dates
let filterFromDate = null;
let filterToDate = null;

function applyDateFilter() {
    const fromDate = document.getElementById('fromDate').value;
    const toDate = document.getElementById('toDate').value;
    
    if (fromDate && toDate) {
        filterFromDate = fromDate;
        filterToDate = toDate;
        loadDashboardData();
    } else {
        alert('Please select both From Date and To Date');
    }
}

async function loadDashboardData() {
    try {
        console.log('Loading dashboard data...');

        let url = 'http://localhost:5000/api/dashboard-stats';
        if (filterFromDate && filterToDate) {
            url += `?fromDate=${filterFromDate}&toDate=${filterToDate}`;
        }

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        const data = await response.json();
        console.log('Dashboard data received:', data);

        if (!data || !data.recentSales) {
            console.error('No sales data returned from API');
            return;
        }

        const monthlyProfitElement = document.getElementById('monthly-profit');
        const bestClientElement = document.getElementById('best-client');
        const bestProductElement = document.getElementById('best-product');
        const tableBody = document.getElementById('sales-table-body');

        if (monthlyProfitElement) {
            const profit = data.totalProfit || 0;
            monthlyProfitElement.innerText = `$${parseFloat(profit).toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
        }

        if (bestClientElement) {
            bestClientElement.innerText = data.bestClient || 'N/A';
        }

        if (bestProductElement) {
            bestProductElement.innerText = data.topProduct || 'N/A';
        }

        const recentSales = Array.isArray(data.recentSales) ? data.recentSales : [];
        if (!tableBody) return;
        
        while (tableBody.firstChild) tableBody.removeChild(tableBody.firstChild);

        if (recentSales.length === 0) {
            tableBody.innerHTML = "<tr><td colspan='5' class='text-center p-4'>No recent sales.</td></tr>";
        } else {
            recentSales.forEach(sale => {
                const tr = document.createElement('tr');

                const tdOrder = document.createElement('td');
                const strong = document.createElement('strong');
                strong.textContent = sale.order_id || 'N/A';
                tdOrder.appendChild(strong);

                const tdDate = document.createElement('td');
                let orderDate = 'N/A';
                if (sale.order_date) {
                    const parsed = new Date(sale.order_date);
                    if (!isNaN(parsed.getTime())) {
                        // التعديل هنا: استخدام 'en-GB' لضمان تنسيق Day/Month/Year
                        orderDate = parsed.toLocaleDateString('en-GB'); 
                    } else {
                        orderDate = String(sale.order_date).split('T')[0] || sale.order_date;
                    }
                }
                tdDate.textContent = orderDate;

                const tdClient = document.createElement('td');
                tdClient.textContent = sale.customer_name || sale.customer_id || 'Unknown';

                const tdProduct = document.createElement('td');
                tdProduct.textContent = sale.product_name || sale.product_id || 'Unknown';

                const tdAmount = document.createElement('td');
                tdAmount.className = 'text-end px-4 text-success fw-bold';
                const amount = parseFloat(sale.sales_amount) || 0;
                tdAmount.textContent = `$${amount.toFixed(2)}`;

                tr.appendChild(tdOrder);
                tr.appendChild(tdDate);
                tr.appendChild(tdClient);
                tr.appendChild(tdProduct);
                tr.appendChild(tdAmount);

                tableBody.appendChild(tr);
            });
        }

        console.log('Dashboard loaded successfully');

    } catch (error) {
        console.error("Error loading dashboard:", error);
        const tableBody = document.getElementById('sales-table-body');
        if (tableBody) {
            tableBody.innerHTML = `<tr><td colspan="5" class="text-center text-danger p-4">Error loading data: ${error.message}</td></tr>`;
        }
    }
}

loadDashboardData();