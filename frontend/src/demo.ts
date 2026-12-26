/// <reference types="vite/client" />
// Demo mode: runs the POS without the Laravel API. Enabled only when VITE_DEMO=true.
import axios, { AxiosError } from 'axios';

const DEMO = {
  key: 'velo-dine',
  notice: 'Demo with sample data. Changes stay in this browser tab.\nLogin: demo@velodine.com / demo123',
};

const PERMISSIONS: Record<string, string[]> = {
  Dashboard: ['view-dashboard'],
  POS: ['access-pos', 'create-order', 'edit-order', 'delete-order'],
  'Floor Plan': ['view-floor-plan', 'manage-tables'],
  Kitchen: ['view-kitchen', 'manage-kitchen-orders'],
  Menu: ['view-menu', 'add-menu', 'edit-menu', 'delete-menu'],
  Inventory: ['view-inventory', 'add-inventory', 'edit-inventory', 'delete-inventory'],
  Reports: ['view-reports'],
  Staff: ['view-staff', 'add-staff', 'edit-staff', 'delete-staff'],
  Security: ['manage-permissions'],
};
// Demo menu photos, served by the Unsplash CDN (free Unsplash License).
const PHOTOS: Record<string, string> = {
  'Chicken Wings': '1608039755401-742074f0548d',
  'Mozzarella Sticks': '1734774924912-dcbb467f8599',
  'Classic Beef Burger': '1568901346375-23c9450c58cd',
  'Chicken Karahi (Half)': '1603496987351-f84a3ba5ec85',
  'Grilled Chicken Salad': '1666599028424-e316d4e34aa6',
  'Chicken Tikka': '1727280376746-b89107a5b0df',
  'Seekh Kebab (4 pcs)': '1708782341231-426344114ace',
  'Malai Boti': '1781332150932-e4af32932ee9',
  'Fresh Lime Soda': '1651993737174-6890c1daef5b',
  'Iced Caramel Latte': '1527678357412-ef45dfbd9ecc',
  'Doodh Patti': '1555251415-4716d9d0b8af',
  'Chocolate Lava Cake': '1617305855058-336d24456869',
  'Gulab Jamun': '1593701461250-d7b22dfd3a77',
};
// Zoom in on dishes that are small in the original photo.
const PHOTO_CROP: Record<string, string> = { 'Gulab Jamun': 'focalpoint&fp-x=0.52&fp-y=0.48&fp-z=1.8' };
const photoOf = (name: string) =>
  `https://images.unsplash.com/photo-${PHOTOS[name]}?auto=format&fit=crop&w=640&h=480&q=75&crop=${PHOTO_CROP[name] ?? 'entropy'}`;

const titleCase = (slug: string) => slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
const numbered = (rows: any[]) => rows.map((row, i) => ({ id: i + 1, ...row }));

