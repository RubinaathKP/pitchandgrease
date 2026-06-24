// Product Database
const PRODUCTS = [
  {
    id: 'football-home',
    name: 'Home Kit · Football',
    category: 'Football',
    meta: 'Club replica · short sleeve',
    price: 4500,
    image: 'man-utd-jersey.png'
  },
  {
    id: 'cricket-whites',
    name: 'ODI Whites · Cricket',
    category: 'Cricket',
    meta: 'Club kit · full sleeve',
    price: 4800,
    image: 'india-cricket-jersey.png'
  },
  {
    id: 'cricket-coloured',
    name: 'Coloured Kit · Cricket',
    category: 'Cricket',
    meta: 'T20 style · custom name/no.',
    price: 5000,
    image: 'csk-jersey.png'
  },
  {
    id: 'football-away',
    name: 'Away Kit · Football',
    category: 'Football',
    meta: 'Club replica · custom name/no.',
    price: 4500,
    image: 'milan-jersey.png'
  }
];

// Cart State
let cart = JSON.parse(localStorage.getItem('pitch_crease_cart')) || [];

// DOM Elements
const cartBtn = document.getElementById('cart-btn');
const cartDrawer = document.getElementById('cart-drawer');
const closeCartBtn = document.getElementById('close-cart-btn');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartCountBadges = document.querySelectorAll('.cart-count-badge');
const cartSubtotal = document.getElementById('cart-subtotal');
const cartTax = document.getElementById('cart-tax');
const cartTotal = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');

// Kit Customizer Elements
const customNameInput = document.getElementById('custom-name');
const customNumberInput = document.getElementById('custom-number');
const previewName = document.getElementById('preview-name');
const previewNumber = document.getElementById('preview-number');
const customizerBtn = document.getElementById('customizer-add-btn');

// Initialize Website
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  updateCartUI();
});

// Event Listeners
function setupEventListeners() {
  // Cart Drawer Toggles
  if (cartBtn) cartBtn.addEventListener('click', openCart);
  if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
  
  // Close drawer if clicking backdrop
  if (cartDrawer) {
    cartDrawer.addEventListener('click', (e) => {
      if (e.target === cartDrawer) closeCart();
    });
  }

  // Add to cart buttons
  document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const productId = e.currentTarget.getAttribute('data-product-id');
      addToCart(productId);
    });
  });

  // Customizer live preview
  if (customNameInput) {
    customNameInput.addEventListener('input', (e) => {
      previewName.textContent = e.target.value.toUpperCase() || 'RAHANE';
    });
  }
  if (customNumberInput) {
    customNumberInput.addEventListener('input', (e) => {
      const num = e.target.value.substring(0, 2); // Limit to 2 digits
      previewNumber.textContent = num || '07';
    });
  }

  // Add customized kit to cart
  if (customizerBtn) {
    customizerBtn.addEventListener('click', () => {
      const name = customNameInput.value.trim() || 'RAHANE';
      const number = customNumberInput.value.trim() || '07';
      const customProduct = {
        id: 'custom-kit-' + Date.now(),
        name: `Custom Kit (${name} - ${number})`,
        meta: 'Bespoke jersey build',
        price: 5500, // Premium price for custom build
        customized: true,
        details: { name, number }
      };
      
      cart.push({
        product: customProduct,
        quantity: 1
      });
      
      saveCart();
      updateCartUI();
      openCart();
      
      // Reset inputs
      customNameInput.value = '';
      customNumberInput.value = '';
      previewName.textContent = 'RAHANE';
      previewNumber.textContent = '07';
      
      showToast('Custom kit added to cart!');
    });
  }

  // Checkout Button
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) {
        showToast('Your cart is empty.');
        return;
      }
      alert(`Order placed successfully! Total Amount: ₹${calculateTotal().toLocaleString('en-IN')}`);
      cart = [];
      saveCart();
      updateCartUI();
      closeCart();
    });
  }
}

// Open / Close Cart Drawer
function openCart() {
  if (cartDrawer) {
    cartDrawer.classList.remove('invisible');
    cartDrawer.querySelector('.drawer-content').classList.remove('translate-x-full');
  }
}

function closeCart() {
  if (cartDrawer) {
    cartDrawer.querySelector('.drawer-content').classList.add('translate-x-full');
    setTimeout(() => {
      cartDrawer.classList.add('invisible');
    }, 300);
  }
}

// Add Item to Cart
function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const existingItem = cart.find(item => item.product.id === productId && !item.product.customized);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      product: { ...product },
      quantity: 1
    });
  }

  saveCart();
  updateCartUI();
  showToast(`${product.name} added to cart!`);
}

