// Application State
let currentView = 'products';
let isLoggedIn = false;
let currentUser = null;
let cartItems = [];
let isLoginMode = true;
let isEditingProfile = false;

// Mock Data
const products = [
    {
        id: 1,
        name: "Premium Wireless Headphones",
        price: 299.99,
        image: "https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg",
        category: "Electronics",
        description: "High-quality wireless headphones with noise cancellation",
        stock: 25
    },
    {
        id: 2,
        name: "Smart Fitness Watch",
        price: 199.99,
        image: "https://images.pexels.com/photos/393047/pexels-photo-393047.jpeg",
        category: "Electronics",
        description: "Advanced fitness tracking with heart rate monitor",
        stock: 30
    },
    {
        id: 3,
        name: "Designer Leather Jacket",
        price: 449.99,
        image: "https://images.pexels.com/photos/1598507/pexels-photo-1598507.jpeg",
        category: "Fashion",
        description: "Premium leather jacket with modern styling",
        stock: 15
    },
    {
        id: 4,
        name: "Professional Camera",
        price: 899.99,
        image: "https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg",
        category: "Electronics",
        description: "High-resolution camera for professional photography",
        stock: 12
    },
    {
        id: 5,
        name: "Luxury Handbag",
        price: 329.99,
        image: "https://images.pexels.com/photos/2065195/pexels-photo-2065195.jpeg",
        category: "Fashion",
        description: "Elegant handbag crafted from premium materials",
        stock: 18
    },
    {
        id: 6,
        name: "Gaming Mechanical Keyboard",
        price: 159.99,
        image: "https://images.pexels.com/photos/2115257/pexels-photo-2115257.jpeg",
        category: "Electronics",
        description: "RGB mechanical keyboard for gaming enthusiasts",
        stock: 22
    },
    {
        id: 7,
        name: "Running Shoes",
        price: 129.99,
        image: "https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg",
        category: "Sports",
        description: "Comfortable running shoes with advanced cushioning",
        stock: 35
    },
    {
        id: 8,
        name: "Coffee Machine",
        price: 249.99,
        image: "https://images.pexels.com/photos/312418/pexels-photo-312418.jpeg",
        category: "Home & Kitchen",
        description: "Automatic coffee machine with multiple brewing options",
        stock: 20
    }
];

const mockOrders = [
    {
        id: 1001,
        userId: 1,
        items: [
            { product: products[0], quantity: 1 },
            { product: products[1], quantity: 2 }
        ],
        total: 699.97,
        status: 'delivered',
        date: '2024-01-15'
    },
    {
        id: 1002,
        userId: 1,
        items: [
            { product: products[2], quantity: 1 }
        ],
        total: 449.99,
        status: 'shipped',
        date: '2024-01-18'
    }
];

const mockTickets = [
    {
        id: 1,
        userId: 1,
        subject: "Order Delivery Issue",
        message: "My order hasn't arrived yet. Can you please check the status?",
        status: 'in-progress',
        date: '2024-01-20'
    }
];

// DOM Elements
const navButtons = document.querySelectorAll('.nav-btn, [data-view]');
const views = document.querySelectorAll('.view');
const cartCountElement = document.getElementById('cart-count');
const profileBtn = document.getElementById('profile-btn');
const profileText = document.getElementById('profile-text');
const ordersNav = document.getElementById('orders-nav');
const adminNav = document.getElementById('admin-nav');

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    renderProducts();
    updateCartCount();
    updateNavigation();
});