function seed() {
  const permissions = numbered(Object.entries(PERMISSIONS)
    .flatMap(([module, slugs]) => slugs.map((slug) => ({ permission_name: titleCase(slug), slug, module }))));
  const idsFor = (...slugs: string[]) => permissions.filter((p) => slugs.includes(p.slug)).map((p) => p.id);
  const roles = numbered([
    { role_name: 'ADMIN', permission_ids: permissions.map((p) => p.id) },
    { role_name: 'CASHIER', permission_ids: idsFor('view-dashboard', 'access-pos', 'create-order', 'edit-order', 'view-floor-plan') },
    { role_name: 'CHEF', permission_ids: idsFor('view-dashboard', 'view-kitchen', 'manage-kitchen-orders') },
  ]);
  const users = numbered([
    { name: 'Demo Admin', email: 'demo@velodine.com', role_id: 1 },
    { name: 'Demo Cashier', email: 'cashier@velodine.com', role_id: 2 },
    { name: 'Demo Chef', email: 'chef@velodine.com', role_id: 3 },
  ]).map((u) => ({ ...u, permission_ids: [...roles[u.role_id - 1].permission_ids] }));

  const categories = numbered(['Appetizers', 'Main Course', 'BBQ', 'Beverages', 'Desserts', 'Kitchen Supplies'].map((name) => ({ name })));
  const products = numbered(([
    ['Chicken Wings', 650, 1], ['Mozzarella Sticks', 590, 1], ['Classic Beef Burger', 850, 2], ['Chicken Karahi (Half)', 1450, 2],
    ['Grilled Chicken Salad', 780, 2], ['Chicken Tikka', 520, 3], ['Seekh Kebab (4 pcs)', 760, 3], ['Malai Boti', 890, 3],
    ['Fresh Lime Soda', 220, 4], ['Iced Caramel Latte', 480, 4], ['Doodh Patti', 150, 4], ['Chocolate Lava Cake', 560, 5], ['Gulab Jamun', 240, 5],
  ] as [string, number, number][]).map(([name, price, category_id]) => ({
    name, price, category_id, is_deal: false, is_available: name !== 'Iced Caramel Latte', image: photoOf(name),
  })));

  const floors = numbered([{ name: 'Main Dining' }, { name: 'VIP Lounge' }]);
  const tables = numbered(([['101', 4, 1], ['102', 2, 1], ['103', 4, 1], ['104', 6, 1], ['105', 8, 1], ['V-01', 6, 2], ['V-02', 10, 2]] as [string, number, number][])
    .map(([table_number, seating_capacity, floor_id]) => ({ table_number, seating_capacity, floor_id, status: 'available', merge_id: null })));

  const orders: any[] = [];
  const addOrder = (minutesAgo: number, status: string, kitchen_status: string, table_id: number | null, card: number | null, items: [number, number][]) => {
    const lines = numbered(items.map(([product_id, quantity]) => ({ product_id, quantity, price: products[product_id - 1].price })));
    orders.push({
      id: orders.length + 1, table_id, status, kitchen_status, items: lines,
      total_amount: lines.reduce((sum, l) => sum + l.price * l.quantity, 0),
      order_type: table_id ? 'dine-in' : 'takeaway', customer_name: table_id ? 'Table Order' : 'Walking Customer', served_by: 'Demo Cashier',
      payment_method: orders.length % 3 ? 'cash' : 'card', is_split: false, split_count: null, merged_into_table_id: null,
      card_number: card, card_assigned_at: card ? ago(minutesAgo) : null, kitchen_started_at: ago(minutesAgo),
      kitchen_ready_at: ['ready', 'served'].includes(kitchen_status) ? ago(minutesAgo - 12) : null,
      created_at: ago(minutesAgo), updated_at: ago(minutesAgo),
    });
    if (table_id && status !== 'paid') tables[table_id - 1].status = 'occupied';
  };
  for (let i = 24; i > 0; i -= 1) {
    addOrder(i * 420, 'paid', 'served', i % 2 ? (i % 7) + 1 : null, null, [[(i % 8) + 1, 1 + (i % 2)], [((i * 5) % 13) + 1, 2]]);
  }
  addOrder(38, 'held', 'ready', 2, null, [[6, 2], [9, 2]]);
  addOrder(14, 'held', 'sent', 4, 12, [[4, 1], [7, 2], [11, 4]]);
  addOrder(8, 'held', 'sent', 6, 27, [[8, 3], [2, 1], [9, 5]]);
  addOrder(4, 'pending', 'sent', null, null, [[3, 2], [1, 1]]);

  const suppliers = numbered([
    { name: 'Sample Poultry Co.', contact_person: 'Sample Contact', phone: '0300 0000001', email: 'poultry@example.com', address: 'Sargodha', status: 'active' },
    { name: 'Sample Fresh Produce', contact_person: 'Sample Contact', phone: '0300 0000002', email: 'produce@example.com', address: 'Lahore', status: 'active' },
  ]);
  const stocks = numbered(([
    ['Chicken', 'kg', 60, 22, 10, 680, 1], ['Beef Mince', 'kg', 25, 19, 8, 1250, 1], ['Tomatoes', 'kg', 30, 12, 6, 120, 2],
    ['Cooking Oil', 'ltr', 40, 15, 10, 560, 2], ['Burger Buns', 'pcs', 120, 120, 30, 35, 2],
  ] as [string, string, number, number, number, number, number][]).map(([name, unit, opening_quantity, issued_quantity, min_stock_level, price_per_unit, supplier_id]) => ({
    name, unit, opening_quantity, issued_quantity, min_stock_level, price_per_unit, supplier_id, category_id: 6, expiry_date: null, created_at: ago(9000),
  }))).map(computeStock);
  const issued = numbered(stocks.map((s) => ({ stock_id: s.id, issued_qty: s.issued_quantity, unit: s.unit, notes: 'Daily prep', issued_at: ago(300), created_at: ago(300) })));

  const staff_roles = numbered(['Head Chef', 'Floor Manager', 'Cashier', 'Waiter'].map((role_name) => ({ role_name })));
  const staff = numbered(([['Sample Chef', 1, 95000], ['Sample Manager', 2, 85000], ['Sample Cashier', 3, 48000], ['Sample Waiter', 4, 38000]] as [string, number, number][])
    .map(([full_name, role_id, salary], i) => ({
      full_name, role_id, salary, email: `staff${i + 1}@example.com`, phone_number: '0300 0000000', cnic_number: '', address: 'Sargodha',
      emergency_contact: '', status: i === 3 ? 'inactive' : 'active', joining_date: ago((i + 4) * 60 * 1440),
      profile_image: null, cnic_front_image: null, cnic_back_image: null,
    })));

  return { permissions, roles, users, categories, products, floors, tables, orders, suppliers, stocks, issued, staff_roles, staff };
}

