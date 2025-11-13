const express = require('express');
const { Sequelize, DataTypes, Op } = require('sequelize');
const cors = require('cors');
const morgan = require("morgan");
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
// ---- Import routes 
const userRoutes = require('./routes/user.routes');
const cartRoutes = require("./routes/cart.routes");
const bookRoutes = require("./routes/book.routes");


dotenv.config();

const app = express();
// ---- Middlewares cơ bản
app.use(cors());
app.use(express.json());
app.use(morgan("dev")); // log request chuẩn REST
app.use((req, res, next) => {
  res.header('Access-Control-Expose-Headers', 'Content-Range');
  next();
});

//-- Routes
app.use("/api/users", userRoutes);
app.use("/api/cart", cartRoutes);



// ---- Kết nối MySQL + bật log SQL
const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASS, {
  host: process.env.DB_HOST || 'localhost',
  dialect: 'mysql',
  logging: (msg) => console.log('[SQL]', msg), // bật log SQL để thấy câu lệnh + lỗi
});

// ----------------- Models -----------------
const Book = sequelize.define('Book', {
  book_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  // thêm FK cho đúng associations + include
  author_id: DataTypes.INTEGER,
  publisher_id: DataTypes.INTEGER,
  category_id: DataTypes.INTEGER,

  title: DataTypes.STRING,
  isbn: DataTypes.STRING,
  description: DataTypes.TEXT,
  price: DataTypes.DECIMAL(10, 2),
  discount_percentage: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0 },
  publication_year: DataTypes.INTEGER,
  stock_quantity: DataTypes.INTEGER,
  image_url: DataTypes.STRING,
}, { tableName: 'books', timestamps: false });

const Author = sequelize.define('Author', {
  author_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: DataTypes.STRING,
}, { tableName: 'authors', timestamps: false });


const User = require("./models/user.model")(sequelize, DataTypes); // 

const Order = sequelize.define('Order', {
  order_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: DataTypes.INTEGER,
  order_date: DataTypes.DATE,
  status: DataTypes.STRING,
  total_amount: DataTypes.DECIMAL(10, 2),
  shipping_address: DataTypes.STRING,
}, { tableName: 'orders', timestamps: false });

const Cart = sequelize.define('Cart', {
  cart_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: DataTypes.INTEGER,
  book_id: DataTypes.INTEGER,
  quantity: DataTypes.INTEGER,
}, { tableName: 'carts', timestamps: false });

const Publisher = sequelize.define('Publisher', {
  publisher_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: DataTypes.STRING,
  address: DataTypes.STRING,
  website: DataTypes.STRING,
}, { tableName: 'publishers', timestamps: false });

const Category = sequelize.define('Category', {
  category_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: DataTypes.STRING,
  description: DataTypes.TEXT,
}, { tableName: 'categories', timestamps: false });

const OrderItem = sequelize.define('OrderItem', {
  order_item_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  order_id: DataTypes.INTEGER,
  book_id: DataTypes.INTEGER,
  quantity: DataTypes.INTEGER,
  price_at_purchase: DataTypes.DECIMAL(10, 2),
}, { tableName: 'order_items', timestamps: false });

const Payment = sequelize.define('Payment', {
  payment_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  order_id: DataTypes.INTEGER,
  payment_method: DataTypes.STRING,
  amount: DataTypes.DECIMAL(10,2),
  payment_date: DataTypes.DATE,
  status: DataTypes.STRING,
}, { tableName: 'payments', timestamps: false });

const Review = sequelize.define('Review', {
  review_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  book_id: DataTypes.INTEGER,
  user_id: DataTypes.INTEGER,
  rating: DataTypes.INTEGER,
  comment: DataTypes.TEXT,
  review_date: DataTypes.DATE,
}, { tableName: 'reviews', timestamps: false });

// ----------------- Associations -----------------
Book.belongsTo(Author, { foreignKey: 'author_id' });
Book.belongsTo(Publisher, { foreignKey: 'publisher_id' });
Book.belongsTo(Category, { foreignKey: 'category_id' });

