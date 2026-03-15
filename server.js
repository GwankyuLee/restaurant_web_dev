const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo').default;
const path = require('path');

// Import models
const User = require('./models/user');
const Order = require('./models/Order');
const Restaurant = require('./models/Restaurant');

const app = express();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/restaurantDB';
const SESSION_SECRET = process.env.SESSION_SECRET || 'a4_secret_key';

mongoose.connect(MONGO_URI)
  .then(() => console.log("Connected to 'restaurantDB' database"))
  .catch(err => console.error("DB Error:", err));

//middleware
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static('public'));
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));

//set up session
app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: MONGO_URI,
    collectionName: 'sessions',
    ttl: 7 * 24 * 60 * 60
  }),
  cookie: {
    maxAge: 7 * 24 * 60 * 60 * 1000
  }
}));

//expose session user to templates
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user;
  next();
});

//login check
function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.status(401).send("401 Unauthorized");
  }
  next();
}

//home
app.get('/', (req, res) => res.render('index'));

//register
app.get('/register', (req, res) => res.render('register'));
app.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    const existing = await User.findOne({ username });
    if (existing) return res.render('register', { error: "Username taken" });

    const newUser = new User({ username, password, privacy: false });
    await newUser.save();
    req.session.user = newUser;
    res.redirect(`/users/${newUser._id}`);
  } catch (err) {
    res.status(500).send("Error registering user");
  }
});

//login
app.get('/login', (req, res) => res.render('login'));
app.post('/login', async (req, res) => {
  try {
    const user = await User.findOne({ username: req.body.username }).select('+password');
    if (user && await user.comparePassword(req.body.password)) {
      req.session.user = user;
      res.redirect('/');
    } else {
      res.render('login', { error: "Invalid login" });
    }
  } catch (err) {
    res.status(500).send("Error logging in");
  }
});

//logout
app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

//users directory
app.get('/users', async (req, res) => {
  const name = req.query.name || "";
  const users = await User.find({ 
    username: { $regex: name, $options: 'i' },
    privacy: false 
  });
  res.render('users', { users });
});

//user profile
app.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).send("User not found");

    const isOwner = req.session.user && req.session.user._id.toString() === user._id.toString();

    if (user.privacy && !isOwner) return res.status(403).send("403 denied access error, Private Profile");

    const orders = await Order.find({ userId: user._id });
    res.render('profile', { profile: user, isOwner, orders });
  } catch(e) { res.status(404).send("Error loading profile"); }
});

//toggle privacy
app.post('/users/:id/privacy', requireLogin, async (req, res) => {
  if (req.session.user._id.toString() !== req.params.id) return res.status(403).send("Forbidden");
  
  const user = await User.findById(req.params.id);
  user.privacy = !user.privacy;
  await user.save();
  req.session.user = user; 
  res.redirect(`/users/${user._id}`);
});

//order
app.get('/order', requireLogin, (req, res) => {
  res.render('orderform');
});

//get all restaurants
app.get('/api/restaurants', async (req, res) => {
  try {
    const restaurants = await Restaurant.find().select('-menu');
    res.json(restaurants);
  } catch (err) {
    res.status(500).json({ error: "Error fetching restaurants" });
  }
});

//get restaurant with full menu
app.get('/api/restaurants/:id', async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return res.status(404).json({ error: "Restaurant not found" });
    res.json(restaurant);
  } catch (err) {
    res.status(500).json({ error: "Error fetching restaurant" });
  }
});

app.post('/orders', requireLogin, async (req, res) => {
  try {
    const data = req.body; 
    const itemsArray = [];
    
    if (data.items) {
      data.items.forEach(item => {
        itemsArray.push({
          name: item.name,
          quantity: item.quantity
        });
      });
    }

    const newOrder = new Order({
      userId: req.session.user._id,
      restaurantId: data.restaurantId,
      restaurantName: data.restaurantName,
      subtotal: data.subtotal,
      total: data.total,
      fee: data.fee,
      tax: data.tax,
      items: itemsArray
    });

    await newOrder.save();
    res.status(200).json({ message: "Order Saved", orderId: newOrder._id });
  } catch (err) {
    res.status(500).json({ error: "Error saving order" });
  }
});

app.get('/orders/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('userId').populate('restaurantId');
    
    //check if user was deleted
    if (!order || !order.userId) return res.status(404).send("Order details unavailable");
    const isOwner = req.session.user && req.session.user._id.toString() === order.userId._id.toString();
    
    if (order.userId.privacy && !isOwner) return res.status(403).send("Access Denied");
    
    res.render('order-summary', { order });
  } catch(e) { res.status(404).send("Order not found"); }
});
//start
app.listen(3000, () => console.log("Server on http://localhost:3000"));