function computeStock(stock: any) {
  const current_balance = stock.opening_quantity - stock.issued_quantity;
  return Object.assign(stock, {
    current_balance,
    total_price: current_balance * stock.price_per_unit,
    status: current_balance <= 0 ? 'out_of_stock' : current_balance <= stock.min_stock_level ? 'low_stock' : 'in_stock',
  });
}

const find = (rows: any[], id: any) => rows.find((r) => r.id === Number(id)) ?? null;
const newest = (rows: any[]) => [...rows].sort((a, b) => b.id - a.id);
const isOpen = (order: any) => ['pending', 'held'].includes(order.status);

const productView = (p: any) => ({ ...p, category: find(db.categories, p.category_id) });
const tableView = (t: any) => ({
  ...t,
  floor: find(db.floors, t.floor_id),
  order_started_at: openOrderFor(groupOf(t))?.created_at ?? null,
});
const orderView = (o: any) => ({
  ...o,
  items: o.items.map((item: any) => ({ ...item, order_id: o.id, product: find(db.products, item.product_id) })),
  table: find(db.tables, o.table_id),
});
const stockView = (s: any) => ({ ...s, supplier: find(db.suppliers, s.supplier_id), category: find(db.categories, s.category_id) });
const staffView = (s: any) => ({ ...s, role: find(db.staff_roles, s.role_id) });
const permissionsOf = (ids: number[]) => db.permissions.filter((p: any) => ids.includes(p.id));
const roleView = ({ permission_ids, ...role }: any) => ({ ...role, permissions: permissionsOf(permission_ids) });
const userView = ({ permission_ids, ...user }: any) => {
  const role = find(db.roles, user.role_id);
  return { ...user, role: role && roleView(role), permissions: permissionsOf(permission_ids) };
};
const groupOf = (table: any) => (table?.merge_id ? db.tables.filter((t: any) => t.merge_id === table.merge_id) : table ? [table] : []);
const openOrderFor = (tables: any[]) => newest(db.orders).find((o) => isOpen(o) && tables.some((t) => t.id === o.table_id));

function requireUnique(rows: any[], field: string, value: any, exceptId = 0) {
  if (rows.some((r) => r.id !== exceptId && String(r[field]).toLowerCase() === String(value).toLowerCase())) {
    const message = `The ${field.replace('_', ' ')} has already been taken.`;
    throw new ApiError(422, message, { [field]: [message] });
  }
}

function insert(rows: any[], fields: any) {
  const row = { ...fields, id: nextId(rows), created_at: ago(0), updated_at: ago(0) };
  rows.push(row);
  return row;
}