// Remove / Update Quantities
function updateQuantity(productId, newQty, isCustom = false) {
  const index = cart.findIndex(item => item.product.id === productId && (!isCustom || item.product.customized));
  if (index !== -1) {
    if (newQty <= 0) {
      cart.splice(index, 1);
    } else {
      cart[index].quantity = newQty;
    }
    saveCart();
    updateCartUI();
  }
}

function saveCart() {
  localStorage.setItem('pitch_crease_cart', JSON.stringify(cart));
}

function calculateSubtotal() {
  return cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
}

function calculateTotal() {
  const sub = calculateSubtotal();
  const tax = Math.round(sub * 0.18); // 18% GST standard in India
  return sub + tax;
}

// Update Cart DOM
function updateCartUI() {
  // Update badge counts
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCountBadges.forEach(badge => {
    badge.textContent = totalCount;
    if (totalCount > 0) {
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  });

  // Render items
  if (!cartItemsContainer) return;
  
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="flex flex-col items-center justify-center h-64 text-[#EDE6D3] opacity-60">
        <svg class="w-12 h-12 mb-4" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1,0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0,1-1.12-1.243l1.264-12A1.125 1.125 0 0,1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1,1-.75 0 .375.375 0 0,1 .75 0Zm7.5 0a.375.375 0 1,1-.75 0 .375.375 0 0,1 .75 0Z" /></svg>
        <p class="font-medium">Your cart is empty</p>
      </div>
    `;
    cartSubtotal.textContent = '₹0';
    cartTax.textContent = '₹0';
    cartTotal.textContent = '₹0';
    return;
  }

  cartItemsContainer.innerHTML = '';
  cart.forEach(item => {
    const isCustom = item.product.customized ? 'true' : 'false';
    const itemEl = document.createElement('div');
    itemEl.className = 'flex items-center gap-4 py-4 border-b border-white/10';
    
    // Fallback if images aren't present
    const isCustomText = item.product.customized ? `<span class="text-xs bg-[#9B2C2C] px-1.5 py-0.5 rounded text-white font-bold">Custom</span>` : '';

    itemEl.innerHTML = `
      <div class="w-16 h-16 bg-[#161616] border border-white/10 rounded flex items-center justify-center text-xs overflow-hidden">
        <div class="text-[#EDE6D3] font-bold text-center">${item.product.customized ? 'KIT' : item.product.name.split(' ')[0]}</div>
      </div>
      <div class="flex-1">
        <h4 class="text-[#F7F4EC] font-bold text-sm leading-tight">${item.product.name} ${isCustomText}</h4>
        <p class="text-xs text-[#EDE6D3]/60">${item.product.meta}</p>
        <div class="text-sm font-semibold text-[#EDE6D3] mt-1">₹${item.product.price.toLocaleString('en-IN')}</div>
      </div>
      <div class="flex flex-col items-end gap-2">
        <div class="flex items-center border border-white/20 rounded overflow-hidden">
          <button class="px-2 py-0.5 hover:bg-white/10 text-white transition qty-btn" onclick="updateQuantity('${item.product.id}', ${item.quantity - 1}, ${isCustom})">-</button>
          <span class="px-2 text-sm text-[#F7F4EC]">${item.quantity}</span>
          <button class="px-2 py-0.5 hover:bg-white/10 text-white transition qty-btn" onclick="updateQuantity('${item.product.id}', ${item.quantity + 1}, ${isCustom})">+</button>
        </div>
        <button class="text-xs text-[#9B2C2C] hover:underline" onclick="updateQuantity('${item.product.id}', 0, ${isCustom})">Remove</button>
      </div>
    `;
    cartItemsContainer.appendChild(itemEl);
  });

  const sub = calculateSubtotal();
  const tax = Math.round(sub * 0.18);
  const total = sub + tax;

  cartSubtotal.textContent = `₹${sub.toLocaleString('en-IN')}`;
  cartTax.textContent = `₹${tax.toLocaleString('en-IN')}`;
  cartTotal.textContent = `₹${total.toLocaleString('en-IN')}`;
}

// Toast Notifications
function showToast(message) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'fixed bottom-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'bg-[#161616] text-[#F7F4EC] border-l-4 border-[#9B2C2C] px-5 py-3 rounded shadow-2xl transition-all transform translate-y-5 opacity-0 text-sm font-medium flex items-center gap-3';
  toast.innerHTML = `
    <svg class="w-5 h-5 text-[#9B2C2C]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
    <span>${message}</span>
  `;
  container.appendChild(toast);

  // Trigger animation
  setTimeout(() => {
    toast.classList.remove('translate-y-5', 'opacity-0');
  }, 10);

  // Remove toast
  setTimeout(() => {
    toast.classList.add('translate-y-5', 'opacity-0');
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3000);
}
