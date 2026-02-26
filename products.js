// ─── Categories & Sub-categories map ───────────────────────────────────────
const CATEGORIES = {
  "Electronics":   ["Phones", "Laptops", "Tablets", "Accessories"],
  "Clothing":      ["Men", "Women", "Kids", "Sportswear"],
  "Food":          ["Beverages", "Snacks", "Dairy", "Bakery"],
  "Furniture":     ["Living Room", "Bedroom", "Office", "Outdoor"],
  "Other":         []
};

// ─── Build action buttons (shared helper) ────────────────────────────────────
function buildActionButtons(p) {
  const tdActions = document.createElement('td');
  tdActions.className = 'text-center';

  const editBtn = document.createElement('button');
  editBtn.className = 'btn btn-sm btn-outline-primary me-1';
  editBtn.textContent = 'Edit';
  editBtn.onclick = () => showEditModal(p);

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'btn btn-sm btn-outline-danger';
  deleteBtn.textContent = 'Delete';
  deleteBtn.onclick = () => deleteProduct(p.id);

  tdActions.appendChild(editBtn);
  tdActions.appendChild(deleteBtn);
  return tdActions;
}

// ─── Render table rows (shared by fetch + search) ───────────────────────────
function renderTable(products) {
  const tbody = document.getElementById('products-table-body');
  if (!tbody) return;
  while (tbody.firstChild) tbody.removeChild(tbody.firstChild);

  products.forEach(p => {
    const tr = document.createElement('tr');

    const tdId = document.createElement('td');
    const span = document.createElement('span');
    span.className = 'badge bg-secondary';
    span.textContent = p.id;
    tdId.appendChild(span);

    const tdCat = document.createElement('td');
    tdCat.textContent = p.category || '';

    const tdName = document.createElement('td');
    tdName.textContent = p.product_name || '';

    const tdPrice = document.createElement('td');
    tdPrice.className = 'fw-bold';
    const price = parseFloat(p.unit_price) || 0;
    tdPrice.textContent = `$${price.toFixed(2)}`;

    const tdQty = document.createElement('td');
    tdQty.textContent = p.stock_quantity || '';

    tr.appendChild(tdId);
    tr.appendChild(tdCat);
    tr.appendChild(tdName);
    tr.appendChild(tdPrice);
    tr.appendChild(tdQty);
    tr.appendChild(buildActionButtons(p));

    tbody.appendChild(tr);
  });
}

// ─── Fetch all products (paginated) ─────────────────────────────────────────
async function fetchProducts(page = 1) {
  const tbody = document.getElementById('products-table-body');
  try {
    const res = await fetch(`http://localhost:5000/api/products?page=${page}&limit=50`);
    const result = await res.json();

    if (!tbody) return;
    if (page === 1) {
      while (tbody.firstChild) tbody.removeChild(tbody.firstChild);
    }

    result.data.forEach(p => {
      const tr = document.createElement('tr');

      const tdId = document.createElement('td');
      const span = document.createElement('span');
      span.className = 'badge bg-secondary';
      span.textContent = p.id;
      tdId.appendChild(span);

      const tdCat = document.createElement('td');
      tdCat.textContent = p.category || '';

      const tdName = document.createElement('td');
      tdName.textContent = p.product_name || '';

      const tdPrice = document.createElement('td');
      tdPrice.className = 'fw-bold';
      const price = parseFloat(p.unit_price) || 0;
      tdPrice.textContent = `$${price.toFixed(2)}`;

      const tdcontity = document.createElement('td');
      tdcontity.textContent = p.stock_quantity || '';

      tr.appendChild(tdId);
      tr.appendChild(tdCat);
      tr.appendChild(tdName);
      tr.appendChild(tdPrice);
      tr.appendChild(tdcontity);
      tr.appendChild(buildActionButtons(p));

      tbody.appendChild(tr);
    });
  } catch (err) { console.error(err); }
}

// ─── Search products ─────────────────────────────────────────────────────────
async function searchProducts() {
  const query = document.getElementById('searchInput').value.trim();

  if (!query) {
    fetchProducts(1);
    return;
  }

  try {
    const res = await fetch(`http://localhost:5000/api/products/search?name=${encodeURIComponent(query)}`);
    const data = await res.json();
    renderTable(data);
  } catch (err) { console.error("Search error:", err); }
}

// ─── Show Add Modal & populate category dropdown ─────────────────────────────
function showAddModal() {
  const catSelect = document.getElementById('catInput');
  catSelect.innerHTML = '<option value="">Choose category...</option>';
  Object.keys(CATEGORIES).forEach(cat => {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    catSelect.appendChild(opt);
  });

  const subCatSelect = document.getElementById('subCatInput');
  subCatSelect.innerHTML = '<option value="">Choose sub-category...</option>';
  subCatSelect.disabled = true;

  document.getElementById('addProductForm').reset();

  const modal = new bootstrap.Modal(document.getElementById('addProductModal'));
  modal.show();
}

// ─── Populate sub-category when category changes (Add modal) ─────────────────
function onCategoryChange() {
  const catSelect = document.getElementById('catInput');
  const subCatSelect = document.getElementById('subCatInput');
  const selectedCat = catSelect.value;

  subCatSelect.innerHTML = '<option value="">Choose sub-category...</option>';

  if (selectedCat && CATEGORIES[selectedCat] && CATEGORIES[selectedCat].length > 0) {
    CATEGORIES[selectedCat].forEach(sub => {
      const opt = document.createElement('option');
      opt.value = sub;
      opt.textContent = sub;
      subCatSelect.appendChild(opt);
    });
    subCatSelect.disabled = false;
  } else {
    subCatSelect.disabled = true;
  }
}

