document.addEventListener('DOMContentLoaded', () => {
    // تحديد عناصر الواجهة
    const form = document.getElementById('product-form');
    const productIdInput = document.getElementById('product-id');
    const productNameInput = document.getElementById('product-name');
    const purchasePriceInput = document.getElementById('purchase-price');
    const salePriceInput = document.getElementById('sale-price');
    const submitBtn = document.getElementById('submit-btn');
    const tableBody = document.querySelector('#product-table tbody');
    const searchInput = document.getElementById('search-input');
    const totalProfitDisplay = document.getElementById('total-profit');

    // تحميل البيانات من localStorage عند بدء تشغيل التطبيق
    let products = JSON.parse(localStorage.getItem('products')) || [];
    let editingId = null;

    // دالة لحساب وعرض إجمالي الأرباح
    const calculateTotalProfit = (productList) => {
        const totalProfit = productList.reduce((sum, product) => {
            return sum + (parseFloat(product.salePrice) - parseFloat(product.purchasePrice));
        }, 0);
        totalProfitDisplay.textContent = `إجمالي الأرباح: ${totalProfit.toFixed(2)}`;
    };

    // دالة لعرض المنتجات في الجدول
    const renderProducts = (productList) => {
        tableBody.innerHTML = '';
        productList.forEach(product => {
            const profit = parseFloat(product.salePrice) - parseFloat(product.purchasePrice);
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${product.name}</td>
                <td>${product.purchasePrice}</td>
                <td>${product.salePrice}</td>
                <td>${profit.toFixed(2)}</td>
                <td>
                    <button class="edit-btn" data-id="${product.id}">تعديل</button>
                    <button class="delete-btn" data-id="${product.id}">حذف</button>
                </td>
            `;
            tableBody.appendChild(row);
        });
        calculateTotalProfit(products);
    };

    // دالة لحفظ البيانات في localStorage
    const saveProducts = () => {
        localStorage.setItem('products', JSON.stringify(products));
    };

    // إضافة أو تعديل منتج
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const newProduct = {
            name: productNameInput.value,
            purchasePrice: parseFloat(purchasePriceInput.value),
            salePrice: parseFloat(salePriceInput.value)
        };

        if (editingId) {
            // تعديل منتج موجود
            const productIndex = products.findIndex(p => p.id === editingId);
            if (productIndex !== -1) {
                products[productIndex] = { ...products[productIndex], ...newProduct };
            }
            editingId = null;
            submitBtn.textContent = 'إضافة';
        } else {
            // إضافة منتج جديد
            newProduct.id = Date.now(); // إنشاء معرف فريد
            products.push(newProduct);
        }

        saveProducts();
        renderProducts(products);
        form.reset();
    });

    // حذف وتعديل المنتجات
    tableBody.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-btn')) {
            const productId = parseInt(e.target.dataset.id);
            if (confirm('هل أنت متأكد من حذف هذه القطعة؟')) {
                products = products.filter(p => p.id !== productId);
                saveProducts();
                renderProducts(products);
            }
        }

        if (e.target.classList.contains('edit-btn')) {
            const productId = parseInt(e.target.dataset.id);
            const productToEdit = products.find(p => p.id === productId);

            if (productToEdit) {
                productNameInput.value = productToEdit.name;
                purchasePriceInput.value = productToEdit.purchasePrice;
                salePriceInput.value = productToEdit.salePrice;
                editingId = productId;
                submitBtn.textContent = 'تعديل';
            }
        }
    });

    // البحث عن منتج
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filteredProducts = products.filter(product =>
            product.name.toLowerCase().includes(searchTerm)
        );
        renderProducts(filteredProducts);
    });

    // عرض المنتجات عند تحميل الصفحة
    renderProducts(products);
});