const productFields = (body: any) => ({ ...body, price: Number(body.price), category_id: Number(body.category_id) });
const saveProduct: Handler = ({ body }, id) => {
  const product = byId(db.products, id);
  if ('is_available' in body) product.is_available = [true, 1, '1', 'true'].includes(body.is_available);
  else Object.assign(product, productFields(body));
  return productView(product);
};

const staffFields = ({ id, role, ...body }: any) => ({ ...body, role_id: Number(body.role_id), salary: Number(body.salary) });
const saveStaff: Handler = ({ body }, id) => {
  requireUnique(db.staff, 'email', body.email, id);
  return { message: 'Staff updated successfully', data: Object.assign(byId(db.staff, id), staffFields(body)) };
};

const stockFields = (body: any) => {
  const out = { ...body };
  for (const key of ['opening_quantity', 'min_stock_level', 'price_per_unit', 'supplier_id', 'category_id']) {
    if (key in out) out[key] = Number(out[key] || 0);
  }
  return out;
};

function userFields(body: any, exceptId = 0) {
  requireUnique(db.users, 'email', body.email, exceptId);
  if (!body.role_id) throw new ApiError(422, 'Please select a primary role first!');
  if (!body.permissions?.length) throw new ApiError(422, 'At least one permission must be granted to authorize personnel.');
  return { name: body.name, email: body.email, role_id: Number(body.role_id), permission_ids: body.permissions.map(Number) };
}

