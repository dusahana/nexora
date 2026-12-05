import 'dotenv/config'
import { prisma } from '../src/lib/prisma.js'

const DEMO_SELLER = {
  email: 'demo-seller@nexora.shop',
  name: 'Nexora Curated Goods',
}

const SAMPLE_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Studio Wireless Headphones',
    category: 'Electronics',
    price: 189.0,
    imageUrl: 'https://placeholdr.dev/600x600/headphones',
    rating: 4.8,
    description:
      'Active noise-canceling over-ear headphones with 40-hour battery life, plush memory-foam ear cushions, and balanced studio acoustics.',
  },
  {
    id: 'prod-2',
    name: 'Minimalist Leather Tote',
    category: 'Fashion',
    price: 124.0,
    imageUrl: 'https://placeholdr.dev/600x600/leather-bag',
    rating: 4.7,
    description:
      'Full-grain pebble leather everyday tote with an internal padded 14-inch laptop sleeve, magnetic snap closure, and reinforced shoulder straps.',
  },
  {
    id: 'prod-3',
    name: 'Nordic Ceramic Table Lamp',
    category: 'Home',
    price: 78.0,
    imageUrl: 'https://placeholdr.dev/600x600/table-lamp',
    rating: 4.6,
    description:
      'Matte glazed stoneware base paired with a warm woven linen shade to bring soft ambient lighting to desks, nightstands, and reading corners.',
  },
  {
    id: 'prod-4',
    name: 'Botanical Glow Serum',
    category: 'Beauty',
    price: 46.0,
    imageUrl: 'https://placeholdr.dev/600x600/skincare-serum',
    rating: 4.9,
    description:
      'Lightweight hydrating facial serum formulated with vitamin C, squalane, and niacinamide for brighter, smoother-looking skin.',
  },
  {
    id: 'prod-5',
    name: 'AeroRun Knit Sneakers',
    category: 'Sports',
    price: 135.0,
    imageUrl: 'https://placeholdr.dev/600x600/sneakers',
    rating: 4.7,
    description:
      'Breathable engineered-knit running shoes featuring responsive dual-density foam cushioning and high-traction rubber outsoles.',
  },
  {
    id: 'prod-6',
    name: 'Chrono Matte Smartwatch',
    category: 'Electronics',
    price: 219.0,
    imageUrl: 'https://placeholdr.dev/600x600/smartwatch',
    rating: 4.5,
    description:
      'Slim anodized aluminum smartwatch with an always-on AMOLED display, heart-rate and sleep tracking, and 7-day battery endurance.',
  },
  {
    id: 'prod-7',
    name: 'Merino Wool Crewneck',
    category: 'Fashion',
    price: 96.0,
    imageUrl: 'https://placeholdr.dev/600x600/sweater',
    rating: 4.8,
    description:
      'Fine-gauge extra-soft merino wool knit sweater tailored for effortless layering across seasons with natural temperature regulation.',
  },
  {
    id: 'prod-8',
    name: 'Linen Lounge Throw',
    category: 'Home',
    price: 62.0,
    imageUrl: 'https://placeholdr.dev/600x600/throw-blanket',
    rating: 4.6,
    description:
      'Stonewashed European flax linen throw blanket with hand-knotted fringe, pre-softened for relaxed year-round comfort.',
  },
  {
    id: 'prod-9',
    name: 'Velvet Matte Lip Tint Set',
    category: 'Beauty',
    price: 38.0,
    imageUrl: 'https://placeholdr.dev/600x600/lipstick',
    rating: 4.7,
    description:
      'Trio of weightless, long-wearing botanical lip tints in everyday rose, terracotta, and berry shades with a soft satin-matte finish.',
  },
  {
    id: 'prod-10',
    name: 'Insulated Trail Flask',
    category: 'Sports',
    price: 34.0,
    imageUrl: 'https://placeholdr.dev/600x600/water-bottle',
    rating: 4.9,
    description:
      'Double-wall vacuum-insulated 24 oz stainless steel bottle that keeps water ice-cold for 24 hours with a leakproof loop cap.',
  },
]

async function main() {
  const seller = await prisma.seller.upsert({
    where: { email: DEMO_SELLER.email },
    update: { name: DEMO_SELLER.name },
    create: DEMO_SELLER,
  })

  for (const product of SAMPLE_PRODUCTS) {
    await prisma.product.upsert({
      where: { id: product.id },
      update: { ...product, sellerId: seller.id },
      create: { ...product, sellerId: seller.id },
    })
  }

  console.log(
    `Seeded seller "${seller.name}" and ${SAMPLE_PRODUCTS.length} products.`,
  )
}

main()
  .catch((error) => {
    console.error('Seed failed:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
