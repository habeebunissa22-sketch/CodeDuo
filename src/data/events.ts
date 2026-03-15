/**
 * Student Events - Future events (2026-2027) for Hyderabad/Telangana students
 * Only includes upcoming events with real registration links
 */

import type { StudentEvent } from '@/types';

export const events: StudentEvent[] = [
  // 2026 Hackathons
  {
    id: 'sih-2026',
    title: 'Smart India Hackathon 2026 (SIH)',
    eventType: 'hackathon',
    date: 'December 2026',
    location: 'Nationwide (Hyderabad nodal center)',
    description: 'Government of India\'s flagship hackathon. Solve problems posed by various ministries and departments. Grand finale at designated nodal centers across India.',
    prizes: 'Prizes up to ₹1,00,000 per problem statement',
    registrationLink: 'https://sih.gov.in',
    eligibility: 'All college students (UG/PG)',
    deadline: 'October 2026',
    tags: ['government', 'innovation', 'nationwide', '2026'],
  },
  {
    id: 'gs-hackathon-2026',
    title: 'Goldman Sachs India Hackathon 2026',
    eventType: 'hackathon',
    date: 'March 2026',
    location: 'Virtual + Goldman Sachs Hyderabad Office',
    description: 'Annual coding hackathon by Goldman Sachs India for engineering students. Solve real-world financial technology problems and win exciting prizes.',
    prizes: 'Prizes up to ₹3,00,000 + PPO opportunities',
    registrationLink: 'https://www.goldmansachs.com/careers/students/programs-and-internships/india/hackathon',
    eligibility: 'Engineering students (2nd, 3rd, 4th year)',
    deadline: 'February 2026',
    tags: ['coding', 'finance', 'internship', 'PPO', '2026'],
  },
  {
    id: 'ieee-hackathon-2026',
    title: 'IEEE Hyderabad Section Hackathon 2026',
    eventType: 'hackathon',
    date: 'April 2026',
    location: 'IEEE Office, Hyderabad',
    description: 'Annual IEEE hackathon focusing on IEEE core technologies - IoT, AI, and sustainable development. Great networking opportunity with industry professionals.',
    prizes: 'Prizes up to ₹1,50,000 + IEEE membership benefits',
    registrationLink: 'https://events.vtools.ieee.org',
    eligibility: 'IEEE student members',
    deadline: 'March 2026',
    tags: ['IEEE', 'IoT', 'AI', 'sustainability', '2026'],
  },
  {
    id: 'iiit-hackathon-2026',
    title: 'IIIT Hyderabad Blockchain Hackathon 2026',
    eventType: 'hackathon',
    date: 'May 2026',
    location: 'IIIT Hyderabad Campus',
    description: 'Focus on blockchain technology and Web3 applications. Build decentralized applications for real-world use cases. Open to all students interested in blockchain.',
    prizes: 'Prizes up to ₹2,00,000 + Incubation opportunity',
    registrationLink: 'https://iiit.ac.in/events',
    eligibility: 'All college students with blockchain interest',
    deadline: 'April 2026',
    tags: ['blockchain', 'Web3', 'DeFi', '2026'],
  },
  {
    id: 'ts-innovation-challenge-2026',
    title: 'Telangana State Innovation Challenge 2026',
    eventType: 'competition',
    date: 'February 2026',
    location: 'Hyderabad',
    description: 'Annual innovation challenge by Telangana State Innovation Cell. Solve state-level problems and get government implementation support for your solutions.',
    prizes: 'Prizes up to ₹10,00,000 + Government implementation',
    registrationLink: 'https://startup.telangana.gov.in',
    eligibility: 'All residents of Telangana',
    deadline: 'January 2026',
    tags: ['government', 'innovation', 'social impact', '2026'],
  },
  {
    id: 'codesprint-2026',
    title: 'CodeSprint India 2026',
    eventType: 'competition',
    date: 'January 2026',
    location: 'Virtual',
    description: 'Online coding competition with multiple rounds of increasing difficulty. Test your algorithms and data structures skills against the best.',
    prizes: 'Prizes up to ₹50,000 + Goodies',
    registrationLink: 'https://unstop.com/hackathons',
    eligibility: 'All students',
    deadline: 'December 2025',
    tags: ['coding', 'algorithms', 'online', '2026'],
  },
  {
    id: 'ieee-conference-2026',
    title: 'IEEE Hyderabad Section Conference 2026',
    eventType: 'conference',
    date: 'June 2026',
    location: 'Hyderabad',
    description: 'Annual IEEE conference featuring technical sessions, paper presentations, and networking with industry professionals from top tech companies.',
    prizes: 'Best paper awards',
    registrationLink: 'https://events.vtools.ieee.org',
    eligibility: 'IEEE members and students',
    deadline: 'May 2026',
    tags: ['IEEE', 'conference', 'networking', '2026'],
  },
  {
    id: 'hyd-tech-summit-2026',
    title: 'Hyderabad Tech Summit 2026',
    eventType: 'conference',
    date: 'November 2026',
    location: 'HICC, Hyderabad',
    description: 'Premier technology conference in Hyderabad featuring talks from industry leaders, startup showcases, and networking opportunities with top companies.',
    prizes: 'N/A',
    registrationLink: 'https://hyderabadtechsummit.com',
    eligibility: 'All students and professionals',
    deadline: 'October 2026',
    tags: ['technology', 'networking', 'career', '2026'],
  },
  
  // 2027 Events
  {
    id: 'sih-2027',
    title: 'Smart India Hackathon 2027 (SIH)',
    eventType: 'hackathon',
    date: 'December 2027',
    location: 'Nationwide (Hyderabad nodal center)',
    description: 'Government of India\'s flagship hackathon. Solve problems posed by various ministries. Grand finale at designated nodal centers.',
    prizes: 'Prizes up to ₹1,00,000 per problem statement',
    registrationLink: 'https://sih.gov.in',
    eligibility: 'All college students (UG/PG)',
    deadline: 'October 2027',
    tags: ['government', 'innovation', 'nationwide', '2027'],
  },
  {
    id: 'gs-hackathon-2027',
    title: 'Goldman Sachs India Hackathon 2027',
    eventType: 'hackathon',
    date: 'March 2027',
    location: 'Virtual + Goldman Sachs Hyderabad Office',
    description: 'Annual coding hackathon by Goldman Sachs India. Solve real-world financial technology problems.',
    prizes: 'Prizes up to ₹3,00,000 + PPO opportunities',
    registrationLink: 'https://www.goldmansachs.com/careers/students/programs-and-internships/india/hackathon',
    eligibility: 'Engineering students (2nd, 3rd, 4th year)',
    deadline: 'February 2027',
    tags: ['coding', 'finance', 'internship', 'PPO', '2027'],
  },
  {
    id: 'ts-innovation-challenge-2027',
    title: 'Telangana State Innovation Challenge 2027',
    eventType: 'competition',
    date: 'February 2027',
    location: 'Hyderabad',
    description: 'Annual innovation challenge by Telangana State Innovation Cell. Solve state-level problems with innovative solutions.',
    prizes: 'Prizes up to ₹10,00,000 + Government implementation',
    registrationLink: 'https://startup.telangana.gov.in',
    eligibility: 'All residents of Telangana',
    deadline: 'January 2027',
    tags: ['government', 'innovation', 'social impact', '2027'],
  },
  
  // Ongoing Programs (Rolling - for 2026-2027)
  {
    id: 'iiit-ml-training-2026',
    title: 'AI/ML Training at IIIT Hyderabad',
    eventType: 'workshop',
    date: 'Rolling Batches 2026-2027',
    location: 'IIIT Hyderabad Campus',
    description: 'Student training for research internship on AI/ML at IIIT Hyderabad. Comprehensive training program with hands-on projects and mentorship.',
    prizes: 'Certificate + Research internship opportunity',
    registrationLink: 'https://ihub-data.ai/archives/courses',
    eligibility: 'Engineering students (3rd, 4th year)',
    deadline: 'Rolling admissions',
    tags: ['AI', 'ML', 'research', 'internship', '2026'],
  },
  {
    id: 't-hub-visit-2026',
    title: 'T-Hub Student Visit Program',
    eventType: 'workshop',
    date: 'Every Saturday 2026-2027',
    location: 'T-Hub, Raidurg, Hyderabad',
    description: 'Weekly student visits to T-Hub - world\'s largest startup incubator. Learn about entrepreneurship and the startup ecosystem.',
    prizes: 'Certificate of participation',
    registrationLink: 'https://t-hub.co/student-visit',
    eligibility: 'All students',
    deadline: 'Register 1 week in advance',
    tags: ['startup', 'entrepreneurship', 'networking', '2026'],
  },
  {
    id: 'we-hub-entrepreneurship-2026',
    title: 'WE Hub Women Entrepreneurship Program',
    eventType: 'competition',
    date: 'Rolling Applications 2026-2027',
    location: 'WE Hub, Hyderabad',
    description: 'Government of Telangana\'s initiative for women entrepreneurs. Business incubation and funding support for women-led startups.',
    prizes: 'Seed funding up to ₹25,00,000 + Mentoring',
    registrationLink: 'https://wehub.telangana.gov.in',
    eligibility: 'Women entrepreneurs and students with business ideas',
    deadline: 'Rolling applications',
    tags: ['women', 'entrepreneurship', 'funding', 'incubation', '2026'],
  },
  {
    id: 'thub-incubator-2026',
    title: 'T-Hub Startup Incubation Program',
    eventType: 'workshop',
    date: 'Rolling Applications 2026-2027',
    location: 'T-Hub, Hyderabad',
    description: 'Comprehensive startup incubation program for student entrepreneurs. Get mentorship, funding access, and workspace at India\'s largest incubator.',
    prizes: 'Seed funding + Mentorship + Workspace',
    registrationLink: 'https://t-hub.co/programs',
    eligibility: 'Student entrepreneurs with MVP',
    deadline: 'Rolling applications',
    tags: ['startup', 'incubation', 'funding', 'mentorship', '2026'],
  },
  {
    id: 'nasscom-tech-2026',
    title: 'NASSCOM Tech Startup Summit 2026',
    eventType: 'conference',
    date: 'July 2026',
    location: 'Hyderabad International Convention Centre',
    description: 'Premier startup summit featuring sessions from successful founders, investor meetups, and startup showcases. Great for networking and learning.',
    prizes: 'N/A',
    registrationLink: 'https://nasscom.in/events',
    eligibility: 'All students and entrepreneurs',
    deadline: 'June 2026',
    tags: ['startup', 'networking', 'investors', '2026'],
  },
];

export function searchEvents(type?: string, query?: string): StudentEvent[] {
  let results = [...events];
  
  if (type && type !== 'all') {
    results = results.filter(e => e.eventType === type);
  }
  
  if (query) {
    const q = query.toLowerCase();
    results = results.filter(e => 
      e.title.toLowerCase().includes(q) ||
      e.description.toLowerCase().includes(q) ||
      e.tags.some(t => t.toLowerCase().includes(q))
    );
  }
  
  return results;
}

export function getEventTypes(): string[] {
  return ['hackathon', 'workshop', 'webinar', 'competition', 'conference'];
}

export function getUpcomingEvents(): StudentEvent[] {
  return events.sort((a, b) => {
    // Sort by date, with "Rolling" at the top
    if (a.date.includes('Rolling') || a.date.includes('Every')) return -1;
    if (b.date.includes('Rolling') || b.date.includes('Every')) return 1;
    
    // 2026 events before 2027
    if (a.date.includes('2026') && b.date.includes('2027')) return -1;
    if (a.date.includes('2027') && b.date.includes('2026')) return 1;
    
    return 0;
  });
}