const routes: Record<string, Handler> = {
  'POST /login': ({ body }) => {
    if (body.email !== 'demo@velodine.com' || body.password !== 'demo123') {
      throw new ApiError(401, 'Use the demo login: demo@velodine.com / demo123');
    }
    return { user: userView(db.users[0]), token: 'demo' };
  },
  'POST /logout': () => ({ message: 'Logged out!' }),

  // Menu
  'GET /products': (req) => {
    const rows = newest(db.products).map(productView);
    return req.query.has('all_items') ? paginate(rows, req) : rows.filter((p) => p.is_available);
  },
  'POST /products': ({ body }) => productView(insert(db.products, { image: null, is_deal: false, is_available: true, ...productFields(body) })),
  'POST /products/:id': saveProduct,
  'PUT /products/:id': saveProduct,
  'DELETE /products/:id': (_req, id) => { removeById(db.products, id); return { message: 'Product deleted successfully' }; },
  'GET /categories': () => db.categories,
  'GET /get-categories': () => db.categories,
  'POST /categories': ({ body }) => { requireUnique(db.categories, 'name', body.name); return insert(db.categories, { name: body.name }); },

  // Orders
  'GET /orders': ({ query }) => {
    if (query.has('get_busy_cards')) {
      const limit = ago(20);
      return db.orders.filter((o: any) => isOpen(o) && o.card_number && o.card_assigned_at >= limit).map((o: any) => o.card_number);
    }
    if (query.get('table_id')) {
      const order = openOrderFor(groupOf(find(db.tables, query.get('table_id'))));
      return order ? orderView(order) : '';
    }
    return newest(db.orders).map(orderView);
  },
  'POST /orders': ({ body }) => {
    const group = groupOf(find(db.tables, body.table_id));
    const order_type = body.order_type || (body.table_id ? 'dine-in' : 'takeaway');
    const card_number = order_type === 'dine-in' ? body.card_number ?? null : null;
    const fields = {
      total_amount: body.total_amount, status: body.status, order_type, card_number,
      customer_name: body.customer_name, served_by: body.served_by || 'System', payment_method: body.payment_method || 'cash',
      kitchen_status: 'sent', card_assigned_at: card_number ? ago(0) : null, updated_at: ago(0),
      items: numbered(body.cart.map((i: any) => ({ product_id: i.product_id ?? i.id, quantity: i.quantity, price: i.price }))),
    };
    const existing = openOrderFor(group);
    const order = existing
      ? Object.assign(existing, fields)
      : insert(db.orders, {
        ...fields, table_id: body.table_id ? Number(body.table_id) : null, kitchen_started_at: ago(0), kitchen_ready_at: null,
        merged_into_table_id: null, is_split: false, split_count: null,
      });
    const paid = body.status === 'paid';
    group.forEach((t: any) => Object.assign(t, paid ? { status: 'available', merge_id: null } : { status: 'occupied' }));
    if (paid && group.length) Object.assign(order, { kitchen_status: 'served', kitchen_ready_at: order.kitchen_ready_at ?? ago(0) });
    return orderView(order);
  },
  'GET /orders/:id': (_req, id) => orderView(byId(db.orders, id)),
  'DELETE /orders/:id': (_req, id) => { removeById(db.orders, id); return { message: 'Deleted' }; },
  'POST /orders/:id/split': ({ body }, id) => {
    const order = Object.assign(byId(db.orders, id), { is_split: true, split_count: Number(body.parts) });
    return {
      message: 'Bill split calculated successfully',
      data: { original_total: order.total_amount, parts: order.split_count, per_person: Math.round((order.total_amount / order.split_count) * 100) / 100 },
    };
  },

  // Kitchen
  'GET /kitchen-orders': ({ query }) => {
    const type = query.get('type');
    return db.orders.filter((o: any) => ['sent', 'preparing', 'pending'].includes(o.kitchen_status) && o.status !== 'paid'
      && (!type || type === 'all' || o.order_type === type)).map(orderView);
  },
  'PUT /kitchen-orders/:id': ({ body }, id) => {
    const status = body.status || 'ready';
    Object.assign(byId(db.orders, id), { kitchen_status: status, kitchen_ready_at: ago(0) });
    return { success: true, message: 'Order updated successfully', status };
  },
  'GET /kitchen-history': (req) => paginate(db.orders.filter((o: any) => o.kitchen_status === 'ready')
    .sort((a: any, b: any) => String(b.kitchen_ready_at).localeCompare(String(a.kitchen_ready_at))).map(orderView), req, 12),
  'PUT /kitchen-history/:id': (_req, id) => {
    Object.assign(byId(db.orders, id), { kitchen_status: 'preparing', kitchen_ready_at: null });
    return { success: true, message: 'Order moved back to kitchen' };
  },
  'GET /kitchen-stock': () => db.stocks.map((s: any) => {
    const entries = db.issued.filter((i: any) => i.stock_id === s.id);
    return {
      stock_id: s.id, item_name: s.name, category_name: find(db.categories, s.category_id)?.name ?? 'General', unit: s.unit,
      total_qty: entries.reduce((sum: number, i: any) => sum + i.issued_qty, 0), last_issued_at: newest(entries)[0]?.issued_at,
    };
  }).filter((s: any) => s.last_issued_at),

  // Floor plan
  'GET /floors': () => db.floors,
  'POST /floors': ({ body }) => { requireUnique(db.floors, 'name', body.name); return insert(db.floors, { name: body.name }); },
  'GET /tables': () => db.tables.map(tableView),
  'GET /tables?/:id': (_req, id) => tableView(byId(db.tables, id)),
  'POST /tables': ({ body }) => {
    requireUnique(db.tables, 'table_number', body.table_number);
    const data = insert(db.tables, { ...body, floor_id: Number(body.floor_id), seating_capacity: Number(body.seating_capacity), merge_id: null });
    return { message: 'Table Created', data };
  },
  'PUT /tables/:id': ({ body }, id) => {
    const table = Object.assign(byId(db.tables, id), body, { id });
    table.floor_id = Number(table.floor_id);
    table.seating_capacity = Number(table.seating_capacity);
    return { message: 'Table updated', data: table };
  },
  'DELETE /tables/:id': (_req, id) => {
    if (byId(db.tables, id).status === 'occupied') throw new ApiError(422, 'Occupied table delete nahi ho sakti!');
    removeById(db.tables, id);
    return { message: 'Table deleted' };
  },
  'POST /tables/transfer': ({ body }) => {
    const from = byId(db.tables, body.from_table_id);
    const to = byId(db.tables, body.to_table_id);
    if (to.status !== 'available') throw new ApiError(422, 'Target table is already occupied!');
    const order = openOrderFor([from]);
    if (order) Object.assign(order, { table_id: to.id, transferred_from_table_id: from.id });
    Object.assign(to, { status: order ? 'occupied' : from.status, merge_id: from.merge_id });
    Object.assign(from, { status: 'available', merge_id: null });
    return { message: 'Table transferred successfully' };
  },
  'POST /tables/merge': ({ body }) => {
    const first = byId(db.tables, body.primary_table_id);
    const second = byId(db.tables, body.secondary_table_id);
    if (first.merge_id || second.merge_id) throw new ApiError(422, 'Already merged!');
    db.orders.filter((o: any) => isOpen(o) && o.table_id === second.id)
      .forEach((o: any) => Object.assign(o, { table_id: first.id, merged_into_table_id: first.id }));
    [first, second].forEach((t) => Object.assign(t, { merge_id: first.id, status: 'occupied' }));
    return { message: 'Tables merged and marked as occupied' };
  },
  'POST /tables/unmerge': ({ body }) => {
    const table = byId(db.tables, body.table_id);
    if (!table.merge_id) throw new ApiError(422, 'Table is not merged');
    const main = table.merge_id;
    const order = openOrderFor([byId(db.tables, main)]);
    groupOf(table).forEach((t: any) => Object.assign(t, { merge_id: null, status: order && t.id === main ? 'occupied' : 'available' }));
    return { message: 'Table unmerged' };
  },

  // Inventory and suppliers
  'GET /stocks': () => newest(db.stocks).map(stockView),
  'POST /stocks': ({ body }) => stockView(computeStock(insert(db.stocks, { ...stockFields(body), issued_quantity: 0 }))),
  'PUT /stocks/:id': ({ body }, id) => stockView(computeStock(Object.assign(byId(db.stocks, id), stockFields(body), { id }))),
  'DELETE /stocks/:id': (_req, id) => { removeById(db.stocks, id); return { message: 'Stock deleted successfully' }; },
  'POST /stocks/:id/transaction': ({ body }, id) => {
    const stock = byId(db.stocks, id);
    const quantity = Number(body.quantity);
    if (body.type !== 'in' && stock.current_balance < quantity) throw new ApiError(422, 'Insufficient balance');
    stock.opening_quantity += body.type === 'in' ? quantity : -quantity;
    return stockView(computeStock(stock));
  },
  'POST /inventory/issued': ({ body }) => {
    const stock = byId(db.stocks, body.stock_id);
    const quantity = Number(body.quantity);
    if (stock.current_balance < quantity) {
      throw new ApiError(422, `Store mein sirf ${stock.current_balance} ${stock.unit} bacha hai!`);
    }
    stock.issued_quantity += quantity;
    computeStock(stock);
    const data = insert(db.issued, { stock_id: stock.id, issued_qty: quantity, unit: stock.unit, notes: body.notes, issued_at: ago(0) });
    return { status: 'success', message: 'Stock successfully issued to kitchen!', data };
  },
  'GET /suppliers': () => db.suppliers,
  'GET /get-suppliers': () => db.suppliers,
  'POST /suppliers': ({ body }) => insert(db.suppliers, body),
  'PUT /suppliers/:id': ({ body }, id) => Object.assign(byId(db.suppliers, id), body, { id }),
  'DELETE /suppliers/:id': (_req, id) => { removeById(db.suppliers, id); return { message: 'Supplier deleted' }; },

  // Staff
  'GET /staff': (req) => paginate(db.staff.map(staffView), req),
  'POST /staff': ({ body }) => {
    requireUnique(db.staff, 'email', body.email);
    return { message: 'Staff added successfully', data: insert(db.staff, staffFields(body)) };
  },
  'POST /staff/:id': saveStaff,
  'PUT /staff/:id': saveStaff,
  'DELETE /staff/:id': (_req, id) => { removeById(db.staff, id); return { message: 'Staff deleted successfully' }; },
  'GET /staff-roles': () => db.staff_roles,
  'POST /staff-roles': ({ body }) => {
    requireUnique(db.staff_roles, 'role_name', body.role_name);
    return { message: 'Role created', data: insert(db.staff_roles, { role_name: body.role_name }) };
  },
  'DELETE /staff-roles/:id': (_req, id) => {
    if (db.staff.some((s: any) => s.role_id === id)) throw new ApiError(422, 'Cannot delete role with assigned staff');
    removeById(db.staff_roles, id);
    return { message: 'Role deleted' };
  },

  // Access control
  'GET /users': () => newest(db.users).map(userView),
  'POST /users': ({ body }) => ({ message: 'Personnel Authorized Successfully! ✅', user: userView(insert(db.users, userFields(body))) }),
  'PUT /users/:id': ({ body }, id) => {
    Object.assign(byId(db.users, id), userFields(body, id));
    return { message: 'Identity Updated Successfully!' };
  },
  'DELETE /users/:id': (_req, id) => { removeById(db.users, id); return { message: 'Identity Terminated.' }; },
  'GET /roles': () => ({ roles: newest(db.roles).map(roleView), permissions: db.permissions }),
  'GET /roles/:id': (_req, id) => byId(db.roles, id).permission_ids,
  'POST /roles': ({ body }) => {
    requireUnique(db.roles, 'role_name', body.role_name);
    const role = insert(db.roles, { role_name: body.role_name.toUpperCase(), permission_ids: (body.permissions || []).map(Number) });
    return { message: 'New authority established with permissions!', role: roleView(role) };
  },
  'PUT /roles/:id': ({ body }, id) => {
    requireUnique(db.roles, 'role_name', body.role_name, id);
    byId(db.roles, id).role_name = body.role_name.toUpperCase();
    return { message: 'Authority label updated!' };
  },
  'POST /roles/:id/sync': ({ body }, id) => {
    byId(db.roles, id).permission_ids = (body.permissions || []).map(Number);
    return { message: 'Permissions updated successfully!' };
  },
  'DELETE /roles/:id': (_req, id) => {
    if (db.users.some((u: any) => u.role_id === id)) throw new ApiError(422, 'Cannot delete a role that is in use.');
    removeById(db.roles, id);
    return { message: 'Role terminated successfully.' };
  },
  'GET /role-permissions': () => ({
    roles: db.roles.map(({ id, role_name }: any) => ({ id, role_name })),
    permissions: db.permissions,
    matrix: Object.fromEntries(db.roles.map((r: any) => [r.id, r.permission_ids])),
  }),
  'POST /role-permissions/sync': ({ body }) => {
    Object.entries(body.matrix).forEach(([id, ids]) => { byId(db.roles, id).permission_ids = (ids as any[]).map(Number); });
    return { message: 'Security settings updated successfully!' };
  },
};

