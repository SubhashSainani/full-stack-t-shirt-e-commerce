import bcrypt from 'bcrypt';
import { PrismaClient, ProductCategory, Role, Size } from '@prisma/client';

const prisma = new PrismaClient();

const sizes = [Size.XS, Size.S, Size.M, Size.L, Size.XL, Size.TWO_XL, Size.THREE_XL];

const colorSets = [
  [
    ['Black', '#111827'],
    ['White', '#F9FAFB'],
    ['Indigo', '#6366F1'],
    ['Heather Gray', '#9CA3AF']
  ],
  [
    ['Navy', '#0F172A'],
    ['Olive', '#556B2F'],
    ['Clay', '#B45309']
  ],
  [
    ['Ecru', '#F3E8D3'],
    ['Washed Black', '#27272A'],
    ['Sage', '#86A873'],
    ['Burgundy', '#7F1D1D']
  ],
  [
    ['Sky', '#7DD3FC'],
    ['Forest', '#14532D'],
    ['Stone', '#D6D3D1']
  ],
  [
    ['Charcoal', '#374151'],
    ['Cream', '#FEF3C7'],
    ['Cobalt', '#1D4ED8'],
    ['Rust', '#C2410C']
  ]
] as const;

const products = [
  ['City Lights Graphic Tee', ProductCategory.GRAPHIC_TEES, 34.0, ['graphic', 'streetwear', 'bestseller']],
  ['Retro Wave Poster Tee', ProductCategory.GRAPHIC_TEES, 36.0, ['graphic', 'retro', 'limited']],
  ['Botanical Line Art Tee', ProductCategory.GRAPHIC_TEES, 32.0, ['graphic', 'nature', 'soft']],
  ['Skate Club Back Print Tee', ProductCategory.GRAPHIC_TEES, 38.0, ['graphic', 'oversized-feel', 'skate']],
  ['Everyday Cotton Crew', ProductCategory.PLAIN_BASICS, 24.0, ['basic', 'cotton', 'essential']],
  ['Premium Pima Tee', ProductCategory.PLAIN_BASICS, 42.0, ['basic', 'pima', 'premium']],
  ['Heavyweight Box Tee', ProductCategory.PLAIN_BASICS, 30.0, ['basic', 'heavyweight', 'durable']],
  ['Soft Stretch V-Neck', ProductCategory.PLAIN_BASICS, 28.0, ['basic', 'stretch', 'minimal']],
  ['Relaxed Drop Shoulder Tee', ProductCategory.OVERSIZED, 44.0, ['oversized', 'streetwear', 'heavyweight']],
  ['Washed Oversized Pocket Tee', ProductCategory.OVERSIZED, 46.0, ['oversized', 'washed', 'pocket']],
  ['Essential Boxy Tee', ProductCategory.OVERSIZED, 40.0, ['oversized', 'boxy', 'everyday']],
  ['Studio Heavy Oversized Tee', ProductCategory.OVERSIZED, 52.0, ['oversized', 'premium', 'studio']],
  ['Classic Pique Polo', ProductCategory.POLO, 48.0, ['polo', 'classic', 'collar']],
  ['Mercerized Cotton Polo', ProductCategory.POLO, 58.0, ['polo', 'premium', 'smooth']],
  ['Performance Stretch Polo', ProductCategory.POLO, 54.0, ['polo', 'performance', 'stretch']],
  ['Textured Knit Polo', ProductCategory.POLO, 62.0, ['polo', 'knit', 'textured']],
  ['Thermal Long Sleeve Tee', ProductCategory.LONG_SLEEVE, 42.0, ['long-sleeve', 'thermal', 'layering']],
  ['Ribbed Cuff Long Sleeve', ProductCategory.LONG_SLEEVE, 39.0, ['long-sleeve', 'ribbed', 'casual']],
  ['Graphic Sleeve Tee', ProductCategory.LONG_SLEEVE, 45.0, ['long-sleeve', 'graphic', 'streetwear']],
  ['Premium Supima Long Sleeve', ProductCategory.LONG_SLEEVE, 56.0, ['long-sleeve', 'supima', 'premium']]
] as const;

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const unsplash = (query: string, index: number) =>
  `https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80&ixid=tshirt-${slugify(query)}-${index}`;

