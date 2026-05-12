export type BlogAuthor = {
  name: string;
  avatarInitials: string;
  role?: string;
};

export type BlogCategory = {
  name: string;
  slug: string;
};

export type BlogStat = {
  label: string;
  value: string;
};

export type BlogTable = {
  title?: string;
  headers?: string[];
  rows: string[][];
};

export type BlogContentBlock =
  | {
      type: 'paragraph';
      text: string;
      emphasis?: string[];
    }
  | {
      type: 'heading';
      id: string;
      level: 2 | 3 | 4;
      text: string;
    }
  | {
      type: 'list';
      items: string[];
    }
  | {
      type: 'table';
      table: BlogTable;
    }
  | {
      type: 'notice';
      title: string;
      items: { label: string; href: string; value: string }[];
    };

export type BlogComment = {
  id: string;
  author: string;
  avatarInitials: string;
  postedAt: string;
  body: string;
  likes: string;
  replies?: BlogComment[];
  isAdmin?: boolean;
};

export type BlogNavigationItem = {
  title: string;
  href: string;
};

export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  author: BlogAuthor;
  category: BlogCategory;
  stats: BlogStat[];
  tags: string[];
  hero: {
    title: string;
    subtitle: string;
    videoUrl: string;
  };
  content: BlogContentBlock[];
  tableOfContents: { id: string; title: string; children?: { id: string; title: string }[] }[];
  comments: BlogComment[];
  previous?: BlogNavigationItem;
  next?: BlogNavigationItem;
};

