export default function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const token = header.slice(7);
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.user = { token };
  next();
}