async function main() {
  const password = await bcrypt.hash('Password123!', 12);

  await prisma.user.upsert({
    where: { email: 'admin@threadlab.test' },
    update: {},
    create: {
      email: 'admin@threadlab.test',
      password,
      name: 'Avery Admin',
      role: Role.ADMIN,
      cart: { create: {} }
    }
  });

  await prisma.user.upsert({
    where: { email: 'ops@threadlab.test' },
    update: {},
    create: {
      email: 'ops@threadlab.test',
      password,
      name: 'Morgan Ops',
      role: Role.ADMIN,
      cart: { create: {} }
    }
  });

  const customers = [
    ['customer@threadlab.test', 'Sam Rivera'],
    ['jamie@threadlab.test', 'Jamie Park'],
    ['taylor@threadlab.test', 'Taylor Morgan']
  ] as const;

  for (const [email, name] of customers) {
    await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
        password,
        name,
        role: Role.CUSTOMER,
        cart: { create: {} },
        addresses: {
          create: {
            label: 'Home',
            fullName: name,
            line1: '42 Cotton Lane',
            city: 'Sydney',
            state: 'NSW',
            postalCode: '2000',
            country: 'Australia',
            phone: '+61 400 000 000',
            isDefault: true
          }
        }
      }
    });
  }

  await prisma.coupon.upsert({
    where: { code: 'WELCOME15' },
    update: {},
    create: {
      code: 'WELCOME15',
      discountType: 'PERCENT',
      value: 15,
      maxUses: 500,
      expiresAt: new Date('2027-01-01T00:00:00.000Z')
    }
  });

  await prisma.coupon.upsert({
    where: { code: 'THREAD10' },
    update: {},
    create: {
      code: 'THREAD10',
      discountType: 'FIXED',
      value: 10,
      maxUses: 250,
      expiresAt: new Date('2027-06-01T00:00:00.000Z')
    }
  });

  for (const [index, [name, category, price, tags]] of products.entries()) {
    const slug = slugify(name);
    const colorSet = colorSets[index % colorSets.length];
    await prisma.product.upsert({
      where: { slug },
      update: {},
      create: {
        name,
        slug,
        description:
          'A premium custom t-shirt made with soft combed cotton, durable stitching, and a refined fit designed for everyday wear.',
        basePrice: price,
        category,
        tags: [...tags],
        images: {
          create: [0, 1, 2].map((imageIndex) => ({
            url: unsplash(name, imageIndex),
            alt: `${name} product image ${imageIndex + 1}`,
            sortOrder: imageIndex
          }))
        },
        variants: {
          create: colorSet.flatMap(([color, colorHex], colorIndex) =>
            sizes.map((size, sizeIndex) => ({
              size,
              color,
              colorHex,
              stock: 8 + ((index + colorIndex + sizeIndex) % 26),
              sku: `${slug.toUpperCase().replace(/-/g, '').slice(0, 10)}-${color
                .toUpperCase()
                .replace(/[^A-Z0-9]/g, '')
                .slice(0, 4)}-${size.replace('TWO_', '2').replace('THREE_', '3')}`
            }))
          )
        }
      }
    });
  }

  const firstCustomer = await prisma.user.findUnique({ where: { email: 'customer@threadlab.test' } });
  const firstProducts = await prisma.product.findMany({ take: 6 });
  if (firstCustomer) {
    for (const [index, product] of firstProducts.entries()) {
      await prisma.review.upsert({
        where: { userId_productId: { userId: firstCustomer.id, productId: product.id } },
        update: {},
        create: {
          userId: firstCustomer.id,
          productId: product.id,
          rating: 4 + (index % 2),
          body: 'Excellent fabric weight, crisp print quality, and the fit held up after washing.'
        }
      });
    }
  }

  console.log('Seeded ThreadLab catalog with users, coupons, products, variants, and reviews.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

