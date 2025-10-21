document.querySelectorAll('.btn-outline-primary, .add-to-cart').forEach(button => {
    button.addEventListener('click', (e) => {
    });
});

const priceRange = document.getElementById("priceRange");
const priceValue = document.getElementById("priceValue");
const priceInput = document.getElementById("priceInput");

function updatePrice(val) {
  if (priceValue) priceValue.textContent = `$${parseFloat(val).toFixed(2)}`;
  if (priceInput && priceInput.value != val) priceInput.value = val;
  if (priceRange && priceRange.value != val) priceRange.value = val;
}

if (priceRange && priceValue && priceInput) {
  priceRange.addEventListener("input", () => {
    updatePrice(priceRange.value);
  });
  priceInput.addEventListener("input", () => {
    let val = priceInput.value;
    if (val < priceInput.min) val = priceInput.min;
    if (val > priceInput.max) val = priceInput.max;
    updatePrice(val);
  });
  updatePrice(priceInput.value);
}

document.querySelectorAll(".wishlist-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    btn.classList.toggle("active");
    if (btn.classList.contains("active")) {
      btn.innerHTML = '<i class="bi bi-heart-fill text-primary"></i>';
    } else {
      btn.innerHTML = '<i class="bi bi-heart"></i>';
    }
  });
});

function getProductInfo(card) {
    return {
        img: card.querySelector('.card-img-top')?.src,
        name: card.querySelector('.card-title')?.textContent,
        desc: card.querySelector('.card-text')?.textContent,
        price: card.querySelector('.product-price')?.textContent
    };
}

function renderList(list, containerSelector, emptyText) {
    const container = document.querySelector(containerSelector);
    if (!container) return;
    container.innerHTML = '';
    if (list.length === 0) {
        container.innerHTML = `<div class="p-3 text-center text-muted">${emptyText}</div>`;
        return;
    }
    list.forEach(item => {
        const div = document.createElement('div');
        div.className = 'd-flex align-items-center gap-3 border-bottom py-2';
        div.innerHTML = `
            <img src="${item.img}" alt="${item.name}" style="width:48px;height:36px;object-fit:cover;border-radius:8px;">
            <div style="flex:1;">
                <div style="font-weight:600;">${item.name}</div>
                <div style="font-size:0.95rem;color:#666;">${item.price}</div>
            </div>
            <button class="btn btn-sm btn-outline-danger remove-btn" title="Remove"><i class="bi bi-x"></i></button>
        `;
        container.appendChild(div);
        div.querySelector('.remove-btn').onclick = () => {
            list.splice(list.indexOf(item), 1);
            renderList(list, containerSelector, emptyText);
        };
    });
}

function setupDropdown(iconBtnSelector, dropdownId) {
    const btn = document.querySelector(iconBtnSelector);
    const dropdown = document.getElementById(dropdownId);
    if (!btn || !dropdown) return;
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        dropdown.classList.toggle('show');
        document.querySelectorAll('.product-dropdown').forEach(d => {
            if (d !== dropdown) d.classList.remove('show');
        });
    });
    document.addEventListener('click', (e) => {
        if (!dropdown.contains(e.target) && !btn.contains(e.target)) {
            dropdown.classList.remove('show');
        }
    });
}

setupDropdown('#wishlistBtn', 'favDropdown');
setupDropdown('#cartBtn', 'cartDropdown');
setupDropdown('#profileBtn', 'profileDropdown');

const favList = [];
const cartList = [];

function ensureDropdowns() {
    const iconBar = document.querySelector('.icon-bar');
    if (!iconBar) return;
    if (!document.getElementById('favDropdown')) {
        const favDiv = document.createElement('div');
        favDiv.id = 'favDropdown';
        favDiv.className = 'product-dropdown shadow rounded bg-white position-absolute';
        favDiv.style = 'top:60px;right:120px;min-width:260px;z-index:999;display:none;';
        iconBar.appendChild(favDiv);
    }
    if (!document.getElementById('cartDropdown')) {
        const cartDiv = document.createElement('div');
        cartDiv.id = 'cartDropdown';
        cartDiv.className = 'product-dropdown shadow rounded bg-white position-absolute';
        cartDiv.style = 'top:60px;right:60px;min-width:260px;z-index:999;display:none;';
        iconBar.appendChild(cartDiv);
    }
}
ensureDropdowns();

const style = document.createElement('style');
style.innerHTML = `
.product-dropdown { display:none; }
.product-dropdown.show { display:block; }
`;
document.head.appendChild(style);

document.querySelectorAll('.wishlist-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const card = btn.closest('.product-card');
        if (!card) return;
        const info = getProductInfo(card);
        let wishlist = [];
        try {
            wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
        } catch {}
        const idx = wishlist.findIndex(p => p.name === info.name);

        if (btn.classList.contains("active")) {
            btn.classList.remove("active");
            btn.innerHTML = '<i class="bi bi-heart"></i>';
            if (idx !== -1) {
                wishlist.splice(idx, 1);
                localStorage.setItem('wishlist', JSON.stringify(wishlist));
            }
        } else {
            btn.classList.add("active");
            btn.innerHTML = '<i class="bi bi-heart-fill" style="color:#000;"></i>';
            if (idx === -1) {
                wishlist.push(info);
                localStorage.setItem('wishlist', JSON.stringify(wishlist));
            }
        }

        if (document.getElementById('wishlistBody')) {
            if (typeof renderWishlistTable === 'function') renderWishlistTable();
        }
    });
});

