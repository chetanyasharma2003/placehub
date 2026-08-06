import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Company, PlacementDrive, InterviewExperience, InterviewRound } from './src/models/index.js';

dotenv.config();

const COMPANIES = [
  {
    name: 'Google',
    slug: 'google',
    industry: 'Technology',
    logoUrl: 'https://via.placeholder.com/100?text=Google',
    description: 'Google is a multinational technology company specializing in search engines, cloud computing, and AI.',
    foundedYear: 1998,
    headquarters: 'Mountain View, California',
    employeeCount: '10000+',
    website: 'https://www.google.com',
    technologies: ['Go', 'Python', 'C++', 'JavaScript', 'TensorFlow'],
    hiringStatus: 'OPEN',
    stats: {
      avgPackage: 28,
      highestPackage: 55,
      yearWiseHiring: [
        { year: 2024, studentCount: 12, avgPackage: 28, highestPackage: 55 },
        { year: 2023, studentCount: 8, avgPackage: 26, highestPackage: 50 },
      ],
    },
  },
  {
    name: 'Microsoft',
    slug: 'microsoft',
    industry: 'Technology',
    logoUrl: 'https://via.placeholder.com/100?text=Microsoft',
    description: 'Microsoft is a technology corporation known for Windows, Office, and Azure cloud services.',
    foundedYear: 1975,
    headquarters: 'Redmond, Washington',
    employeeCount: '10000+',
    website: 'https://www.microsoft.com',
    technologies: ['C#', '.NET', 'Python', 'Azure', 'React'],
    hiringStatus: 'OPEN',
    stats: {
      avgPackage: 25,
      highestPackage: 50,
      yearWiseHiring: [
        { year: 2024, studentCount: 15, avgPackage: 25, highestPackage: 50 },
        { year: 2023, studentCount: 11, avgPackage: 23, highestPackage: 48 },
      ],
    },
  },
  {
    name: 'Amazon',
    slug: 'amazon',
    industry: 'E-commerce',
    logoUrl: 'https://via.placeholder.com/100?text=Amazon',
    description: 'Amazon is an e-commerce and cloud computing giant with AWS as its major service.',
    foundedYear: 1994,
    headquarters: 'Seattle, Washington',
    employeeCount: '10000+',
    website: 'https://www.amazon.com',
    technologies: ['Java', 'Python', 'AWS', 'Node.js', 'React'],
    hiringStatus: 'OPEN',
    stats: {
      avgPackage: 24,
      highestPackage: 48,
      yearWiseHiring: [
        { year: 2024, studentCount: 18, avgPackage: 24, highestPackage: 48 },
        { year: 2023, studentCount: 14, avgPackage: 22, highestPackage: 45 },
      ],
    },
  },
  {
    name: 'TCS',
    slug: 'tcs',
    industry: 'Consulting',
    logoUrl: 'https://via.placeholder.com/100?text=TCS',
    description: 'Tata Consultancy Services is an Indian multinational IT services company.',
    foundedYear: 1968,
    headquarters: 'Mumbai, India',
    employeeCount: '10000+',
    website: 'https://www.tcs.com',
    technologies: ['Java', 'Python', 'C++', 'AWS', 'SAP'],
    hiringStatus: 'OPEN',
    stats: {
      avgPackage: 8,
      highestPackage: 15,
      yearWiseHiring: [
        { year: 2024, studentCount: 45, avgPackage: 8, highestPackage: 15 },
        { year: 2023, studentCount: 38, avgPackage: 7.5, highestPackage: 14 },
      ],
    },
  },
  {
    name: 'Infosys',
    slug: 'infosys',
    industry: 'Consulting',
    logoUrl: 'https://via.placeholder.com/100?text=Infosys',
    description: 'Infosys is an Indian multinational IT services and consulting company.',
    foundedYear: 1981,
    headquarters: 'Bangalore, India',
    employeeCount: '10000+',
    website: 'https://www.infosys.com',
    technologies: ['Java', 'Python', 'Cloud', 'AI', 'Automation'],
    hiringStatus: 'OPEN',
    stats: {
      avgPackage: 7,
      highestPackage: 12,
      yearWiseHiring: [
        { year: 2024, studentCount: 42, avgPackage: 7, highestPackage: 12 },
        { year: 2023, studentCount: 35, avgPackage: 6.5, highestPackage: 11 },
      ],
    },
  },
  {
    name: 'Meta',
    slug: 'meta',
    industry: 'Technology',
    logoUrl: 'https://via.placeholder.com/100?text=Meta',
    description: 'Meta (Facebook) is a social media and metaverse technology company.',
    foundedYear: 2004,
    headquarters: 'Menlo Park, California',
    employeeCount: '5000-10000',
    website: 'https://www.meta.com',
    technologies: ['React', 'Python', 'C++', 'GraphQL', 'JavaScript'],
    hiringStatus: 'OPEN',
    stats: {
      avgPackage: 26,
      highestPackage: 52,
      yearWiseHiring: [
        { year: 2024, studentCount: 10, avgPackage: 26, highestPackage: 52 },
        { year: 2023, studentCount: 7, avgPackage: 25, highestPackage: 50 },
      ],
    },
  },
  {
    name: 'Apple',
    slug: 'apple',
    industry: 'Technology',
    logoUrl: 'https://via.placeholder.com/100?text=Apple',
    description: 'Apple is a technology company known for iPhone, Mac, and ecosystem.',
    foundedYear: 1976,
    headquarters: 'Cupertino, California',
    employeeCount: '5000-10000',
    website: 'https://www.apple.com',
    technologies: ['Swift', 'Objective-C', 'Python', 'C++', 'Machine Learning'],
    hiringStatus: 'OPEN',
    stats: {
      avgPackage: 27,
      highestPackage: 54,
      yearWiseHiring: [
        { year: 2024, studentCount: 9, avgPackage: 27, highestPackage: 54 },
        { year: 2023, studentCount: 6, avgPackage: 26, highestPackage: 52 },
      ],
    },
  },
  {
    name: 'Goldman Sachs',
    slug: 'goldman-sachs',
    industry: 'Finance',
    logoUrl: 'https://via.placeholder.com/100?text=Goldman+Sachs',
    description: 'Goldman Sachs is a leading global investment banking and financial services firm.',
    foundedYear: 1869,
    headquarters: 'New York, USA',
    employeeCount: '5000-10000',
    website: 'https://www.goldmansachs.com',
    technologies: ['Python', 'Java', 'C++', 'Machine Learning', 'Scala'],
    hiringStatus: 'OPEN',
    stats: {
      avgPackage: 30,
      highestPackage: 60,
      yearWiseHiring: [
        { year: 2024, studentCount: 8, avgPackage: 30, highestPackage: 60 },
        { year: 2023, studentCount: 5, avgPackage: 28, highestPackage: 58 },
      ],
    },
  },
];

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Company.deleteMany({});
    await PlacementDrive.deleteMany({});
    console.log('✅ Cleared old data');

    // Add companies
    const savedCompanies = await Company.insertMany(COMPANIES);
    console.log(`✅ Added ${savedCompanies.length} companies`);

    // Add placement drives
    const drives = [];
    for (const company of savedCompanies) {
      drives.push(
        {
          companyId: company._id,
          role: 'Software Engineer',
          type: 'FULL_TIME',
          package: {
            baseSalary: Math.floor(company.stats.avgPackage * 0.8),
            bonus: Math.floor(company.stats.avgPackage * 0.2),
            totalLPA: company.stats.avgPackage,
          },
          registrationDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
          status: 'REGISTRATION_OPEN',
          eligibility: {
            minCGPA: 6.5,
            allowedBranches: ['CSE', 'IT', 'ECE'],
          },
          hiringCycle: '2024-2025',
          openPositions: Math.floor(Math.random() * 15) + 5,
          location: 'HYBRID',
        },
        {
          companyId: company._id,
          role: 'Data Scientist',
          type: 'FULL_TIME',
          package: {
            baseSalary: Math.floor(company.stats.avgPackage * 0.75),
            bonus: Math.floor(company.stats.avgPackage * 0.25),
            totalLPA: company.stats.avgPackage - 2,
          },
          registrationDeadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
          status: 'REGISTRATION_OPEN',
          eligibility: {
            minCGPA: 7.0,
            allowedBranches: ['CSE'],
          },
          hiringCycle: '2024-2025',
          openPositions: Math.floor(Math.random() * 8) + 2,
          location: 'REMOTE',
        }
      );
    }

    await PlacementDrive.insertMany(drives);
    console.log(`✅ Added ${drives.length} placement drives`);

    console.log('\n✅ DATA SEEDING COMPLETE!\n');
    console.log('Companies added:');
    savedCompanies.forEach((c) => console.log(`  • ${c.name} - ${c.stats.avgPackage} LPA`));

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
