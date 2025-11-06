// Save as: backend/scripts/seedProducts.ts
// Run with: npx ts-node scripts/seedProducts.ts

import mongoose from 'mongoose';
import Product from '../models/Product';
import dotenv from 'dotenv';

dotenv.config();

const sampleProducts = [
  {
    title: "The Art of Clean Code",
    author: "Robert C. Martin",
    description: "A comprehensive guide to writing maintainable and elegant code. Learn best practices, design patterns, and principles that will transform your programming skills.",
    price: 29.99,
    category: "Programming",
    coverImage: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&h=600&fit=crop"
  },
  {
    title: "JavaScript: The Complete Guide",
    author: "Douglas Crockford",
    description: "Master JavaScript from basics to advanced concepts. Covers ES6+, async programming, closures, and modern development practices.",
    price: 24.99,
    category: "Programming",
    coverImage: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=600&fit=crop"
  },
  {
    title: "Database Design Fundamentals",
    author: "C.J. Date",
    description: "Learn how to design efficient, scalable databases. Covers normalization, indexing, query optimization, and NoSQL vs SQL.",
    price: 19.99,
    category: "Database",
    coverImage: "https://images.unsplash.com/photo-1509021436665-8f07dbf5bf1d?w=400&h=600&fit=crop"
  },
  {
    title: "React Mastery",
    author: "Dan Abramov",
    description: "Deep dive into React patterns, hooks, performance optimization, and building production-ready applications.",
    price: 34.99,
    category: "Web Development",
    coverImage: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=600&fit=crop"
  },
  {
    title: "System Design Interview",
    author: "Alex Xu",
    description: "Comprehensive guide to acing system design interviews. Learn to design scalable systems like Netflix, Instagram, and more.",
    price: 39.99,
    category: "Career",
    coverImage: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=600&fit=crop"
  },
  {
    title: "Node.js Best Practices",
    author: "Yoni Goldberg",
    description: "Production-grade Node.js development. Security, testing, error handling, and scalability patterns for enterprise applications.",
    price: 27.99,
    category: "Backend",
    coverImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=600&fit=crop"
  },
  {
    title: "TypeScript Deep Dive",
    author: "Basarat Ali Syed",
    description: "Everything you need to know about TypeScript. From basics to advanced type systems, generics, and real-world patterns.",
    price: 22.99,
    category: "Programming",
    coverImage: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=400&h=600&fit=crop"
  },
  {
    title: "The Startup Playbook",
    author: "Sam Altman",
    description: "Lessons from Y Combinator on building successful startups. Product-market fit, growth strategies, and fundraising.",
    price: 18.99,
    category: "Business",
    coverImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=600&fit=crop"
  },
  {
    title: "Digital Marketing Mastery",
    author: "Neil Patel",
    description: "Complete guide to modern digital marketing. SEO, content marketing, social media, and analytics for maximum ROI.",
    price: 26.99,
    category: "Marketing",
    coverImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=600&fit=crop"
  },
  {
    title: "Machine Learning Simplified",
    author: "Andrew Ng",
    description: "Introduction to machine learning and AI. Covers algorithms, neural networks, and practical applications with Python.",
    price: 44.99,
    category: "AI/ML",
    coverImage: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=600&fit=crop"
  }
];

async function seedProducts() {
  try {
    // Connect to database
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/bookstore';
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to database\n');

    // Clear existing products
    const deleteCount = await Product.deleteMany({});
    console.log(`🗑️  Deleted ${deleteCount.deletedCount} existing products\n`);

    // Insert new products
    const products = await Product.insertMany(sampleProducts);
    console.log(`✅ Successfully created ${products.length} products:\n`);

    products.forEach((product, index) => {
      console.log(`${index + 1}. ${product.title}`);
      console.log(`   Author: ${product.author}`);
      console.log(`   Price: $${product.price}`);
      console.log(`   Category: ${product.category}`);
      console.log(`   ID: ${product._id}\n`);
    });

    console.log('🎉 Database seeding completed successfully!');
    console.log('\n📝 Next steps:');
    console.log('   1. Restart your backend server');
    console.log('   2. Visit http://localhost:3000/products');
    console.log('   3. Login with your NEW account (the one registered via referral link)');
    console.log('   4. Make a purchase');
    console.log('   5. Check both accounts for 2 credits each!\n');

  } catch (error: any) {
    console.error('❌ Error seeding products:', error.message);
    console.error(error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from database');
  }
}

seedProducts();