Cart.belongsTo(Book, { foreignKey: 'book_id' });
Cart.belongsTo(User, { foreignKey: 'user_id' });

Order.hasMany(OrderItem, { foreignKey: 'order_id' });
Order.hasOne(Payment, { foreignKey: 'order_id' });
Order.belongsTo(User, { foreignKey: 'user_id' });

Review.belongsTo(Book, { foreignKey: 'book_id' });
Review.belongsTo(User, { foreignKey: 'user_id' });

// ----------------- Helpers -----------------
const mapWithId = (record) => {
  if (!record) return record;
  const obj = record.toJSON ? record.toJSON() : record;
  obj.id = obj.id || obj.ID || obj.book_id || obj.user_id || obj.order_id || obj.cart_id || obj.review_id;
  
  // Calculate discounted price for books
  if (obj.price && obj.discount_percentage) {
    const originalPrice = parseFloat(obj.price);
    const discountPercent = parseFloat(obj.discount_percentage);
    const discountedPrice = originalPrice * (1 - discountPercent / 100);
    
    obj.original_price = originalPrice;
    obj.discounted_price = Math.round(discountedPrice * 100) / 100; // Round to 2 decimal places
    obj.discount_amount = Math.round((originalPrice - discountedPrice) * 100) / 100;
    obj.has_discount = discountPercent > 0;
  } else if (obj.price) {
    obj.original_price = parseFloat(obj.price);
    obj.discounted_price = parseFloat(obj.price);
    obj.discount_amount = 0;
    obj.has_discount = false;
  }
  
  return obj;
};

const oneWithId = (record) => record ? mapWithId(record) : null;

/**
 * parseFilter: react-admin gửi filter dạng string JSON → cần parse
 */
const parseFilter = (filter) => {
  if (!filter) return {};
  if (typeof filter === 'string') {
    try {
      return JSON.parse(filter);
    } catch {
      return {};
    }
  }
  return filter;
};

const buildWhere = (filter = {}) => {
  const where = {};
  for (let key in filter) {
    const value = filter[key];
    if (value === undefined || value === null) continue;
    if (typeof value === 'string') {
      where[key] = { [Op.like]: `%${value}%` };
    } else {
      where[key] = value;
    }
  }
  return where;
};

/**
 * buildSort: map 'id' -> 'book_id' cho /api/books (tránh Unknown column)
 * Có thể mở rộng mapping cho entity khác nếu cần
 */
const mapSortField = (resource, field) => {
  if (!field) return null;
  if (resource === 'books' && field === 'id') return 'book_id';
  if (resource === 'orders' && field === 'id') return 'order_id';
  return field;
};

const buildSort = (field, order = 'ASC') => {
  if (!field) return [];
  return [[field, String(order).toUpperCase() === 'DESC' ? 'DESC' : 'ASC']];
};

// ----------------- Sync -----------------
sequelize.sync()
  .then(() => console.log('DB connected'))
  .catch(err => console.error('DB error:', err));