const dummyBlogPost: BlogPost = {
  id: 'blog-sbi-cbo-2026',
  slug: 'sbi-cbo-recruitment-2026',
  title: 'SBI CBO Recruitment 2026 - Circle Based Officer (CBO) 2273 Vacancy',
  excerpt:
    'The State Bank of India has released a Circle Based Officer recruitment notification. Review eligibility, application fees, selection process, important dates, and useful links in one place.',
  publishedAt: '12 Dec 2025',
  author: {
    name: 'Kartik Bhowmik',
    avatarInitials: 'KB',
    role: 'Exam updates editor',
  },
  category: {
    name: 'Recruitments',
    slug: 'recruitments',
  },
  stats: [
    { label: 'Bookmarks', value: '2.4k' },
    { label: 'Likes', value: '1.1k' },
    { label: 'Comments', value: '200' },
  ],
  tags: ['SBI', 'CBO', 'Banking'],
  hero: {
    title: 'SBI CBO Recruitment 2026',
    subtitle: 'Notification, vacancy, eligibility, selection process, and application details.',
    videoUrl: 'https://www.youtube.com/embed/jO7lMXe3Uas',
  },
  tableOfContents: [
    { id: 'overview', title: 'SBI CBO Recruitment 2026 - Overview' },
    {
      id: 'eligibility-criteria',
      title: 'Eligibility Criteria',
      children: [
        { id: 'age-limit', title: 'Age Limit' },
        { id: 'age-relaxation', title: 'Upper age relaxation' },
        { id: 'educational-qualification', title: 'Educational Qualification' },
      ],
    },
    { id: 'application-fee', title: 'Application Fee' },
    { id: 'selection-process', title: 'Selection Process' },
    { id: 'how-to-apply', title: 'How to Apply For SBI CBO Recruitment?' },
    { id: 'important-dates', title: 'Important Dates' },
    { id: 'important-links-n-notice', title: 'Important Links & Notification' },
  ],
  content: [
    {
      type: 'paragraph',
      text:
        'SBI CBO Recruitment 2026: The State Bank of India (SBI) has released the latest notification for the post of Circle Based Officer (CBO) with 2273 vacancies. Eligible candidates can apply from the official website starting from 29th January 2026. All important details related to SBI CBO Recruitment 2026 are given below.',
      emphasis: ['SBI CBO Recruitment 2026', 'Circle Based Officer (CBO)', '29th January 2026'],
    },
    { type: 'heading', id: 'overview', level: 2, text: 'SBI CBO Recruitment 2026 - Overview' },
    {
      type: 'table',
      table: {
        rows: [
          ['Name of Organization', 'State Bank of India (SBI)'],
          ['Last Date', '25 Feb 2026'],
          ['Total Vacancies', '2273 Posts'],
          ['Name of Post', 'Circle Based Officer (CBO)'],
          ['Mode of Application', 'Online'],
          ['Category', 'Bank Job'],
          ['Job Location', 'All India'],
          ['Official Website', 'www.sbi.co.in'],
        ],
      },
    },
    { type: 'heading', id: 'eligibility-criteria', level: 2, text: 'Eligibility Criteria' },
    { type: 'heading', id: 'age-limit', level: 3, text: 'Age Limit' },
    {
      type: 'paragraph',
      text: 'Candidates should not be less than 21 years of age and should not be more than 30 years of age as on 31st December 2025.',
    },
    { type: 'heading', id: 'age-relaxation', level: 4, text: 'Upper Age Relaxation' },
    {
      type: 'list',
      items: [
        'SC/ST candidates: 5 years',
        'OBC candidates: 3 years',
        'PwBD/UR-EWS candidates: 10 years',
        'PwBD (OBC) candidates: 13 years',
        'PwBD (SC/ST) candidates: 15 years',
      ],
    },
    { type: 'heading', id: 'educational-qualification', level: 3, text: 'Educational Qualification' },
    {
      type: 'paragraph',
      text:
        'Candidates should have a graduation degree in any discipline from a recognized university or an equivalent qualification recognized by the Central Government.',
    },
    { type: 'heading', id: 'application-fee', level: 2, text: 'Application Fee' },
    {
      type: 'list',
      items: [
        'General candidates: Rs. 750/-',
        'OBC candidates: Rs. 750/-',
        'EWS candidates: Rs. 750/-',
        'SC, ST, and PwBD candidates: Free',
      ],
    },
    {
      type: 'paragraph',
      text:
        'Payment mode: Candidates can pay their examination fees through an online payment gateway using debit card, credit card, net banking, or UPI.',
    },
    { type: 'heading', id: 'selection-process', level: 2, text: 'Selection Process' },
    {
      type: 'list',
      items: [
        'Selection will be based on an online test, screening, and interview.',
        'The objective test duration is 2 hours and includes 4 sections for a total of 120 marks.',
        'There will be no penalty for wrong answers in objective tests.',
        'There will be separate timing for every section.',
      ],
    },
    {
      type: 'table',
      table: {
        headers: ['Test Name', 'No. of MCQ', 'Max Marks', 'Duration'],
        rows: [
          ['English Language', '30', '30', '30 Minutes'],
          ['Banking Knowledge', '40', '40', '40 Minutes'],
          ['General Awareness/Economy', '30', '30', '30 Minutes'],
          ['Computer Aptitude', '20', '20', '20 Minutes'],
          ['Total', '120', '120', '02 Hours'],
        ],
      },
    },
    { type: 'heading', id: 'how-to-apply', level: 2, text: 'How To Apply For SBI CBO Recruitment?' },
    {
      type: 'list',
      items: [
        'Visit the official recruitment portal.',
        'Click on the online application link.',
        'Fill out the application form with correct details.',
        'Upload passport size photograph, signature, and other required documents.',
        'Pay the application fee as per your category and submit the form.',
        'Take a printout of the submitted application form for future reference.',
      ],
    },
    { type: 'heading', id: 'important-dates', level: 2, text: 'Important Dates of SBI CBO Recruitment 2026' },
    {
      type: 'table',
      table: {
        rows: [
          ['Starting Date of Apply Online', '29 January 2026'],
          ['Last Date of Apply Online', '25 February 2026'],
          ['Admit Card Release', 'Before Exam'],
          ['Exam Date', 'To be notified'],
        ],
      },
    },
    { type: 'heading', id: 'important-links-n-notice', level: 2, text: 'Important Links & Notification' },
    {
      type: 'notice',
      title: 'Important Web Links',
      items: [
        { label: 'Online Application Link', href: '#', value: 'Apply Online' },
        { label: 'Advertisement Details', href: '#', value: 'Download Notification' },
        { label: 'Official Website', href: 'https://www.sbi.co.in', value: 'Visit Website' },
      ],
    },
  ],
  comments: [
    {
      id: 'comment-1',
      author: 'Kartik Bhowmik',
      avatarInitials: 'KB',
      postedAt: '2 hours ago',
      body: 'This article helped me understand the topic clearly. Please upload more previous year question solutions!',
      likes: '25',
    },
    {
      id: 'comment-2',
      author: 'Rahul Sarkar',
      avatarInitials: 'RS',
      postedAt: '2 hours ago',
      body: 'The table format makes the recruitment information easy to revise before applying.',
      likes: '1.1k',
      replies: [
        {
          id: 'comment-2-reply-1',
          author: 'Admin',
          avatarInitials: 'SP',
          postedAt: '1 hour ago',
          body: 'Thank you Rahul! More PYQs and recruitment updates are coming soon.',
          likes: '18',
          isAdmin: true,
        },
      ],
    },
    {
      id: 'comment-3',
      author: 'Salman Khan',
      avatarInitials: 'SK',
      postedAt: '45 minutes ago',
      body: 'Please add a quick checklist for documents required during the application process.',
      likes: '64',
    },
  ],
  previous: {
    title: 'SSC GD 2026-2027 Apply Notification Out',
    href: '/blog/ssc-gd-2026-2027-apply-notification-out',
  },
  next: {
    title: 'Assam ADRE 3.0 Apply Notification Out',
    href: '/blog/assam-adre-3-apply-notification-out',
  },
};

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  // API-ready seam: replace this dummy-data lookup with a fetch call when the blog detail API is available.
  if (!slug || slug === dummyBlogPost.slug) {
    return dummyBlogPost;
  }

  return {
    ...dummyBlogPost,
    id: `dummy-${slug}`,
    slug,
  };
}

export async function getBlogSlugs() {
  return [dummyBlogPost.slug];
}