document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const card = btn.closest('.product-card');
        if (!card) return;
        const info = getProductInfo(card);
        let cart = [];
        try {
            cart = JSON.parse(localStorage.getItem('cart') || '[]');
        } catch {}
        const idx = cart.findIndex(p => p.name === info.name);
        if (idx !== -1) {
            cart[idx].qty = (cart[idx].qty || 1) + 1;
        } else {
            info.qty = 1;
            cart.push(info);
        }
        localStorage.setItem('cart', JSON.stringify(cart));
    });
});

renderList(favList, '#favDropdown', 'No favorite products yet.');
renderList(cartList, '#cartDropdown', 'Your cart is empty.');

document.addEventListener('click', function(e) {
    if (e.target.classList.contains('wishlist-btn')) {
        e.preventDefault();
        e.stopPropagation();
        const btn = e.target;
        const card = btn.closest('.product-card');
        if (!card) return;
        const info = getProductInfo(card);
        let wishlist = [];
        try { wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]'); } catch {}
        const idx = wishlist.findIndex(p => p.name === info.name);
        if (idx === -1) {
            wishlist.push(info);
            btn.classList.add('active');
            btn.innerHTML = '<i class="bi bi-heart-fill" style="color:#000;"></i>';
        } else {
            wishlist.splice(idx, 1);
            btn.classList.remove('active');
            btn.innerHTML = '<i class="bi bi-heart"></i>';
        }
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
        updateWishlistBtnStates();
        if (document.getElementById('wishlistBody')) {
            renderWishlistTable();
        }
    }

    if (e.target.classList.contains('add-to-cart')) {
        e.preventDefault();
        e.stopPropagation();
        const btn = e.target;
        const card = btn.closest('.product-card');
        if (!card) return;
        const info = getProductInfo(card);
        if (
            document.getElementById('addToCartProductName') &&
            document.getElementById('addToCartQty') &&
            document.getElementById('addToCartModal')
        ) {
            localStorage.setItem('selectedCartProduct', JSON.stringify(info));
            document.getElementById('addToCartProductName').textContent = info.name;
            document.getElementById('addToCartQty').value = 1;
            const modal = new bootstrap.Modal(document.getElementById('addToCartModal'));
            modal.show();
        }
    }
});

if (document.getElementById('addToCartConfirmBtn')) {
    document.getElementById('addToCartConfirmBtn').onclick = function() {
        const qty = parseInt(document.getElementById('addToCartQty').value) || 1;
        let cart = [];
        try { cart = JSON.parse(localStorage.getItem('cart') || '[]'); } catch {}
        const prod = JSON.parse(localStorage.getItem('selectedCartProduct') || '{}');
        const idx = cart.findIndex(p => p.name === prod.name);
        if (idx !== -1) {
            cart[idx].qty = (cart[idx].qty || 1) + qty;
        } else {
            cart.push({ ...prod, qty });
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        bootstrap.Modal.getInstance(document.getElementById('addToCartModal')).hide();
        if (typeof showNotif === 'function') showNotif('Produk berhasil dimasukkan ke keranjang!');
    };
}

function updateWishlistBtnStates() {
    let wishlist = [];
    try {
        wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    } catch {}
    document.querySelectorAll('.product-card').forEach(card => {
        const name = card.querySelector('.card-title')?.textContent;
        const btn = card.querySelector('.wishlist-btn');
        if (!btn || !name) return;
        if (wishlist.some(p => p.name === name)) {
            btn.classList.add('active');
            btn.innerHTML = '<i class="bi bi-heart-fill" style="color:#000;"></i>';
        } else {
            btn.classList.remove('active');
            btn.innerHTML = '<i class="bi bi-heart"></i>';
        }
    });
}

function renderWishlistTable() {
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    const tbody = document.getElementById('wishlistBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    if (wishlist.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-4">No favorite products yet.</td></tr>`;
        return;
    }
    wishlist.forEach((item, idx) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><img src="${item.img}" alt="${item.name}" style="width:120px;height:90px;object-fit:cover;border-radius:1rem;border:2px solid #000;"></td>
            <td>${item.name}</td>
            <td>${item.price}</td>
            <td><button class="btn btn-danger btn-remove" data-idx="${idx}"><i class="bi bi-trash"></i></button></td>
        `;
        tbody.appendChild(tr);
    });
    tbody.querySelectorAll('.btn-remove').forEach(btn => {
        btn.onclick = function() {
            const idx = parseInt(btn.getAttribute('data-idx'));
            let wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
            wishlist.splice(idx, 1);
            localStorage.setItem('wishlist', JSON.stringify(wishlist));
            renderWishlistTable();
            updateWishlistBtnStates();
        };
    });
}

document.addEventListener('DOMContentLoaded', function() {
    updateWishlistBtnStates();
    if (document.getElementById('wishlistBody')) renderWishlistTable();
});

window.addEventListener('storage', function(e) {
    if (!e || !e.key || e.key === 'wishlist') {
        updateWishlistBtnStates();
        if (document.getElementById('wishlistBody')) renderWishlistTable();
    }
});