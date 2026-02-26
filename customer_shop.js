let currentPage = 1;

async function fetchShopProducts(page = 1) {
    currentPage = page;
    const grid = document.getElementById('products-shop-grid');
    
    try {
        const res = await fetch(`http://localhost:5000/api/products?page=${page}&limit=12`);
        const result = await res.json();
        
        grid.innerHTML = '';

        // products with stock > 0 only
        const availableProducts = result.data.filter(p => p.stock_quantity > 0);

        if (availableProducts.length === 0) {
            grid.innerHTML = '<div class="col-12 text-center"><h3>No products available right now.</h3></div>';
            return;
        }

        availableProducts.forEach(p => {
            grid.innerHTML += `
                <div class="col-md-4 col-lg-3">
                    <div class="card h-100 shadow-sm border-0 position-relative">
                        <img src="https://picsum.photos/seed/${p.id}/300/200" class="card-img-top" alt="product">
                        <div class="card-body d-flex flex-column">
                            <h6 class="text-primary small fw-bold">${p.category}</h6>
                            <h5 class="card-title h6 fw-bold">${p.product_name}</h5>
                            <p class="text-muted small">In Stock: <span class="badge bg-success-subtle text-success">${p.stock_quantity}</span></p>
                            <div class="mt-auto d-flex justify-content-between align-items-center">
                                <span class="h5 mb-0 fw-bold text-dark">$${parseFloat(p.unit_price).toFixed(2)}</span>
                                <button class="btn btn-primary btn-sm px-3" onclick="buyNow('${p.id}', '${p.product_name}')">
                                    Buy Now
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });

        renderPagination(result.pagination.pages);

    } catch (err) {
        console.error("Error loading shop:", err);
        grid.innerHTML = '<p class="text-danger text-center">Error connecting to server.</p>';
    }
}

function buyNow(id, name) {
    const qtyCell = document.getElementById(`qty-${id}`);
    
    if (!qtyCell) return;

    let currentQty = parseInt(qtyCell.textContent) || 0;
    if (currentQty <= 0) {
        alert(`Sorry, ${name} is out of stock.`);
        return;
    }
    qtyCell.textContent = currentQty - 1;

    alert(`Order placed for: ${name}\nQuantity updated!`);
}

function renderPagination(totalPages) {
    const wrapper = document.getElementById('pagination-wrapper');
    wrapper.innerHTML = '';
    
    if (currentPage > 1) {
        wrapper.innerHTML += `<li class="page-item"><a class="page-link" href="#" onclick="fetchShopProducts(${currentPage - 1})">Previous</a></li>`;
    }

    for (let i = 1; i <= Math.min(totalPages, 20); i++) {
        wrapper.innerHTML += `
            <li class="page-item ${i === currentPage ? 'active' : ''}">
                <a class="page-link" href="#" onclick="fetchShopProducts(${i})">${i}</a>
            </li>`;
    }

    if (currentPage < totalPages) {
        wrapper.innerHTML += `<li class="page-item"><a class="page-link" href="#" onclick="fetchShopProducts(${currentPage + 1})">Next</a></li>`;
    }
}

document.addEventListener('DOMContentLoaded', () => fetchShopProducts(1));