// ----------------- Logger request + timing -----------------
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms}ms)`);
  });
  next();
});

// ----------------- Health check -----------------
app.get('/health', (req, res) => res.json({ ok: true }));

// ----------------- API Routes -----------------

/**
 * GET /api/books
 * Sửa: parse filter + map _sort 'id' -> 'book_id'
 */
app.get('/api/books', async (req, res, next) => {
  try {
    const { _start = 0, _end = 10, _sort = 'id', _order = 'ASC' } = req.query;
    const start = parseInt(_start, 10);
    const end = parseInt(_end, 10);
    const limit = Math.max(end - start, 0);
    const offset = start;

    const filterObj = parseFilter(req.query.filter);
    const where = buildWhere(filterObj);

    const sortField = mapSortField('books', _sort);
    const order = buildSort(sortField, _order);

    const { rows, count } = await Book.findAndCountAll({
      where,
      limit,
      offset,
      order,
      include: [Author, Publisher, Category],
    });

    const data = rows.map(mapWithId);
    const last = start + data.length - 1;

    res.set('Content-Range', `books ${start}-${last < start ? start : last}/${count}`);
    res.set('Access-Control-Expose-Headers', 'Content-Range');
    res.json(data);
  } catch (err) {
    console.error('GET /api/books error:', err);
    next(err);
  }
});

app.get('/api/books/:id', async (req, res, next) => {
  try {
    const book = await Book.findByPk(req.params.id, { include: [Author, Publisher, Category] });
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json(oneWithId(book));
  } catch (err) {
    console.error('GET /api/books/:id error:', err);
    next(err);
  }
});

app.get('/api/books/search', async (req, res, next) => {
  req.url = '/api/search' + req.url.replace('/books/search', '');
  next();
});


app.post('/api/books', async (req, res, next) => {
  try {
    const created = await Book.create(req.body);
    res.json(oneWithId(created));
  } catch (err) {
    console.error('POST /api/books error:', err);
    next(err);
  }
});

app.put('/api/books/:id', async (req, res, next) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    
    // Validate discount_percentage if provided
    if (req.body.discount_percentage !== undefined) {
      const discount = parseFloat(req.body.discount_percentage);
      if (discount < 0 || discount > 100) {
        return res.status(400).json({ error: 'Discount percentage must be between 0 and 100' });
      }
    }
    
    await book.update(req.body);
    res.json(oneWithId(book));
  } catch (err) {
    console.error('PUT /api/books/:id error:', err);
    next(err);
  }
});

app.delete('/api/books/:id', async (req, res, next) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    await book.destroy();
    res.json({ success: true, id: Number(req.params.id) });
  } catch (err) {
    console.error('DELETE /api/books/:id error:', err);
    next(err);
  }
});

// Bulk update discount for multiple books
app.put('/api/books/bulk-discount', async (req, res, next) => {
  try {
    const { book_ids, discount_percentage } = req.body;
    
    if (!Array.isArray(book_ids) || book_ids.length === 0) {
      return res.status(400).json({ error: 'book_ids must be a non-empty array' });
    }
    
    const discount = parseFloat(discount_percentage);
    if (isNaN(discount) || discount < 0 || discount > 100) {
      return res.status(400).json({ error: 'discount_percentage must be a number between 0 and 100' });
    }
    
    const [updatedCount] = await Book.update(
      { discount_percentage: discount },
      { where: { book_id: book_ids } }
    );
    
    res.json({ 
      success: true, 
      updated_count: updatedCount,
      message: `Updated discount for ${updatedCount} books` 
    });
  } catch (err) {
    console.error('PUT /api/books/bulk-discount error:', err);
    next(err);
  }
});

// ---- Featured/New/Bestsellers/Search ----
app.get('/api/books/featured', async (req, res, next) => {
  try {
    const books = await Book.findAll({ include: [Author, Publisher, Category], limit: 15, order: [['book_id', 'ASC']] });
    res.json(books.map(mapWithId));
  } catch (err) {
    console.error('GET /api/books/featured error:', err);
    next(err);
  }
});

app.get('/api/books/new', async (req, res, next) => {
  try {
    const books = await Book.findAll({ include: [Author, Publisher, Category], limit: 15, order: [['publication_year', 'DESC']] });
    res.json(books.map(mapWithId));
  } catch (err) {
    console.error('GET /api/books/new error:', err);
    next(err);
  }
});

app.get('/api/books/bestsellers', async (req, res, next) => {
  try {
    const bestsellers = await sequelize.query(`
      SELECT b.*, IFNULL(SUM(oi.quantity), 0) as sales_count,
             a.name as author_name, p.name as publisher_name, c.name as category_name
      FROM books b
      LEFT JOIN order_items oi ON b.book_id = oi.book_id
      LEFT JOIN authors a ON b.author_id = a.author_id
      LEFT JOIN publishers p ON b.publisher_id = p.publisher_id
      LEFT JOIN categories c ON b.category_id = c.category_id
      GROUP BY b.book_id
      ORDER BY sales_count DESC
      LIMIT 15
    `, { type: Sequelize.QueryTypes.SELECT });
    res.json(bestsellers.map(row => ({ id: row.book_id, ...row })));
  } catch (err) {
    console.error('GET /api/books/bestsellers error:', err);
    next(err);
  }
});

// Categories API
app.get('/api/categories', async (req, res, next) => {
  try {
    const categories = await Category.findAll({
      attributes: ['category_id', 'name', 'description'],
      order: [['name', 'ASC']]
    });
    res.json(categories.map(mapWithId));
  } catch (err) {
    console.error('GET /api/categories error:', err);
    next(err);
  }
});

// Authors API
app.get('/api/authors', async (req, res, next) => {
  try {
    const authors = await Author.findAll({
      attributes: ['author_id', 'name'],
      order: [['name', 'ASC']]
    });
    res.json(authors.map(mapWithId));
  } catch (err) {
    console.error('GET /api/authors error:', err);
    next(err);
  }
});

// Popular searches API
app.get('/api/popular-searches', async (req, res, next) => {
  try {
    // This is a simple implementation. In a real app, you'd track search queries
    // and return the most popular ones from a search_logs table
    const popularSearches = [
      'sách hay',
      'tiểu thuyết',
      'sách kinh tế',
      'sách lập trình',
      'sách ngoại ngữ',
      'sách thiếu nhi',
      'sách văn học',
      'sách khoa học',
      'sách lịch sử',
      'sách tâm lý'
    ];
    
    res.json(popularSearches);
  } catch (err) {
    console.error('GET /api/popular-searches error:', err);
    next(err);
  }
});

app.get('/api/search', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sort = req.query.sort || 'relevance';
    const category = req.query.category;
    const minPrice = req.query.minPrice;
    const maxPrice = req.query.maxPrice;
    const author = req.query.author;

    console.log('Search query:', { q, page, limit, sort, category, minPrice, maxPrice, author });

    if (!q) {
      return res.json({ 
        suggestions: [], 
        products: [], 
        total: 0,
        page: 1,
        totalPages: 0
      });
    }

    const offset = (page - 1) * limit;

    // Build where conditions with enhanced search
    const whereConditions = {
      [Op.or]: [
        { title: { [Op.like]: `%${q}%` } },
        { description: { [Op.like]: `%${q}%` } },
        { isbn: { [Op.like]: `%${q}%` } },
        // Search in author names
        { '$Author.name$': { [Op.like]: `%${q}%` } },
        // Search in publisher names
        { '$Publisher.name$': { [Op.like]: `%${q}%` } },
        // Search in category names
        { '$Category.name$': { [Op.like]: `%${q}%` } }
      ]
    };

    // Add filters
    if (category) {
      whereConditions.category_id = category;
    }

    if (minPrice || maxPrice) {
      whereConditions.price = {};
      if (minPrice) whereConditions.price[Op.gte] = parseFloat(minPrice);
      if (maxPrice) whereConditions.price[Op.lte] = parseFloat(maxPrice);
    }

    if (author) {
      whereConditions.author_id = author;
    }

    console.log('Where conditions:', JSON.stringify(whereConditions, null, 2));

    // Build order conditions - simplified
    let orderConditions = [['title', 'ASC']];
    switch (sort) {
      case 'price_asc':
        orderConditions = [['price', 'ASC']];
        break;
      case 'price_desc':
        orderConditions = [['price', 'DESC']];
        break;
      case 'title_asc':
        orderConditions = [['title', 'ASC']];
        break;
      case 'title_desc':
        orderConditions = [['title', 'DESC']];
        break;
      case 'newest':
        orderConditions = [['created_at', 'DESC']];
        break;
      case 'relevance':
      default:
        orderConditions = [['title', 'ASC']];
        break;
    }

    // Build include conditions
    const includeConditions = [
      { model: Author, attributes: ['name'] },
      { model: Publisher, attributes: ['name'] },
      { model: Category, attributes: ['name'] }
    ];

    // Get total count for pagination
    const { count: total } = await Book.findAndCountAll({
      where: whereConditions,
      include: includeConditions,
      distinct: true
    });

    console.log('Total count:', total);

    // Get products with pagination
    const products = await Book.findAll({
      where: whereConditions,
      include: includeConditions,
      order: orderConditions,
      limit: limit,
      offset: offset
    });

    console.log('Products found:', products.length);

    // Generate enhanced suggestions from search results and popular terms
    const suggestions = [
      ...new Set([
        // From current results - prioritize exact matches
        ...products.map(p => p.title).filter(title => 
          title.toLowerCase().includes(q.toLowerCase())
        ),
        ...products.map(p => p.Author?.name).filter(Boolean),
        ...products.map(p => p.Category?.name).filter(Boolean),
        ...products.map(p => p.Publisher?.name).filter(Boolean),
        // Popular search terms with Vietnamese context
        ...(q.length > 2 ? [
          `${q} sách`,
          `sách ${q}`,
          `${q} mới`,
          `${q} hay`,
          `tác giả ${q}`,
          `nhà xuất bản ${q}`,
          `thể loại ${q}`
        ] : [])
      ])
    ].slice(0, 10);

    const totalPages = Math.ceil(total / limit);

    const result = {
      suggestions,
      products: products.map(mapWithId),
      total,
      page,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    };

    console.log('Search result:', { 
      suggestionsCount: suggestions.length, 
      productsCount: result.products.length,
      total 
    });

    res.json(result);
  } catch (err) {
    console.error('GET /api/search error:', err);
    res.status(500).json({ error: 'Search failed', details: err.message });
  }
});


// ---- Static images ---- (khai báo 1 lần là đủ)
app.use('/images', express.static('images'));

// ---- Cart / Reviews ----
app.get('/api/cart', async (req, res, next) => {
  try {
    const user_id = Number(req.query.user_id);
    const carts = await Cart.findAll({ where: { user_id }, include: [Book] });
    res.json(carts.map(mapWithId));
  } catch (err) {
    console.error('GET /api/cart error:', err);
    next(err);
  }
});

app.post('/api/cart/add', async (req, res, next) => {
  try {
    const { user_id, book_id, quantity } = req.body;
    const existing = await Cart.findOne({ where: { user_id, book_id } });
    if (existing) {
      existing.quantity += quantity;
      await existing.save();
      return res.json(mapWithId(existing));
    } else {
      const created = await Cart.create({ user_id, book_id, quantity });
      return res.json(mapWithId(created));
    }
  } catch (err) {
    console.error('POST /api/cart/add error:', err);
    next(err);
  }
});

app.get('/api/reviews', async (req, res, next) => {
  try {
    const book_id = Number(req.query.book_id);
    const reviews = await Review.findAll({ where: { book_id }, include: [User] });
    res.json(reviews.map(mapWithId));
  } catch (err) {
    console.error('GET /api/reviews error:', err);
    next(err);
  }
});

app.post('/api/reviews', async (req, res, next) => {
  try {
    const { book_id, user_id, rating, comment } = req.body;
    const created = await Review.create({ book_id, user_id, rating, comment, review_date: new Date() });
    res.json(mapWithId(created));
  } catch (err) {
    console.error('POST /api/reviews error:', err);
    next(err);
  }
});

// ---- Auth ----
// app.post('/api/register', async (req, res, next) => {
//   try {
//     const { username, password, email, role } = req.body;
//     const hashed = await bcrypt.hash(password, 10);
//     const user = await User.create({ username, password: hashed, email, role: role || 'user' });
//     res.json(mapWithId(user));
//   } catch (err) {
//     console.error('POST /api/register error:', err);
//     next(err);
//   }
// });

// app.post('/api/login', async (req, res, next) => {
//   try {
//     const { username, password } = req.body;
//     const user = await User.findOne({ where: { username } });
//     if (!user || !(await bcrypt.compare(password, user.password))) {
//       return res.status(401).json({ error: 'Invalid credentials' });
//     }
//     const token = jwt.sign({ user_id: user.user_id }, process.env.JWT_SECRET || 'secret_key', { expiresIn: '1h' });
//     res.json({ token, user: mapWithId(user) });
//   } catch (err) {
//     console.error('POST /api/login error:', err);
//     next(err);
//   }
// });

// ---- Orders ----
app.get('/api/orders', async (req, res, next) => {
  try {
    const { _start = 0, _end = 10, _sort = 'id', _order = 'DESC' } = req.query;
    const start = parseInt(_start, 10);
    const end = parseInt(_end, 10);
    const limit = Math.max(end - start, 0);
    const offset = start;

    const where = buildWhere(parseFilter(req.query.filter));
    const sortField = mapSortField('orders', _sort);
    const order = buildSort(sortField, _order);

    const { rows, count } = await Order.findAndCountAll({
      where,
      limit,
      offset,
      order,
      // include: [{ model: OrderItem, include: [{ model: Book }] }],
    });

    const data = rows.map(mapWithId);
    const last = start + data.length - 1;
    res.set('Content-Range', `orders ${start}-${last < start ? start : last}/${count}`);
    res.set('Access-Control-Expose-Headers', 'Content-Range');
    res.json(data);
  } catch (err) {
    console.error('GET /api/orders error:', err);
    next(err);
  }
});

app.get('/api/orders/:id', async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(mapWithId(order));
  } catch (err) {
    console.error('GET /api/orders/:id error:', err);
    next(err);
  }
});

app.put('/api/orders/:id', async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    await order.update(req.body);
    res.json(mapWithId(order));
  } catch (err) {
    console.error('PUT /api/orders/:id error:', err);
    next(err);
  }
});

// checkout
app.post('/api/checkout', async (req, res, next) => {
  try {
    const { user_id, shipping_address, cartItems = [] } = req.body;
    const items = cartItems.map(i => ({
      book_id: i.book_id,
      quantity: i.quantity ?? i.qty ?? 1,
      price: Number(i.price) || 0
    }));
    const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const order = await Order.create({
      user_id,
      total_amount: total,
      shipping_address,
      status: 'pending',
      order_date: new Date()
    });

    for (const it of items) {
      await OrderItem.create({
        order_id: order.order_id,
        book_id: it.book_id,
        quantity: it.quantity,
        price_at_purchase: it.price
      });
    }

    await Payment.create({
      order_id: order.order_id,
      payment_method: 'vnpay',
      amount: total,
      status: 'pending',
      payment_date: new Date()
    });

    res.json({ order_id: order.order_id, payment_url: 'https://sandbox.vnpayment.vn/...' });
  } catch (err) {
    console.error('POST /api/checkout error:', err);
    next(err);
  }
});

// ----------------- 404 handler -----------------
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found', path: req.originalUrl });
});

// ----------------- Error handler (in stacktrace) -----------------
app.use((err, req, res, next) => {
  console.error('--- ERROR HANDLER ---');
  console.error(`[${req.method}] ${req.originalUrl}`);
  console.error('Status      :', err.status || 500);
  console.error('Name        :', err.name);
  console.error('Message     :', err.message);
  console.error('Stack       :', err.stack);

  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({ error: err.errors.map(e => e.message) });
  }
  if (err.name === 'SequelizeDatabaseError') {
    return res.status(500).json({ error: 'Database error', detail: err.message });
  }
  res.status(err.status || 500).json({ error: 'Internal Server Error' });
});

// ----------------- Process-level errors -----------------
process.on('unhandledRejection', (reason, p) => {
  console.error('UNHANDLED REJECTION at:', p);
  console.error(reason);
});
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err);
  // process.exit(1); // tuỳ chính sách
});

// ----------------- Start server -----------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  try {
    await sequelize.authenticate();
    console.log(`Server running on port ${PORT}`);
    console.log('DB connected');
  } catch (e) {
    console.error('DB connect error:', e);
  }
});
// Middleware xử lý lỗi
app.use((err, req, res, next) => {
  console.error("🔥 ERROR:", err.stack || err);
  res.status(500).json({ error: err.message || "Internal Server Error" });
});
