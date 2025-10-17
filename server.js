const express = require('express');
const fs = require('fs');
const app = express();
const PORT = 3000;
const DATA_FILE = './products.json';
app.use(express.json());
function readProductsFile() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, '[]');
    }
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading file:', err);
    return [];
  }
}
function writeProductsFile(products) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(products, null, 2));
  } catch (err) {
    console.error('Error writing file:', err);
  }
}
app.get('/', (req, res) => {
  res.send(`
    <h2>Welcome to the Product Inventory API 🚀</h2>
    <p>Available endpoints:</p>
    <ul>
      <li>GET /products</li>
      <li>GET /products/instock</li>
      <li>POST /products</li>
      <li>PUT /products/:id</li>
      <li>DELETE /products/:id</li>
    </ul>
  `);
});
app.get('/products', (req, res) => {
  const products = readProductsFile();
  res.json(products);
});
app.post('/products', (req, res) => {
  const { name, price, inStock } = req.body;
  if (!name || typeof price !== 'number' || typeof inStock !== 'boolean') {
    return res.status(400).json({ error: 'Invalid product data.' });
  }

  const products = readProductsFile();
  const newId = products.length ? products[products.length - 1].id + 1 : 1;

  const newProduct = { id: newId, name, price, inStock };
  products.push(newProduct);
  writeProductsFile(products);

  res.status(201).json(newProduct);
});
app.put('/products/:id', (req, res) => {
  const productId = parseInt(req.params.id);
  const { name, price, inStock } = req.body;

  const products = readProductsFile();
  const product = products.find(p => p.id === productId);

  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  if (name !== undefined) product.name = name;
  if (price !== undefined) product.price = price;
  if (inStock !== undefined) product.inStock = inStock;

  writeProductsFile(products);
  res.json(product);
});


app.delete('/products/:id', (req, res) => {
  const productId = parseInt(req.params.id);
  let products = readProductsFile();

  const index = products.findIndex(p => p.id === productId);
  if (index === -1) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  products.splice(index, 1);
  writeProductsFile(products);

  res.json({ message: 'Product deleted successfully.' });
});


app.get('/products/instock', (req, res) => {
  const products = readProductsFile();
  const inStockProducts = products.filter(p => p.inStock === true);
  res.json(inStockProducts);
});


app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});


app.listen(PORT, () => {
  console.log(`✅ Server is running at http://localhost:${PORT}`);
});
