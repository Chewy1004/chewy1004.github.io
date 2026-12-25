// Practice API for the portfolio. No dependencies. Run: node cafe-api/server.js
// Two defects are planted on purpose, marked BUG-6 and BUG-7.
const http = require('http');
const menu = [
  { id: 'latte', name: 'Latte', price: 125 },
  { id: 'catpuccino', name: 'Catpuccino', price: 140 },
  { id: 'tuna-toast', name: 'Tuna toast', price: 165 },
];
const orders = new Map();
let nextId = 1;

function createOrder(body) {
  if (typeof body?.name !== 'string' || !body.name.trim()) return [400, { error: 'name is required' }];
  const item = menu.find((m) => m.id === body.item);
  if (!item) return [400, { error: 'item is not on the menu' }];
  if (!Number.isInteger(body.quantity) || body.quantity === 0 || body.quantity > 10) // BUG-6: should reject anything below 1
    return [400, { error: 'quantity must be 1 to 10' }];
  const subtotal = item.price * body.quantity;
  const delivery = subtotal >= 500 ? 0 : 49;
  const order = { id: nextId++, name: body.name, item: item.id, quantity: body.quantity, subtotal, delivery, total: subtotal + delivery };
  orders.set(order.id, order);
  return [201, order];
}

http.createServer((req, res) => {
  const send = (status, data) => {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(status === 204 ? undefined : JSON.stringify(data));
  };
  let raw = '';
  req.on('data', (c) => (raw += c));
  req.on('end', () => {
    const id = Number(req.url.match(/^\/orders\/(\d+)$/)?.[1]);
    if (req.method === 'GET' && req.url === '/menu') return send(200, menu);
    if (req.method === 'POST' && req.url === '/orders') {
      let body;
      try { body = JSON.parse(raw); } catch { return send(400, { error: 'body is not valid JSON' }); }
      return send(...createOrder(body));
    }
    if (req.method === 'GET' && id) return send(200, orders.get(id) ?? null); // BUG-7: should be 404 when missing
    if (req.method === 'DELETE' && id) return orders.delete(id) ? send(204) : send(404, { error: 'order not found' });
    send(404, { error: 'route not found' });
  });
}).listen(4174, () => console.log('Café API on http://localhost:4174'));