// ---------------------------------------------------------------------------
// In-browser API. Requests to /api never leave the page; changes live in
// sessionStorage, so every visitor gets a private copy that resets with the tab.
// ---------------------------------------------------------------------------
type Req = { method: string; path: string; query: URLSearchParams; body: any; token: string };
type Handler = (req: Req, ...ids: number[]) => any;

class ApiError extends Error {
  constructor(public status: number, message: string, public errors?: Record<string, string[]>) {
    super(message);
  }
}

const DB_KEY = `${DEMO.key}-demo-db-v2`;
let db: any;

function loadDb() {
  try {
    const saved = sessionStorage.getItem(DB_KEY);
    if (saved) return JSON.parse(saved);
  } catch { /* storage unavailable: use fresh data */ }
  return seed();
}

function saveDb() {
  try { sessionStorage.setItem(DB_KEY, JSON.stringify(db)); } catch { /* keep in memory only */ }
}

const nextId = (rows: any[]) => rows.reduce((max, row) => Math.max(max, row.id), 0) + 1;
const byId = (rows: any[], id: any) => {
  const row = rows.find((r) => r.id === Number(id));
  if (!row) throw new ApiError(404, 'Record not found.');
  return row;
};
const removeById = (rows: any[], id: any) => rows.splice(rows.indexOf(byId(rows, id)), 1);
const ago = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString();