// ─── Submit Add Product form ──────────────────────────────────────────────────
async function submitAddProduct(e) {
  e.preventDefault();

  const product = {
    product_name:   document.getElementById('nameInput').value.trim(),
    category:       document.getElementById('catInput').value,
    sub_category:   document.getElementById('subCatInput').value || null,
    unit_price:     parseFloat(document.getElementById('priceInput').value),
    stock_quantity: parseInt(document.getElementById('quantityInput').value) || 0
  };

  if (!product.product_name || !product.category || isNaN(product.unit_price)) {
    alert('Please fill in all required fields.');
    return;
  }

  try {
    const res = await fetch('http://localhost:5000/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product)
    });

    const data = await res.json();

    if (!res.ok) {
      alert('Error: ' + (data.error || 'Could not add product.'));
      return;
    }

    bootstrap.Modal.getInstance(document.getElementById('addProductModal')).hide();
    fetchProducts(1);

  } catch (err) {
    console.error('Add product error:', err);
    alert('Server error. Please try again.');
  }
}

// ─── Show Edit Modal (pre-filled with product data) ──────────────────────────
function showEditModal(p) {
  // Store the product id on the form for use on submit
  document.getElementById('editProductForm').dataset.productId = p.id;

  // Fill fields
  document.getElementById('editNameInput').value = p.product_name || '';
  document.getElementById('editPriceInput').value = p.unit_price || '';
  document.getElementById('editQuantityInput').value = p.stock_quantity || 0;

  // Populate category dropdown
  const catSelect = document.getElementById('editCatInput');
  catSelect.innerHTML = '<option value="">Choose category...</option>';
  Object.keys(CATEGORIES).forEach(cat => {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    if (cat === p.category) opt.selected = true;
    catSelect.appendChild(opt);
  });

  // Populate sub-category dropdown
  const subCatSelect = document.getElementById('editSubCatInput');
  subCatSelect.innerHTML = '<option value="">Choose sub-category...</option>';
  if (p.category && CATEGORIES[p.category] && CATEGORIES[p.category].length > 0) {
    CATEGORIES[p.category].forEach(sub => {
      const opt = document.createElement('option');
      opt.value = sub;
      opt.textContent = sub;
      if (sub === p.sub_category) opt.selected = true;
      subCatSelect.appendChild(opt);
    });
    subCatSelect.disabled = false;
  } else {
    subCatSelect.disabled = true;
  }

  const modal = new bootstrap.Modal(document.getElementById('editProductModal'));
  modal.show();
}

// ─── Populate sub-category when category changes (Edit modal) ────────────────
function onEditCategoryChange() {
  const catSelect = document.getElementById('editCatInput');
  const subCatSelect = document.getElementById('editSubCatInput');
  const selectedCat = catSelect.value;

  subCatSelect.innerHTML = '<option value="">Choose sub-category...</option>';

  if (selectedCat && CATEGORIES[selectedCat] && CATEGORIES[selectedCat].length > 0) {
    CATEGORIES[selectedCat].forEach(sub => {
      const opt = document.createElement('option');
      opt.value = sub;
      opt.textContent = sub;
      subCatSelect.appendChild(opt);
    });
    subCatSelect.disabled = false;
  } else {
    subCatSelect.disabled = true;
  }
}

// ─── Submit Edit Product form ─────────────────────────────────────────────────
async function submitEditProduct(e) {
  e.preventDefault();

  const id = document.getElementById('editProductForm').dataset.productId;

  const product = {
    product_name:   document.getElementById('editNameInput').value.trim(),
    category:       document.getElementById('editCatInput').value,
    sub_category:   document.getElementById('editSubCatInput').value || null,
    unit_price:     parseFloat(document.getElementById('editPriceInput').value),
    stock_quantity: parseInt(document.getElementById('editQuantityInput').value) || 0
  };

  if (!product.product_name || !product.category || isNaN(product.unit_price)) {
    alert('Please fill in all required fields.');
    return;
  }

  try {
    const res = await fetch(`http://localhost:5000/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product)
    });

    const data = await res.json();

    if (!res.ok) {
      alert('Error: ' + (data.error || 'Could not update product.'));
      return;
    }

    bootstrap.Modal.getInstance(document.getElementById('editProductModal')).hide();
    fetchProducts(1);

  } catch (err) {
    console.error('Edit product error:', err);
    alert('Server error. Please try again.');
  }
}

// ─── Delete product ───────────────────────────────────────────────────────────
async function deleteProduct(id) {
  if (!confirm('Are you sure you want to delete this product?')) return;

  try {
    const res = await fetch(`http://localhost:5000/api/products/${id}`, {
      method: 'DELETE'
    });

    const data = await res.json();

    if (!res.ok) {
      alert('Error: ' + (data.error || 'Could not delete product.'));
      return;
    }

    fetchProducts(1);

  } catch (err) {
    console.error('Delete product error:', err);
    alert('Server error. Please try again.');
  }
}

// ─── DOMContentLoaded ────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  fetchProducts(1);
  document.getElementById('searchInput').addEventListener('input', searchProducts);
  document.getElementById('catInput').addEventListener('change', onCategoryChange);
  document.getElementById('addProductForm').addEventListener('submit', submitAddProduct);
  document.getElementById('editCatInput').addEventListener('change', onEditCategoryChange);
  document.getElementById('editProductForm').addEventListener('submit', submitEditProduct);
});