// Event Listeners
function initializeEventListeners() {
    // Navigation
    navButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const view = e.target.getAttribute('data-view');
            if (view) {
                switchView(view);
            }
        });
    });

    // Category Filter
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const category = e.target.getAttribute('data-category');
            filterProducts(category);
            
            filterButtons.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
        });
    });

    // Authentication
    const authForm = document.getElementById('auth-form');
    const authToggle = document.getElementById('auth-toggle');
    const logoutBtn = document.getElementById('logout-btn');

    authForm.addEventListener('submit', handleAuth);
    authToggle.addEventListener('click', toggleAuthMode);
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);

    // Profile Editing
    const editProfileBtn = document.getElementById('edit-profile-btn');
    const cancelEditBtn = document.getElementById('cancel-edit');
    const saveProfileBtn = document.getElementById('save-profile');

    if (editProfileBtn) editProfileBtn.addEventListener('click', toggleProfileEdit);
    if (cancelEditBtn) cancelEditBtn.addEventListener('click', cancelProfileEdit);
    if (saveProfileBtn) saveProfileBtn.addEventListener('click', saveProfile);

    // Cart
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) checkoutBtn.addEventListener('click', handleCheckout);

    // Support
    const supportForm = document.getElementById('support-form');
    if (supportForm) supportForm.addEventListener('submit', handleSupportTicket);

    // Tabs
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tab = e.target.getAttribute('data-tab');
            switchTab(e.target.closest('.support-tabs, .dashboard-tabs'), tab);
        });
    });

    // Modal
    const modal = document.getElementById('product-modal');
    const closeModal = document.querySelector('.close');
    
    if (closeModal) {
        closeModal.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });

    // Search
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchProducts(e.target.value);
        });
    }
}

// View Management
function switchView(viewName) {
    // Hide all views
    views.forEach(view => view.classList.remove('active'));
    
    // Show selected view
    const targetView = document.getElementById(`${viewName}-view`);
    if (targetView) {
        targetView.classList.add('active');
    }

    // Update navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-view') === viewName) {
            btn.classList.add('active');
        }
    });

    currentView = viewName;

    // Load view-specific content
    switch (viewName) {
        case 'orders':
            if (isLoggedIn) {
                renderOrders();
            } else {
                switchView('profile');
            }
            break;
        case 'admin':
            if (isLoggedIn) {
                renderDashboard();
            } else {
                switchView('profile');
            }
            break;
        case 'cart':
            renderCart();
            break;
        case 'support':
            renderSupport();
            break;
        case 'profile':
            renderProfile();
            break;
    }
}

function switchTab(container, tabName) {
    const tabButtons = container.querySelectorAll('.tab-btn');
    const tabContents = container.parentElement.querySelectorAll('.tab-content');

    tabButtons.forEach(btn => btn.classList.remove('active'));
    tabContents.forEach(content => content.classList.remove('active'));

    const activeButton = container.querySelector(`[data-tab="${tabName}"]`);
    const activeContent = document.getElementById(`${tabName}-tab`);

    if (activeButton) activeButton.classList.add('active');
    if (activeContent) activeContent.classList.add('active');
}