function paginate(rows: any[], req: Req, perPage = 10) {
  const total = rows.length;
  const last_page = Math.max(1, Math.ceil(total / perPage));
  const current_page = Math.min(last_page, Math.max(1, Number(req.query.get('page')) || 1));
  const start = (current_page - 1) * perPage;
  const data = rows.slice(start, start + perPage);
  return {
    data, current_page, last_page, per_page: perPage, total,
    from: total ? start + 1 : null, to: total ? start + data.length : null,
  };
}

const readFile = (file: File) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result));
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(file);
});

async function parseBody(body: any) {
  if (!body) return {};
  if (typeof body === 'string') {
    try { return JSON.parse(body); } catch { return {}; }
  }
  if (body instanceof FormData) {
    const out: any = {};
    for (const [key, value] of body.entries()) {
      out[key] = value instanceof File ? await readFile(value) : value;
    }
    return out;
  }
  return body;
}

async function handle(method: string, url: string, rawBody: any, auth = '') {
  const { pathname, searchParams } = new URL(url, window.location.origin);
  const path = pathname.replace(/^\/api/, '');
  const body = await parseBody(rawBody);
  const verb = String(body._method || method).toUpperCase();
  delete body._method;
  await new Promise((resolve) => setTimeout(resolve, 150));
  db ??= loadDb();
  try {
    for (const [route, handler] of Object.entries(routes)) {
      const [routeMethod, pattern] = route.split(' ');
      if (routeMethod !== verb) continue;
      const match = path.match(new RegExp(`^${pattern.replace(/:id/g, '(\\d+)')}/?$`));
      if (!match) continue;
      const req: Req = { method: verb, path, query: searchParams, body, token: auth.replace('Bearer ', '') };
      const data = handler(req, ...match.slice(1).map(Number));
      if (verb !== 'GET') saveDb();
      return { status: verb === 'POST' ? 201 : 200, data: JSON.parse(JSON.stringify(data ?? null)) };
    }
    throw new ApiError(404, 'Not available in the demo.');
  } catch (error: any) {
    if (!(error instanceof ApiError)) throw error;
    return { status: error.status, data: { message: error.message, errors: error.errors } };
  }
}

