const OrderManager = {
  ORDERS_KEY: 'oms_orders',
  orders: [],

  init() {
    this.loadOrders();
  },

  loadOrders() {
    this.orders = Storage.get(this.ORDERS_KEY) || [];
    return this.orders;
  },

  saveOrders() {
    Storage.set(this.ORDERS_KEY, this.orders);
  },

  getAllOrders() {
    return [...this.orders];
  },

  getOrderById(id) {
    return this.orders.find(order => order.id === id);
  },

  addOrder(orderData) {
    const validationError = this.validateOrder(orderData);
    if (validationError) {
      throw new Error(validationError);
    }

    if (this.orders.some(order => order.id === orderData.id)) {
      throw new Error('Order with this ID already exists');
    }

    const newOrder = {
      id: orderData.id || generateId(),
      customerName: sanitizeInput(orderData.customerName.trim()),
      amount: parseFloat(orderData.amount),
      status: orderData.status,
      createdDate: new Date().toISOString()
    };

    this.orders.push(newOrder);
    this.saveOrders();

    return newOrder;
  },

  updateOrder(id, orderData) {
    const index = this.orders.findIndex(order => order.id === id);

    if (index === -1) {
      throw new Error('Order not found');
    }

    const validationError = this.validateOrder(orderData, true);
    if (validationError) {
      throw new Error(validationError);
    }

    const updatedOrder = {
      ...this.orders[index],
      customerName: sanitizeInput(orderData.customerName.trim()),
      amount: parseFloat(orderData.amount),
      status: orderData.status
    };

    this.orders[index] = updatedOrder;
    this.saveOrders();

    return updatedOrder;
  },

  deleteOrder(id) {
    const index = this.orders.findIndex(order => order.id === id);

    if (index === -1) {
      throw new Error('Order not found');
    }

    const deletedOrder = this.orders[index];
    this.orders.splice(index, 1);
    this.saveOrders();

    return deletedOrder;
  },

  validateOrder(orderData, isUpdate = false) {
    if (!orderData.customerName || orderData.customerName.trim() === '') {
      return 'Customer name is required';
    }

    if (orderData.customerName.trim().length < 2) {
      return 'Customer name must be at least 2 characters';
    }

    if (orderData.customerName.trim().length > 100) {
      return 'Customer name must not exceed 100 characters';
    }

    if (!orderData.amount && orderData.amount !== 0) {
      return 'Amount is required';
    }

    const amount = parseFloat(orderData.amount);
    if (isNaN(amount)) {
      return 'Amount must be a valid number';
    }

    if (amount < 0) {
      return 'Amount cannot be negative';
    }

    if (amount > 999999999) {
      return 'Amount is too large';
    }

    if (!orderData.status) {
      return 'Status is required';
    }

    const validStatuses = ['Pending', 'Completed', 'Cancelled'];
    if (!validStatuses.includes(orderData.status)) {
      return 'Invalid status value';
    }

    return null;
  },

  filterOrders(orders, filters) {
    let filtered = [...orders];

    if (filters.status) {
      filtered = filtered.filter(order => order.status === filters.status);
    }

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(order =>
        order.customerName.toLowerCase().includes(searchTerm) ||
        order.id.toLowerCase().includes(searchTerm)
      );
    }

    return filtered;
  },

  sortOrders(orders, sortBy = 'createdDate', order = 'desc') {
    return [...orders].sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      if (sortBy === 'createdDate') {
        aValue = new Date(aValue || 0).getTime();
        bValue = new Date(bValue || 0).getTime();
      } else if (sortBy === 'amount') {
        aValue = parseFloat(aValue) || 0;
        bValue = parseFloat(bValue) || 0;
      } else if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (order === 'asc') {
        return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
      } else {
        return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
      }
    });
  },

  paginateOrders(orders, page = 1, pageSize = 10) {
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;

    return {
      orders: orders.slice(startIndex, endIndex),
      totalPages: Math.ceil(orders.length / pageSize),
      currentPage: page,
      totalOrders: orders.length,
      startIndex: startIndex + 1,
      endIndex: Math.min(endIndex, orders.length)
    };
  }
};
