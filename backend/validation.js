const { z } = require('zod');
const text = (max) => z.string().trim().min(1).max(max);
const id = z.union([
  z.int().nonnegative(),
  z
    .string()
    .regex(/^[\w-]{1,128}$/)
    .refine((v) => !(v in Object.prototype)),
]);
const url = z.httpUrl().max(2048);
const upload = z
  .string()
  .max(11200000)
  .regex(/^data:image\/(?:jpeg|jpg|png|webp|gif|avif);base64,[A-Za-z0-9+/]+=*$/i)
  .refine((v) => {
    const encoded = v.slice(v.indexOf(',') + 1);
    if (encoded.length % 4 || Buffer.byteLength(encoded, 'base64') > 8 * 1024 * 1024) return false;
    const header = Buffer.from(encoded.slice(0, 32), 'base64');
    const mime = v.slice(11, v.indexOf(';')).toLowerCase();
    switch (mime) {
      case 'jpg':
      case 'jpeg':
        return header.subarray(0, 3).toString('hex') === 'ffd8ff';
      case 'png':
        return header.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
      case 'webp':
        return (
          header.toString('ascii', 0, 4) === 'RIFF' && header.toString('ascii', 8, 12) === 'WEBP'
        );
      case 'gif':
        return ['GIF89a', 'GIF87a'].includes(header.toString('ascii', 0, 6));
      case 'avif':
        return header.toString('ascii', 4, 12) === 'ftypavif';
      default:
        return false;
    }
  });
const labels = z.array(text(64)).max(32);
const item = z.strictObject({
  id,
  name: text(120),
  category: z.enum(['Tops', 'Bottoms', 'Knitwear', 'Outerwear', 'Shoes', 'Accessories']),
  image: z
    .union([z.string().regex(/^\/products\/[\w/-]+\.(jpg|jpeg|png|webp)$/i), url, upload])
    .optional(),
  color: z.string().max(80).optional(),
  season: labels.optional(),
  style: labels.optional(),
  formality: z.int().min(1).max(5).optional(),
  price: z.number().nonnegative().optional(),
  gender: z.enum(['male', 'female']).optional(),
  owner: z.literal('account').optional(),
  created_at: z.iso.datetime().optional(),
  updated_at: z.iso.datetime().optional(),
});
const named = { id, name: text(160), created_at: z.iso.datetime().optional() };
const kinds = {
  favorites: z.array(id).max(5000),
  wishlist: z.array(z.strictObject(named)).max(5000),
  outfits: z
    .array(
      z.strictObject({
        ...named,
        tag: z.string().max(100).optional(),
        items: z.array(item).min(1).max(32),
      }),
    )
    .max(2000),
  planner: z.record(z.iso.date(), id),
  wearlog: z.record(
    id,
    z.strictObject({
      count: z.int().nonnegative(),
      lastWorn: z.iso.date().optional(),
      history: z.array(z.iso.date()).optional(),
    }),
  ),
  settings: z.record(
    z
      .string()
      .regex(/^[\w-]{1,64}$/)
      .refine((k) => !(k in Object.prototype)),
    z.union([z.boolean(), z.number(), text(256)]),
  ),
};
const product = z.strictObject({
  brand: text(100),
  name: text(120).min(2),
  description: z.string().max(2000).optional(),
  price: z.string().max(80).optional(),
  url: z.union([url, z.literal('')]).optional(),
  image: upload,
  tag: z.literal('PARTNER SUBMISSION').optional(),
});
module.exports = { item, kinds, product };