function showNotice() {
  const box = document.createElement('div');
  box.setAttribute('role', 'note');
  box.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:99999;max-width:min(340px,calc(100vw - 24px));'
    + 'padding:10px 36px 10px 12px;border-radius:8px;background:#111827;color:#f9fafb;border:1px solid #374151;'
    + 'font:13px/1.45 system-ui,sans-serif;white-space:pre-line;text-align:left';
  box.textContent = DEMO.notice;
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = '×';
  close.setAttribute('aria-label', 'Close demo note');
  close.style.cssText = 'position:absolute;top:2px;right:4px;width:28px;height:28px;border:0;background:none;color:inherit;font-size:18px;cursor:pointer';
  close.onclick = () => {
    box.remove();
    try { sessionStorage.setItem(`${DB_KEY}-note`, '1'); } catch { /* ignore */ }
  };
  box.append(close);
  try { if (sessionStorage.getItem(`${DB_KEY}-note`)) return; } catch { /* ignore */ }
  document.body.append(box);
}

if (import.meta.env.VITE_DEMO === 'true') {
  axios.defaults.adapter = async (config: any) => {
    const url = axios.getUri({ ...config, url: config.url });
    const result = await handle(config.method || 'get', url, config.data, String(config.headers?.Authorization ?? ''));
    const response: any = { ...result, statusText: '', headers: {}, config, request: {} };
    if (result.status >= 400) {
      throw new AxiosError(`Request failed with status code ${result.status}`, AxiosError.ERR_BAD_REQUEST, config, {}, response);
    }
    return response;
  };

  // Uploaded pictures are kept as data URLs and menu photos as https URLs, while the app prefixes every image with /storage/.
  // React sets src both as an attribute and as a property, so both are handled.
  const cleanSrc = (value: string) => String(value).replace(/^\/storage\/(data:|https:)/, '$1');
  const setAttribute = HTMLImageElement.prototype.setAttribute;
  HTMLImageElement.prototype.setAttribute = function (name: string, value: string) {
    setAttribute.call(this, name, name === 'src' ? cleanSrc(value) : value);
  };
  const srcProperty = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src')!;
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    ...srcProperty,
    set(value: string) { srcProperty.set!.call(this, cleanSrc(value)); },
  });
  showNotice();
}
