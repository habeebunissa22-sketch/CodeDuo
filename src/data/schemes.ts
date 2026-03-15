/**
 * Government Schemes for Students in Hyderabad/Telangana
 */

import type { Scheme } from '@/types';

export const schemes: Scheme[] = [
  // Education Scholarships
  {
    id: 'ts-epass',
    name: 'Telangana ePASS Scholarship',
    category: 'education',
    description: 'Electronic Payment and Application System of Scholarships for SC/ST/BC/Minority students pursuing post-matric courses.',
    eligibility: 'SC/ST/BC/Minority students with family income below ₹2 lakhs (SC/ST) or ₹1 lakh (BC/Minority) per annum.',
    benefits: 'Full tuition fee reimbursement + maintenance allowance up to ₹1,200/month',
    applicationLink: 'https://telanganaepass.cgg.gov.in/',
    tags: ['scholarship', 'fee reimbursement', 'SC', 'ST', 'BC', 'Minority'],
    region: 'Telangana',
  },
  {
    id: 'post-matric-minority',
    name: 'Post-Matric Scholarship for Minorities',
    category: 'education',
    description: 'Central government scholarship for minority community students pursuing higher education.',
    eligibility: 'Minority community (Muslim, Christian, Sikh, Buddhist, Jain, Parsi) students with family income below ₹2 lakhs per annum.',
    benefits: 'Maintenance allowance up to ₹570/month + course fee reimbursement',
    applicationLink: 'https://scholarships.gov.in/',
    tags: ['scholarship', 'minority', 'central government'],
    region: 'India',
  },
  {
    id: 'pmsss',
    name: 'Prime Minister Special Scholarship Scheme (PMSSS)',
    category: 'education',
    description: 'Scholarship for J&K and Ladakh students to pursue higher education outside their region.',
    eligibility: 'Domicile of J&K or Ladakh with family income below ₹8 lakhs per annum.',
    benefits: 'Academic fee up to ₹1.25 lakhs/year + maintenance allowance of ₹1 lakh/year',
    applicationLink: 'https://www.aicte-india.org/schemes/students-development-schemes/PMSSS',
    tags: ['scholarship', 'J&K', 'Ladakh', 'central government'],
    region: 'India',
  },
  {
    id: 'ngfas',
    name: 'National Fellowship for Higher Education (NGFAS)',
    category: 'education',
    description: 'Fellowship for SC/ST students pursuing MPhil/PhD programs.',
    eligibility: 'SC/ST students admitted to MPhil/PhD programs in recognized universities.',
    benefits: 'Fellowship of ₹31,000/month + contingency grant of ₹10,000/year',
    applicationLink: 'https://ngfas.ugc.ac.in/',
    tags: ['fellowship', 'PhD', 'MPhil', 'SC', 'ST'],
    region: 'India',
  },
  {
    id: 'internship-stipend',
    name: 'Telangana Internship Stipend Scheme',
    category: 'employment',
    description: 'Stipend support for students undertaking internships in registered companies.',
    eligibility: 'Students enrolled in recognized institutions, interning with registered companies.',
    benefits: 'Stipend of ₹8,000-15,000/month for up to 6 months',
    applicationLink: 'https://tsinternship.cgg.gov.in/',
    tags: ['internship', 'stipend', 'employment'],
    region: 'Telangana',
  },
  
  // Business/Entrepreneurship
  {
    id: 'standup-india',
    name: 'Stand-Up India',
    category: 'business',
    description: 'Bank loans between ₹10 lakhs and ₹1 crore for SC/ST and women entrepreneurs.',
    eligibility: 'SC/ST individuals or women entrepreneurs above 18 years.',
    benefits: 'Composite loan up to ₹1 crore with 7-year repayment period',
    applicationLink: 'https://standupmitra.in/',
    tags: ['business', 'loan', 'entrepreneurship', 'SC', 'ST', 'women'],
    region: 'India',
  },
  {
    id: 'mudra-loan',
    name: 'PMEGP/Mudra Loan',
    category: 'business',
    description: 'Micro-enterprise development loans for small business ventures.',
    eligibility: 'Any Indian citizen above 18 years with a viable business plan.',
    benefits: 'Loans from ₹50,000 (Shishu) to ₹10 lakhs (Tarun) with low interest rates',
    applicationLink: 'https://mudra.org.in/',
    tags: ['business', 'loan', 'micro-enterprise', 'startup'],
    region: 'India',
  },
  {
    id: 'startup-telangana',
    name: 'Telangana State Innovation Cell (TSIC)',
    category: 'business',
    description: 'Support for student startups including mentoring, funding, and incubation.',
    eligibility: 'Students/young entrepreneurs with innovative business ideas.',
    benefits: 'Incubation support, mentoring, prototype funding up to ₹5 lakhs',
    applicationLink: 'https://startup.telangana.gov.in/',
    tags: ['startup', 'incubation', 'funding', 'innovation'],
    region: 'Telangana',
  },
  {
    id: 't-hub-incubator',
    name: 'T-Hub Student Startup Program',
    category: 'business',
    description: 'World\'s largest startup incubator program for student entrepreneurs.',
    eligibility: 'Students with innovative startup ideas from recognized institutions.',
    benefits: 'Office space, mentoring, investor connects, and market access',
    applicationLink: 'https://t-hub.co/',
    tags: ['startup', 'incubation', 'mentoring'],
    region: 'Hyderabad',
  },
  
  // Health Insurance
  {
    id: 'aarogyasri',
    name: 'Aarogyasri Health Insurance',
    category: 'health',
    description: 'Cashless health insurance for BPL families in Telangana.',
    eligibility: 'BPL families with annual income below ₹5 lakhs.',
    benefits: 'Coverage up to ₹5 lakhs/year for 1,400+ medical procedures',
    applicationLink: 'https://www.telangana.gov.in/government-schemes/aarogyasri/',
    tags: ['health', 'insurance', 'BPL', 'medical'],
    region: 'Telangana',
  },
  {
    id: 'student-health-card',
    name: 'Student Health Card',
    category: 'health',
    description: 'Health insurance coverage for students in government institutions.',
    eligibility: 'Students enrolled in government colleges and universities.',
    benefits: 'Free medical checkups, emergency coverage, and hospitalization benefits',
    applicationLink: 'https://www.telangana.gov.in/',
    tags: ['health', 'insurance', 'students'],
    region: 'Telangana',
  },
  
  // Housing
  {
    id: 'double-bedroom',
    name: 'Double Bedroom Housing Scheme',
    category: 'housing',
    description: 'Free housing for eligible poor families in Telangana.',
    eligibility: 'BPL families without pucca house, with valid documents.',
    benefits: 'Free 2BHK house (560 sq ft) with all basic amenities',
    applicationLink: 'https://housing.telangana.gov.in/',
    tags: ['housing', 'BPL', 'free house'],
    region: 'Telangana',
  },
  
  // Employment
  {
    id: 'unemployment-allowance',
    name: 'Telangana Unemployment Allowance',
    category: 'employment',
    description: 'Financial assistance for educated unemployed youth.',
    eligibility: 'Unemployed youth aged 21-35 with educational qualification.',
    benefits: 'Monthly allowance of ₹3,016 for up to 3 years',
    applicationLink: 'https://telangana.gov.in/',
    tags: ['unemployment', 'allowance', 'youth'],
    region: 'Telangana',
  },
  {
    id: 'skill-development',
    name: 'Telangana State Skill Development Mission',
    category: 'employment',
    description: 'Free skill training programs for employment readiness.',
    eligibility: 'Youth aged 18-35 seeking employment skills.',
    benefits: 'Free training in IT, hospitality, retail, healthcare sectors + placement assistance',
    applicationLink: 'https://tsds.cgg.gov.in/',
    tags: ['skill development', 'training', 'employment'],
    region: 'Telangana',
  },
  {
    id: 'tnr-employment',
    name: 'T-NR (Telangana Network of Recruitment)',
    category: 'employment',
    description: 'Government job portal for Telangana state employment opportunities.',
    eligibility: 'Job seekers with required qualifications.',
    benefits: 'Access to government job notifications, application support',
    applicationLink: 'https://www.tspsc.gov.in/',
    tags: ['employment', 'government jobs', 'recruitment'],
    region: 'Telangana',
  },
  
  // Finance
  {
    id: 'student-bank-account',
    name: 'Student Savings Account - Zero Balance',
    category: 'finance',
    description: 'Zero balance savings accounts for students with special benefits.',
    eligibility: 'Students aged 10-25 with valid student ID.',
    benefits: 'No minimum balance, free debit card, internet banking, and higher interest on deposits',
    applicationLink: 'https://www.sbi.co.in/web/personal-banking/accounts/student-savings-account',
    tags: ['banking', 'savings', 'student'],
    region: 'India',
  },
  {
    id: 'rd-account',
    name: 'Recurring Deposit for Students',
    category: 'finance',
    description: 'Special RD schemes for students to build savings habit.',
    eligibility: 'Students with valid ID, minimum age 10 years.',
    benefits: 'Start from ₹100/month, competitive interest rates (6-7%), flexible tenure',
    applicationLink: 'https://www.india.gov.in/recurring-deposit-account',
    tags: ['savings', 'investment', 'RD'],
    region: 'India',
  },
  {
    id: 'ppf-student',
    name: 'Public Provident Fund (PPF) for Minors',
    category: 'finance',
    description: 'Long-term savings scheme with tax benefits, can be opened for minors.',
    eligibility: 'Parents/guardians can open for minors, minimum ₹500/year.',
    benefits: '7.1% interest, tax deduction under 80C, loan facility after 3 years',
    applicationLink: 'https://www.nsiindia.gov.in/AccountOpening/PPFOnlineAccountOpening',
    tags: ['investment', 'tax saving', 'long-term'],
    region: 'India',
  },
];

export function searchSchemes(category?: string, query?: string): Scheme[] {
  let results = [...schemes];
  
  if (category && category !== 'all') {
    results = results.filter(s => s.category === category);
  }
  
  if (query) {
    const q = query.toLowerCase();
    results = results.filter(s => 
      s.name.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.tags.some(t => t.toLowerCase().includes(q))
    );
  }
  
  return results;
}

export function getSchemeCategories(): string[] {
  return ['education', 'business', 'health', 'housing', 'employment', 'finance'];
}