// Product Functions
function renderProducts(productsToRender = products) {
    const grid = document.getElementById('products-grid');
    grid.innerHTML = '';

    productsToRender.forEach(product => {
        const productCard = createProductCard(product);
        grid.appendChild(productCard);
    });
}

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
        <div class="product-image">
            <img src="${product.image}" alt="${product.name}">
            <div class="product-category">${product.category}</div>
            <div class="product-actions">
                <button class="action-btn" onclick="showProductModal(${product.id})">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="action-btn">
                    <i class="fas fa-heart"></i>
                </button>
            </div>
        </div>
        <div class="product-info">
            <h3 class="product-name">${product.name}</h3>
            <p class="product-description">${product.description}</p>
            <p class="product-stock">Stock: ${product.stock}</p>
            <div class="product-footer">
                <span class="product-price">$${product.price.toFixed(2)}</span>
                <button class="add-to-cart-btn" onclick="addToCart(${product.id})">
                    <i class="fas fa-shopping-cart"></i>
                </button>
            </div>
        </div>
    `;
    return card;
}

function filterProducts(category) {
    const filteredProducts = category === 'All' 
        ? products 
        : products.filter(p => p.category === category);
    renderProducts(filteredProducts);
}

function searchProducts(query) {
    const filteredProducts = products.filter(p => 
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.description.toLowerCase().includes(query.toLowerCase()) ||
        p.category.toLowerCase().includes(query.toLowerCase())
    );
    renderProducts(filteredProducts);
}

function showProductModal(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const modal = document.getElementById('product-modal');
    document.getElementById('modal-image').src = product.image;
    document.getElementById('modal-title').textContent = product.name;
    document.getElementById('modal-category').textContent = product.category;
    document.getElementById('modal-description').textContent = product.description;
    document.getElementById('modal-stock').textContent = `Stock: ${product.stock} units`;
    document.getElementById('modal-price').textContent = `$${product.price.toFixed(2)}`;
    
    const addToCartBtn = document.getElementById('modal-add-to-cart');
    addToCartBtn.onclick = () => {
        addToCart(productId);
        modal.style.display = 'none';
    };

    modal.style.display = 'block';
}

// Cart Functions
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cartItems.find(item => item.product.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cartItems.push({ product, quantity: 1 });
    }

    updateCartCount();
    showNotification(`${product.name} added to cart!`);
}

function removeFromCart(productId) {
    cartItems = cartItems.filter(item => item.product.id !== productId);
    updateCartCount();
    renderCart();
}

function updateQuantity(productId, quantity) {
    if (quantity === 0) {
        removeFromCart(productId);
        return;
    }

    const item = cartItems.find(item => item.product.id === productId);
    if (item) {
        item.quantity = quantity;
        updateCartCount();
        renderCart();
    }
}

function updateCartCount() {
    const count = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    cartCountElement.textContent = count;
    cartCountElement.style.display = count > 0 ? 'flex' : 'none';
}

function renderCart() {
    const emptyCart = document.getElementById('empty-cart');
    const cartContent = document.getElementById('cart-content');
    const cartItemsContainer = document.getElementById('cart-items');

    if (cartItems.length === 0) {
        emptyCart.style.display = 'block';
        cartContent.style.display = 'none';
        return;
    }

    emptyCart.style.display = 'none';
    cartContent.style.display = 'block';

    cartItemsContainer.innerHTML = '';
    cartItems.forEach(item => {
        const cartItem = createCartItem(item);
        cartItemsContainer.appendChild(cartItem);
    });

    updateCartSummary();
}

function createCartItem(item) {
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
        <img src="${item.product.image}" alt="${item.product.name}">
        <div class="cart-item-info">
            <h3 class="cart-item-name">${item.product.name}</h3>
            <p class="cart-item-description">${item.product.description}</p>
            <p class="cart-item-price">$${item.product.price.toFixed(2)} each</p>
        </div>
        <div class="quantity-controls">
            <button class="quantity-btn" onclick="updateQuantity(${item.product.id}, ${item.quantity - 1})">
                <i class="fas fa-minus"></i>
            </button>
            <span class="quantity-display">${item.quantity}</span>
            <button class="quantity-btn" onclick="updateQuantity(${item.product.id}, ${item.quantity + 1})">
                <i class="fas fa-plus"></i>
            </button>
        </div>
        <div class="cart-item-total">
            <p class="cart-item-total-price">$${(item.product.price * item.quantity).toFixed(2)}</p>
            <button class="remove-item" onclick="removeFromCart(${item.product.id})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    return div;
}

function updateCartSummary() {
    const subtotal = cartItems.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const tax = subtotal * 0.08;
    const total = subtotal + tax;

    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('tax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('total').textContent = `$${total.toFixed(2)}`;
}

function handleCheckout() {
    if (!isLoggedIn) {
        switchView('profile');
        return;
    }

    // Simulate order placement
    showNotification('Order placed successfully! You will receive a confirmation email shortly.');
    cartItems = [];
    updateCartCount();
    switchView('orders');
}

// Authentication Functions
function handleAuth(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (isLoginMode) {
        // Mock login
        currentUser = {
            id: 1,
            name: 'John Doe',
            email: email,
            phone: '+1 (555) 123-4567',
            address: '123 Main St, City, State 12345'
        };
    } else {
        // Mock registration
        const fullname = document.getElementById('fullname').value;
        const phone = document.getElementById('phone').value;
        const address = document.getElementById('address').value;

        currentUser = {
            id: Date.now(),
            name: fullname,
            email: email,
            phone: phone,
            address: address
        };
    }

    isLoggedIn = true;
    updateNavigation();
    renderProfile();
    switchView('products');
    showNotification(`Welcome, ${currentUser.name}!`);
}

function toggleAuthMode() {
    isLoginMode = !isLoginMode;
    const title = document.getElementById('auth-title');
    const subtitle = document.getElementById('auth-subtitle');
    const submitBtn = document.getElementById('auth-submit');
    const toggleBtn = document.getElementById('auth-toggle');
    const registerFields = document.getElementById('register-fields');

    if (isLoginMode) {
        title.textContent = 'Welcome Back!';
        subtitle.textContent = 'Sign in to your account';
        submitBtn.textContent = 'Sign In';
        toggleBtn.textContent = "Don't have an account? Sign up";
        registerFields.style.display = 'none';
    } else {
        title.textContent = 'Join Blaze Store';
        subtitle.textContent = 'Create your account';
        submitBtn.textContent = 'Create Account';
        toggleBtn.textContent = 'Already have an account? Sign in';
        registerFields.style.display = 'block';
    }
}

function handleLogout() {
    isLoggedIn = false;
    currentUser = null;
    cartItems = [];
    updateCartCount();
    updateNavigation();
    switchView('products');
    showNotification('Logged out successfully');
}

function updateNavigation() {
    if (isLoggedIn) {
        profileText.textContent = currentUser.name;
        ordersNav.style.display = 'block';
        adminNav.style.display = 'block';
    } else {
        profileText.textContent = 'Login';
        ordersNav.style.display = 'none';
        adminNav.style.display = 'none';
    }
}

// Profile Functions
function renderProfile() {
    const loginCard = document.getElementById('login-card');
    const profileDetails = document.getElementById('profile-details');

    if (isLoggedIn) {
        loginCard.style.display = 'none';
        profileDetails.style.display = 'block';
        updateProfileDisplay();
    } else {
        loginCard.style.display = 'block';
        profileDetails.style.display = 'none';
    }
}

function updateProfileDisplay() {
    if (!currentUser) return;

    document.getElementById('display-name').textContent = currentUser.name;
    document.getElementById('display-email').textContent = currentUser.email;
    document.getElementById('display-phone').textContent = currentUser.phone;
    document.getElementById('display-address').textContent = currentUser.address;

    document.getElementById('edit-name').value = currentUser.name;
    document.getElementById('edit-email').value = currentUser.email;
    document.getElementById('edit-phone').value = currentUser.phone;
    document.getElementById('edit-address').value = currentUser.address;
}

function toggleProfileEdit() {
    isEditingProfile = !isEditingProfile;
    const displayElements = document.querySelectorAll('#profile-fields span');
    const editElements = document.querySelectorAll('#profile-fields input, #profile-fields textarea');
    const editActions = document.getElementById('edit-actions');
    const editBtn = document.getElementById('edit-profile-btn');

    if (isEditingProfile) {
        displayElements.forEach(el => el.style.display = 'none');
        editElements.forEach(el => el.style.display = 'block');
        editActions.style.display = 'flex';
        editBtn.innerHTML = '<i class="fas fa-times"></i> Cancel';
    } else {
        displayElements.forEach(el => el.style.display = 'block');
        editElements.forEach(el => el.style.display = 'none');
        editActions.style.display = 'none';
        editBtn.innerHTML = '<i class="fas fa-edit"></i> Edit Profile';
    }
}

function cancelProfileEdit() {
    toggleProfileEdit();
    updateProfileDisplay();
}

function saveProfile() {
    currentUser.name = document.getElementById('edit-name').value;
    currentUser.email = document.getElementById('edit-email').value;
    currentUser.phone = document.getElementById('edit-phone').value;
    currentUser.address = document.getElementById('edit-address').value;

    updateProfileDisplay();
    toggleProfileEdit();
    updateNavigation();
    showNotification('Profile updated successfully!');
}

// Orders Functions
function renderOrders() {
    const ordersList = document.getElementById('orders-list');
    const noOrders = document.getElementById('no-orders');
    
    if (!isLoggedIn) {
        switchView('profile');
        return;
    }

    const userOrders = mockOrders.filter(order => order.userId === currentUser.id);

    if (userOrders.length === 0) {
        ordersList.style.display = 'none';
        noOrders.style.display = 'block';
        return;
    }

    ordersList.style.display = 'block';
    noOrders.style.display = 'none';
    ordersList.innerHTML = '';

    userOrders.forEach(order => {
        const orderCard = createOrderCard(order);
        ordersList.appendChild(orderCard);
    });
}

function createOrderCard(order) {
    const div = document.createElement('div');
    div.className = 'order-card';
    
    const statusIcon = getStatusIcon(order.status);
    const statusClass = `status-${order.status}`;
    
    div.innerHTML = `
        <div class="order-header">
            <div class="order-info">
                <div class="order-icon">
                    ${statusIcon}
                </div>
                <div class="order-details">
                    <h3>Order #${order.id}</h3>
                    <p>Placed on ${new Date(order.date).toLocaleDateString()}</p>
                </div>
            </div>
            <div class="order-status">
                <span class="status-badge ${statusClass}">
                    ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
                <button class="btn-secondary">
                    <i class="fas fa-eye"></i>
                </button>
            </div>
        </div>
        
        <div class="order-items">
            ${order.items.map(item => `
                <div class="order-item">
                    <img src="${item.product.image}" alt="${item.product.name}">
                    <div class="order-item-info">
                        <p class="order-item-name">${item.product.name}</p>
                        <p class="order-item-qty">Qty: ${item.quantity}</p>
                    </div>
                    <span class="order-item-price">$${(item.product.price * item.quantity).toFixed(2)}</span>
                </div>
            `).join('')}
        </div>
        
        <div class="order-footer">
            <div>${order.items.length} item${order.items.length > 1 ? 's' : ''}</div>
            <div class="order-total">
                Total: <span class="total-amount">$${order.total.toFixed(2)}</span>
            </div>
        </div>
        
        ${order.status === 'shipped' ? `
            <div class="order-tracking">
                <div class="tracking-info">
                    <i class="fas fa-truck"></i>
                    <span>Tracking Information</span>
                </div>
                <p>Your order is on its way! Track: BLZ${order.id}2024</p>
            </div>
        ` : ''}
        
        ${order.status === 'delivered' ? `
            <div class="order-delivered">
                <div class="delivered-info">
                    <i class="fas fa-check-circle"></i>
                    <span>Order Delivered</span>
                </div>
                <p>Thank you for shopping with Blaze Department Store!</p>
            </div>
        ` : ''}
    `;
    
    return div;
}

function getStatusIcon(status) {
    switch (status) {
        case 'pending':
            return '<i class="fas fa-clock"></i>';
        case 'confirmed':
            return '<i class="fas fa-check-circle"></i>';
        case 'shipped':
            return '<i class="fas fa-truck"></i>';
        case 'delivered':
            return '<i class="fas fa-box"></i>';
        default:
            return '<i class="fas fa-clock"></i>';
    }
}

// Support Functions
function renderSupport() {
    renderTickets();
}

function handleSupportTicket(e) {
    e.preventDefault();
    
    const subject = document.getElementById('ticket-subject').value;
    const message = document.getElementById('ticket-message').value;
    const priority = document.getElementById('ticket-priority').value;

    // Show success message
    const form = document.getElementById('support-form');
    const success = document.getElementById('ticket-success');
    
    form.style.display = 'none';
    success.style.display = 'block';

    // Reset form after 3 seconds
    setTimeout(() => {
        form.style.display = 'block';
        success.style.display = 'none';
        form.reset();
    }, 3000);

    showNotification('Support ticket submitted successfully!');
}

function renderTickets() {
    const ticketsList = document.getElementById('tickets-list');
    if (!ticketsList) return;

    if (mockTickets.length === 0) {
        ticketsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-comments"></i>
                <h2>No Tickets Yet</h2>
                <p>You haven't submitted any support tickets.</p>
            </div>
        `;
        return;
    }

    ticketsList.innerHTML = mockTickets.map(ticket => `
        <div class="ticket-card">
            <div class="ticket-header">
                <h3>#${ticket.id} - ${ticket.subject}</h3>
                <div class="ticket-meta">
                    <span class="status-badge status-${ticket.status}">
                        ${ticket.status.replace('-', ' ')}
                    </span>
                    <span class="ticket-date">${new Date(ticket.date).toLocaleDateString()}</span>
                </div>
            </div>
            <p class="ticket-message">${ticket.message}</p>
            <div class="ticket-footer">
                <span>Ticket ID: ${ticket.id}</span>
                <button class="btn-primary">View Details</button>
            </div>
        </div>
    `).join('');
}

// Dashboard Functions
function renderDashboard() {
    // Dashboard is already rendered in HTML
    // This function can be used to update dynamic data
}

// Utility Functions
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #28a745;
        color: white;
        padding: 16px 24px;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;

    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);

    document.body.appendChild(notification);

    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Global functions for onclick handlers
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.showProductModal = showProductModal;