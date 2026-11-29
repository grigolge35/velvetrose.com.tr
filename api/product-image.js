// Base64 olarak yüklenen ürün görsellerini Google Merchant Center için HTTPS binary olarak sunar
// Endpoint: /api/product-image?id=URUN_ID

const FIRESTORE_PROJECT_ID = 'velvetrose-a933c';

export default async function handler(req, res) {
  try {
    const id = req.query?.id ? String(req.query.id).trim() : '';
    if (!id) {
      return res.status(400).send('Missing product id');
    }

    const docUrl = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT_ID}/databases/(default)/documents/products/${encodeURIComponent(id)}`;
    const response = await fetch(docUrl);

    if (!response.ok) {
      return res.status(404).send('Product not found');
    }

    const data = await response.json();
    const imageVal = data?.fields?.image?.stringValue || '';

    if (imageVal.startsWith('https://') || imageVal.startsWith('http://')) {
      return res.redirect(302, imageVal);
    }

    const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/s.exec(imageVal);
    if (!match) {
      return res.redirect(302, 'https://velvetrose.com.tr/assets/aistudio/velvet-rose-premium-logo_a1210b70.png');
    }

    const mimeType = match[1];
    const buffer = Buffer.from(match[2], 'base64');

    res.setHeader('Content-Type', mimeType);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
    return res.status(200).send(buffer);
  } catch (err) {
    console.error('Product Image Endpoint Hatası:', err);
    return res.status(500).send('Internal server error');
  }
}
