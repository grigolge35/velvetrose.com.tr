// Google Merchant Center RSS 2.0 XML Product Feed
// Endpoint: /api/google-feed veya /google-feed.xml

const FIRESTORE_PROJECT_ID = 'velvetrose-a933c';
const SITE_URL = 'https://velvetrose.com.tr';

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getFieldValue(field) {
  if (!field) return undefined;
  if ('stringValue' in field) return field.stringValue;
  if ('integerValue' in field) return Number(field.integerValue);
  if ('doubleValue' in field) return Number(field.doubleValue);
  if ('booleanValue' in field) return Boolean(field.booleanValue);
  if ('arrayValue' in field) {
    return (field.arrayValue.values || []).map(getFieldValue);
  }
  return undefined;
}

function parseFirestoreDoc(doc) {
  const f = doc.fields || {};
  const idFromName = doc.name ? doc.name.split('/').pop() : '';
  return {
    id: getFieldValue(f.id) || idFromName,
    name: getFieldValue(f.name) || 'Velvet Rose Çiçek Tasarımı',
    description: getFieldValue(f.description) || '',
    price: Number(getFieldValue(f.price) || 0),
    oldPrice: getFieldValue(f.oldPrice) ? Number(getFieldValue(f.oldPrice)) : undefined,
    hasCampaign: Boolean(getFieldValue(f.hasCampaign)),
    image: getFieldValue(f.image) || '',
    category: getFieldValue(f.category) || 'buket',
    createdAt: Number(getFieldValue(f.createdAt) || 0)
  };
}

function resolveProductImageUrl(product, origin) {
  const img = String(product.image || '').trim();
  if (!img) {
    return `${origin}/assets/aistudio/velvet-rose-premium-logo_a1210b70.png`;
  }
  if (img.startsWith('https://') || img.startsWith('http://')) {
    return img;
  }
  if (img.startsWith('/')) {
    return `${origin}${img}`;
  }
  if (img.startsWith('data:image/')) {
    return `${origin}/api/product-image?id=${encodeURIComponent(product.id)}`;
  }
  return `${origin}/assets/aistudio/velvet-rose-premium-logo_a1210b70.png`;
}

export default async function handler(req, res) {
  try {
    const protocol = req.headers['x-forwarded-proto'] || 'https';
    const host = req.headers.host || 'velvetrose.com.tr';
    const origin = host.includes('localhost') ? `${protocol}://${host}` : SITE_URL;

    const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT_ID}/databases/(default)/documents/products?pageSize=300`;
    const response = await fetch(firestoreUrl);

    if (!response.ok) {
      throw new Error(`Firestore HTTP ${response.status}`);
    }

    const data = await response.json();
    const docs = Array.isArray(data.documents) ? data.documents : [];
    const products = docs
      .map(parseFirestoreDoc)
      .filter((p) => p.id && p.name && p.price > 0)
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

    const itemsXml = products
      .map((product) => {
        const title = escapeXml(product.name.slice(0, 150));
        const rawDesc =
          product.description && product.description.trim().length > 5
            ? product.description.trim()
            : `${product.name} - İzmir Velvet Rose çiçek atölyesinden aynı gün teslim taze çiçek tasarımı.`;
        const description = escapeXml(rawDesc.slice(0, 4900));
        const link = escapeXml(`${origin}/?urun=${encodeURIComponent(product.id)}`);
        const imageLink = escapeXml(resolveProductImageUrl(product, origin));

        const hasValidSale =
          product.hasCampaign &&
          typeof product.oldPrice === 'number' &&
          product.oldPrice > product.price;

        const priceTag = hasValidSale
          ? `<g:price>${product.oldPrice.toFixed(2)} TRY</g:price>\n      <g:sale_price>${product.price.toFixed(2)} TRY</g:sale_price>`
          : `<g:price>${product.price.toFixed(2)} TRY</g:price>`;

        return `    <item>
      <g:id>${escapeXml(product.id)}</g:id>
      <g:title>${title}</g:title>
      <g:description>${description}</g:description>
      <g:link>${link}</g:link>
      <g:image_link>${imageLink}</g:image_link>
      <g:availability>in_stock</g:availability>
      <g:condition>new</g:condition>
      ${priceTag}
      <g:brand>Velvet Rose</g:brand>
      <g:identifier_exists>no</g:identifier_exists>
      <g:google_product_category>5390</g:google_product_category>
      <g:product_type>Çiçek &amp; Hediye &gt; Taze Çiçek Aranjmanları</g:product_type>
      <g:shipping>
        <g:country>TR</g:country>
        <g:service>İzmir Aynı Gün Teslimat</g:service>
        <g:price>0.00 TRY</g:price>
      </g:shipping>
    </item>`;
      })
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>Velvet Rose İzmir Çiçek Kataloğu</title>
    <link>${SITE_URL}</link>
    <description>Velvet Rose (velvetrose.com.tr) İzmir aynı gün teslim taze çiçek buketleri ve özel aranjmanlar.</description>
${itemsXml}
  </channel>
</rss>`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    return res.status(200).send(xml);
  } catch (err) {
    console.error('Google Feed Hatası:', err);
    return res.status(500).json({ error: 'Feed oluşturulurken hata oluştu.' });
  }
}
