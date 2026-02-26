let salesPage = 1;

async function fetchSales(page = 1) {
    const tbody = document.getElementById('sales-table-body');
    try {
        const res = await fetch(`http://localhost:5000/api/sales?page=${page}&limit=50`);
        const result = await res.json();

        if (page === 1) tbody.innerHTML = '';
        
        result.data.forEach(s => {
            tbody.innerHTML += `
                <tr>
                    <td><strong>${s.order_id}</strong></td>
                    <td>${new Date(s.order_date).toLocaleDateString()}</td>
                    <td>${s.customer_name || 'Unknown'}</td>
                    <td>${s.product_name || 'Product Deleted'}</td>
                    <td class="text-end text-success fw-bold">$${parseFloat(s.sales_amount).toFixed(2)}</td>
                </tr>`;
        });

        //more button
        const oldBtn = document.getElementById('loadMoreRow');
        if (oldBtn) oldBtn.remove();
        
        if (page < result.pagination.pages) {
            const row = document.createElement('tr');
            row.id = 'loadMoreRow';
            row.innerHTML = `<td colspan="5" class="text-center"><button class="btn btn-primary btn-sm my-3" onclick="fetchSales(${page + 1})">Load More Data</button></td>`;
            tbody.appendChild(row);
        }
    } catch (err) { console.error(err); }
}
document.addEventListener('DOMContentLoaded', () => fetchSales(1));