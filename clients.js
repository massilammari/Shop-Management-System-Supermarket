async function fetchClients(page = 1) {
    const tbody = document.getElementById('clients-table-body');
    try {
        const res = await fetch(`http://localhost:5000/api/clients?page=${page}&limit=50`);
        const result = await res.json();
        
        if (!tbody) return;
        if (page === 1) {
            while (tbody.firstChild) tbody.removeChild(tbody.firstChild);
        }

        result.data.forEach(c => {
            const tr = document.createElement('tr');

            const tdId = document.createElement('td');
            tdId.textContent = c.id || '';

            const tdName = document.createElement('td');
            tdName.textContent = c.customer_name || '';

            const tdSegment = document.createElement('td');
            tdSegment.textContent = c.segment || '';

            const tdRegion = document.createElement('td');
            tdRegion.textContent = c.region || '';

            tr.appendChild(tdId);
            tr.appendChild(tdName);
            tr.appendChild(tdSegment);
            tr.appendChild(tdRegion);

            tbody.appendChild(tr);
        });
    } catch (err) { console.error(err); }
}
document.addEventListener('DOMContentLoaded', () => fetchClients(1));