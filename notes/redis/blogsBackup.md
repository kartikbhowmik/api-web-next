# Blogs Redis Backup (Key + JSON Value)

Below are Redis keys with their JSON values (no CLI commands).

## Entry 1
**Key:** `blogs:categories`

```json
[
  {
    "name": "All",
    "slug": "all"
  },
  {
    "name": "Recruitments",
    "slug": "recruitments"
  },
  {
    "name": "Admit Cards",
    "slug": "admit-cards"
  },
  {
    "name": "Answer Key",
    "slug": "answer-key"
  },
  {
    "name": "Result",
    "slug": "result"
  },
  {
    "name": "Tips & Tricks",
    "slug": "tips-and-tricks"
  }
]
```

## Entry 2
**Key:** `blogs:category:all:page:1`

```json
{
  "blogs": [
    {
      "id": 1,
      "date": "20 Apr 2026",
      "category": "Results",
      "cat_slug": "results",
      "title": "JEE Main Session 2 Result Declared",
      "excerpt": "NTA has announced the AIR and scorecards for over 11 lakh students.",
      "slug": "jee-main-session-2-result"
    },
    {
      "id": 2,
      "date": "19 Apr 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "SSC Selection Post Phase 14: 3003 Vacancies",
      "excerpt": "Apply online for various central government posts before May 4.",
      "slug": "ssc-phase-14-notification"
    },
    {
      "id": 3,
      "date": "18 Apr 2026",
      "category": "Admit Cards",
      "cat_slug": "admit-cards",
      "title": "SSC GD Constable Admit Card Download",
      "excerpt": "Check your exam city and download your hall ticket for the April-May window.",
      "slug": "ssc-gd-admit-card"
    },
    {
      "id": 4,
      "date": "17 Apr 2026",
      "category": "Tips & Tricks",
      "cat_slug": "tips-and-tricks",
      "title": "5 Last Minute Revision Hacks for SSC GD",
      "excerpt": "Focus on high-yield topics to maximize your score in the final week.",
      "slug": "ssc-gd-revision-hacks"
    },
    {
      "id": 5,
      "date": "16 Apr 2026",
      "category": "Answer Key",
      "cat_slug": "answer-key",
      "title": "UPSC NDA 1 2026 Answer Key Released",
      "excerpt": "Official provisional key is out; raise objections before April 22.",
      "slug": "upsc-nda-1-answer-key"
    },
    {
      "id": 6,
      "date": "15 Apr 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "Railway TTE 11,500+ Vacancy Update",
      "excerpt": "New notification expected for Travelling Ticket Examiner posts.",
      "slug": "railway-tte-vacancy-2026"
    },
    {
      "id": 7,
      "date": "14 Apr 2026",
      "category": "Results",
      "cat_slug": "results",
      "title": "CBSE Class 10th Result 2026 Direct Link",
      "excerpt": "Board results are now live on the official portal and DigiLocker.",
      "slug": "cbse-10th-result-2026"
    },
    {
      "id": 8,
      "date": "13 Apr 2026",
      "category": "Admit Cards",
      "cat_slug": "admit-cards",
      "title": "CUET UG 2026 City Intimation Slip",
      "excerpt": "NTA has released the city slips for the upcoming university entrance.",
      "slug": "cuet-ug-city-slip"
    },
    {
      "id": 9,
      "date": "12 Apr 2026",
      "category": "Tips & Tricks",
      "cat_slug": "tips-and-tricks",
      "title": "How to Master Current Affairs in 30 Days",
      "excerpt": "A strategy for covering 6 months of news for competitive exams.",
      "slug": "master-current-affairs"
    }
  ],
  "pagination": {
    "totalCount": 50,
    "totalPage": 6,
    "currentPage": 1
  }
}
```

## Entry 3
**Key:** `blogs:category:all:page:2`

```json
{
  "blogs": [
    {
      "id": 10,
      "date": "11 Apr 2026",
      "category": "Answer Key",
      "cat_slug": "answer-key",
      "title": "JEE Main Session 2 Final Answer Key",
      "excerpt": "Check the finalized keys after NTA verification of challenges.",
      "slug": "jee-main-final-key"
    },
    {
      "id": 11,
      "date": "10 Apr 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "UP Police Constable New Vacancy 2026",
      "excerpt": "Latest updates on the upcoming recruitment drive for 60,000+ posts.",
      "slug": "up-police-new-vacancy"
    },
    {
      "id": 12,
      "date": "09 Apr 2026",
      "category": "Results",
      "cat_slug": "results",
      "title": "UPSC CSE Final Toppers List 2025-26",
      "excerpt": "Meet the candidates who cleared the Civil Services examination.",
      "slug": "upsc-toppers-list"
    },
    {
      "id": 13,
      "date": "08 Apr 2026",
      "category": "Tips & Tricks",
      "cat_slug": "tips-and-tricks",
      "title": "Vedic Math Tricks for Fast Calculations",
      "excerpt": "Save precious seconds in the Quant section with these shortcuts.",
      "slug": "vedic-math-quant-tricks"
    },
    {
      "id": 14,
      "date": "07 Apr 2026",
      "category": "Admit Cards",
      "cat_slug": "admit-cards",
      "title": "MPPSC Prelims 2026 Admit Card Out",
      "excerpt": "Download link active for the April 26 State Services exam.",
      "slug": "mppsc-prelims-admit-card"
    },
    {
      "id": 15,
      "date": "06 Apr 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "SBI Clerk 2026 Notification Expected",
      "excerpt": "Bank aspirants should prepare for the Junior Associate notification.",
      "slug": "sbi-clerk-2026-update"
    },
    {
      "id": 16,
      "date": "05 Apr 2026",
      "category": "Answer Key",
      "cat_slug": "answer-key",
      "title": "JKSSB Junior Assistant Answer Key 2026",
      "excerpt": "Direct PDF link for the exam held on April 19.",
      "slug": "jkssb-answer-key"
    },
    {
      "id": 17,
      "date": "04 Apr 2026",
      "category": "Results",
      "cat_slug": "results",
      "title": "Nagaland Board HSLC/HSSLC Result Date",
      "excerpt": "NBSE results expected to be declared on April 24, 2026.",
      "slug": "nbse-result-date"
    },
    {
      "id": 18,
      "date": "03 Apr 2026",
      "category": "Tips & Tricks",
      "cat_slug": "tips-and-tricks",
      "title": "Avoid Negative Marking: Mathematical Guide",
      "excerpt": "Learn when to skip and when to take a calculated risk.",
      "slug": "negative-marking-strategy"
    }
  ],
  "pagination": {
    "totalCount": 50,
    "totalPage": 6,
    "currentPage": 2
  }
}
```

## Entry 4
**Key:** `blogs:category:all:page:3`

```json
{
  "blogs": [
    {
      "id": 19,
      "date": "02 Apr 2026",
      "category": "Admit Cards",
      "cat_slug": "admit-cards",
      "title": "NEET UG 2026 Admit Card Release Timeline",
      "excerpt": "When NTA is likely to release hall tickets for medical entrance.",
      "slug": "neet-ug-admit-card-date"
    },
    {
      "id": 20,
      "date": "01 Apr 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "Delhi Police SI Recruitment via SSC CPO",
      "excerpt": "Physical standards and application process for CPO 2026.",
      "slug": "ssc-cpo-delhi-police"
    },
    {
      "id": 21,
      "date": "31 Mar 2026",
      "category": "Results",
      "cat_slug": "results",
      "title": "IBPS Clerk Mains Provisional Allotment",
      "excerpt": "Check your bank allotment status for the 2026 cycle.",
      "slug": "ibps-clerk-allotment"
    },
    {
      "id": 22,
      "date": "30 Mar 2026",
      "category": "Answer Key",
      "cat_slug": "answer-key",
      "title": "KVS PRT Official Answer Key Out",
      "excerpt": "Download the response sheet for Kendriya Vidyalaya teacher exams.",
      "slug": "kvs-prt-answer-key"
    },
    {
      "id": 23,
      "date": "29 Mar 2026",
      "category": "Tips & Tricks",
      "cat_slug": "tips-and-tricks",
      "title": "English Grammar: Most Asked Rules",
      "excerpt": "10 grammar rules that appear every year in SSC and Banking.",
      "slug": "essential-grammar-rules"
    },
    {
      "id": 24,
      "date": "28 Mar 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "CISF Tradesman Notification PDF",
      "excerpt": "Details of the latest recruitment for Constable (Tradesman).",
      "slug": "cisf-tradesman-vacancy"
    },
    {
      "id": 25,
      "date": "27 Mar 2026",
      "category": "Admit Cards",
      "cat_slug": "admit-cards",
      "title": "REET 2026 Level 1 Admit Card Status",
      "excerpt": "Rajasthan Board updates for the teacher eligibility test.",
      "slug": "reet-admit-card-news"
    },
    {
      "id": 26,
      "date": "26 Mar 2026",
      "category": "Results",
      "cat_slug": "results",
      "title": "Bihar Board 10th Result Scrutiny Apply",
      "excerpt": "Apply for re-checking if you're not satisfied with BSEB marks.",
      "slug": "bseb-scrutiny-form"
    },
    {
      "id": 27,
      "date": "25 Mar 2026",
      "category": "Answer Key",
      "cat_slug": "answer-key",
      "title": "MP Patwari Official Answer Key Link",
      "excerpt": "Check your answers and calculate scores for the Patwari exam.",
      "slug": "mp-patwari-key"
    }
  ],
  "pagination": {
    "totalCount": 50,
    "totalPage": 6,
    "currentPage": 3
  }
}
```

## Entry 5
**Key:** `blogs:category:all:page:4`

```json
{
  "blogs": [
    {
      "id": 28,
      "date": "24 Mar 2026",
      "category": "Tips & Tricks",
      "cat_slug": "tips-and-tricks",
      "title": "Mock Test Analysis: How to do it right",
      "excerpt": "Don't just take tests; analyze your mistakes to improve.",
      "slug": "mock-test-analysis"
    },
    {
      "id": 29,
      "date": "23 Mar 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "FCI Manager Zone-wise Vacancy List",
      "excerpt": "Which zone has the lowest competition? Detailed report here.",
      "slug": "fci-manager-vacancy-analysis"
    },
    {
      "id": 30,
      "date": "22 Mar 2026",
      "category": "Admit Cards",
      "cat_slug": "admit-cards",
      "title": "CTET July 2026 Admit Card Update",
      "excerpt": "When the central teacher eligibility hall tickets will go live.",
      "slug": "ctet-admit-card-july"
    },
    {
      "id": 31,
      "date": "21 Mar 2026",
      "category": "Results",
      "cat_slug": "results",
      "title": "UGC NET JRF Result Updates",
      "excerpt": "NTA prepares to release the results for the December/June cycle.",
      "slug": "ugc-net-result"
    },
    {
      "id": 32,
      "date": "20 Mar 2026",
      "category": "Answer Key",
      "cat_slug": "answer-key",
      "title": "GATE 2026 Response Sheet Link",
      "excerpt": "Download your recorded responses for all technical papers.",
      "slug": "gate-response-sheet"
    },
    {
      "id": 33,
      "date": "19 Mar 2026",
      "category": "Tips & Tricks",
      "cat_slug": "tips-and-tricks",
      "title": "Memorizing History Dates with Mnemonics",
      "excerpt": "Visual tricks to never forget historical timelines again.",
      "slug": "history-mnemonics-tips"
    },
    {
      "id": 34,
      "date": "18 Mar 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "Agniveer Army Rally Schedule 2026",
      "excerpt": "Dates for state-wise physical rallies for Indian Army.",
      "slug": "army-agniveer-rally"
    },
    {
      "id": 35,
      "date": "17 Mar 2026",
      "category": "Admit Cards",
      "cat_slug": "admit-cards",
      "title": "BSSC Inter Level Admit Card Update",
      "excerpt": "Exam date confirmed for Bihar SSC 10+2 level examination.",
      "slug": "bssc-admit-card"
    },
    {
      "id": 36,
      "date": "16 Mar 2026",
      "category": "Results",
      "cat_slug": "results",
      "title": "RPF SI Result: PET/PST Dates",
      "excerpt": "List of candidates selected for the physical tests.",
      "slug": "rpf-si-result-out"
    }
  ],
  "pagination": {
    "totalCount": 50,
    "totalPage": 6,
    "currentPage": 4
  }
}
```

## Entry 6
**Key:** `blogs:category:all:page:5`

```json
{
  "blogs": [
    {
      "id": 37,
      "date": "15 Mar 2026",
      "category": "Answer Key",
      "cat_slug": "answer-key",
      "title": "SBI PO Memory Based Paper Solutions",
      "excerpt": "Verify your answers with our expert-solved memory based paper.",
      "slug": "sbi-po-solutions"
    },
    {
      "id": 38,
      "date": "14 Mar 2026",
      "category": "Tips & Tricks",
      "cat_slug": "tips-and-tricks",
      "title": "How to Improve Typing Speed for Skill Tests",
      "excerpt": "Software and drills to hit 40 WPM in less than a month.",
      "slug": "typing-speed-hacks"
    },
    {
      "id": 39,
      "date": "13 Mar 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "Navodaya Vidyalaya NVS Recruitment 2026",
      "excerpt": "Vacancies for teaching and non-teaching posts announced.",
      "slug": "nvs-recruitment-2026"
    },
    {
      "id": 40,
      "date": "12 Mar 2026",
      "category": "Admit Cards",
      "cat_slug": "admit-cards",
      "title": "HSSC Group C Mains Hall Ticket",
      "excerpt": "Download steps for Haryana Group C mains aspirants.",
      "slug": "hssc-mains-admit-card"
    },
    {
      "id": 41,
      "date": "11 Mar 2026",
      "category": "Results",
      "cat_slug": "results",
      "title": "RBI Grade B Phase 1 Result PDF",
      "excerpt": "Qualified roll numbers for the Phase 2 examination.",
      "slug": "rbi-grade-b-phase-1"
    },
    {
      "id": 42,
      "date": "10 Mar 2026",
      "category": "Answer Key",
      "cat_slug": "answer-key",
      "title": "SSC CPO 2026 Official Final Key",
      "excerpt": "SSC has released the final answer key for Sub-Inspector posts.",
      "slug": "ssc-cpo-final-key"
    },
    {
      "id": 43,
      "date": "09 Mar 2026",
      "category": "Tips & Tricks",
      "cat_slug": "tips-and-tricks",
      "title": "Building a Revision Schedule for Finals",
      "excerpt": "How to allocate subjects in the last 15 days before an exam.",
      "slug": "revision-schedule-tips"
    },
    {
      "id": 44,
      "date": "08 Mar 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "DRDO CEPTAM Recruitment 2026 Updates",
      "excerpt": "Latest status of technician and assistant vacancies.",
      "slug": "drdo-ceptam-vacancy"
    },
    {
      "id": 45,
      "date": "07 Mar 2026",
      "category": "Admit Cards",
      "cat_slug": "admit-cards",
      "title": "AIBE 19 Exam Admit Card Date",
      "excerpt": "Bar Council updates on the All India Bar Examination hall ticket.",
      "slug": "aibe-admit-card"
    }
  ],
  "pagination": {
    "totalCount": 50,
    "totalPage": 6,
    "currentPage": 5
  }
}
```

## Entry 7
**Key:** `blogs:category:all:page:6`

```json
{
  "blogs": [
    {
      "id": 46,
      "date": "06 Mar 2026",
      "category": "Results",
      "cat_slug": "results",
      "title": "LIC AAO Mains Final Selection List",
      "excerpt": "Names of candidates selected for the insurance officer posts.",
      "slug": "lic-aao-final-result"
    },
    {
      "id": 47,
      "date": "05 Mar 2026",
      "category": "Answer Key",
      "cat_slug": "answer-key",
      "title": "AFCAT 1 2026 Answer Key Analysis",
      "excerpt": "Score calculation and expected cut-off for Air Force entrance.",
      "slug": "afcat-answer-key-analysis"
    },
    {
      "id": 48,
      "date": "04 Mar 2026",
      "category": "Tips & Tricks",
      "cat_slug": "tips-and-tricks",
      "title": "Physics Formula Cheat Sheet for SSC",
      "excerpt": "Essential formulas for General Science section in one page.",
      "slug": "physics-formula-cheat-sheet"
    },
    {
      "id": 49,
      "date": "03 Mar 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "AAI Junior Executive Notification 2026",
      "excerpt": "Airport Authority of India recruitment for various streams.",
      "slug": "aai-junior-executive"
    },
    {
      "id": 50,
      "date": "02 Mar 2026",
      "category": "Admit Cards",
      "cat_slug": "admit-cards",
      "title": "ISRO Assistant Admit Card Update",
      "excerpt": "Check your status for the upcoming ISRO exam.",
      "slug": "isro-admit-card"
    }
  ],
  "pagination": {
    "totalCount": 50,
    "totalPage": 6,
    "currentPage": 6
  }
}
```

## Entry 8
**Key:** `blogs:category:admit-cards:page:1`

```json
{
  "blogs": [
    {
      "id": 3,
      "date": "18 Apr 2026",
      "category": "Admit Cards",
      "cat_slug": "admit-cards",
      "title": "SSC GD Constable Admit Card Download",
      "excerpt": "Check your exam city and download your hall ticket for the April-May window.",
      "slug": "ssc-gd-admit-card"
    },
    {
      "id": 8,
      "date": "13 Apr 2026",
      "category": "Admit Cards",
      "cat_slug": "admit-cards",
      "title": "CUET UG 2026 City Intimation Slip",
      "excerpt": "NTA has released the city slips for the upcoming university entrance.",
      "slug": "cuet-ug-city-slip"
    },
    {
      "id": 14,
      "date": "07 Apr 2026",
      "category": "Admit Cards",
      "cat_slug": "admit-cards",
      "title": "MPPSC Prelims 2026 Admit Card Out",
      "excerpt": "Download link active for the April 26 State Services exam.",
      "slug": "mppsc-prelims-admit-card"
    },
    {
      "id": 19,
      "date": "02 Apr 2026",
      "category": "Admit Cards",
      "cat_slug": "admit-cards",
      "title": "NEET UG 2026 Admit Card Release Timeline",
      "excerpt": "When NTA is likely to release hall tickets for medical entrance.",
      "slug": "neet-ug-admit-card-date"
    },
    {
      "id": 25,
      "date": "27 Mar 2026",
      "category": "Admit Cards",
      "cat_slug": "admit-cards",
      "title": "REET 2026 Level 1 Admit Card Status",
      "excerpt": "Rajasthan Board updates for the teacher eligibility test.",
      "slug": "reet-admit-card-news"
    },
    {
      "id": 30,
      "date": "22 Mar 2026",
      "category": "Admit Cards",
      "cat_slug": "admit-cards",
      "title": "CTET July 2026 Admit Card Update",
      "excerpt": "When the central teacher eligibility hall tickets will go live.",
      "slug": "ctet-admit-card-july"
    },
    {
      "id": 35,
      "date": "17 Mar 2026",
      "category": "Admit Cards",
      "cat_slug": "admit-cards",
      "title": "BSSC Inter Level Admit Card Update",
      "excerpt": "Exam date confirmed for Bihar SSC 10+2 level examination.",
      "slug": "bssc-admit-card"
    },
    {
      "id": 40,
      "date": "12 Mar 2026",
      "category": "Admit Cards",
      "cat_slug": "admit-cards",
      "title": "HSSC Group C Mains Hall Ticket",
      "excerpt": "Download steps for Haryana Group C mains aspirants.",
      "slug": "hssc-mains-admit-card"
    },
    {
      "id": 45,
      "date": "07 Mar 2026",
      "category": "Admit Cards",
      "cat_slug": "admit-cards",
      "title": "AIBE 19 Exam Admit Card Date",
      "excerpt": "Bar Council updates on the All India Bar Examination hall ticket.",
      "slug": "aibe-admit-card"
    }
  ],
  "pagination": {
    "totalCount": 10,
    "totalPage": 2,
    "currentPage": 1
  }
}
```

## Entry 9
**Key:** `blogs:category:admit-cards:page:2`

```json
{
  "blogs": [
    {
      "id": 50,
      "date": "02 Mar 2026",
      "category": "Admit Cards",
      "cat_slug": "admit-cards",
      "title": "ISRO Assistant Admit Card Update",
      "excerpt": "Check your status for the upcoming ISRO exam.",
      "slug": "isro-admit-card"
    }
  ],
  "pagination": {
    "totalCount": 10,
    "totalPage": 2,
    "currentPage": 2
  }
}
```

## Entry 10
**Key:** `blogs:category:answer-key:page:1`

```json
{
  "blogs": [
    {
      "id": 5,
      "date": "16 Apr 2026",
      "category": "Answer Key",
      "cat_slug": "answer-key",
      "title": "UPSC NDA 1 2026 Answer Key Released",
      "excerpt": "Official provisional key is out; raise objections before April 22.",
      "slug": "upsc-nda-1-answer-key"
    },
    {
      "id": 10,
      "date": "11 Apr 2026",
      "category": "Answer Key",
      "cat_slug": "answer-key",
      "title": "JEE Main Session 2 Final Answer Key",
      "excerpt": "Check the finalized keys after NTA verification of challenges.",
      "slug": "jee-main-final-key"
    },
    {
      "id": 16,
      "date": "05 Apr 2026",
      "category": "Answer Key",
      "cat_slug": "answer-key",
      "title": "JKSSB Junior Assistant Answer Key 2026",
      "excerpt": "Direct PDF link for the exam held on April 19.",
      "slug": "jkssb-answer-key"
    },
    {
      "id": 22,
      "date": "30 Mar 2026",
      "category": "Answer Key",
      "cat_slug": "answer-key",
      "title": "KVS PRT Official Answer Key Out",
      "excerpt": "Download the response sheet for Kendriya Vidyalaya teacher exams.",
      "slug": "kvs-prt-answer-key"
    },
    {
      "id": 27,
      "date": "25 Mar 2026",
      "category": "Answer Key",
      "cat_slug": "answer-key",
      "title": "MP Patwari Official Answer Key Link",
      "excerpt": "Check your answers and calculate scores for the Patwari exam.",
      "slug": "mp-patwari-key"
    },
    {
      "id": 32,
      "date": "20 Mar 2026",
      "category": "Answer Key",
      "cat_slug": "answer-key",
      "title": "GATE 2026 Response Sheet Link",
      "excerpt": "Download your recorded responses for all technical papers.",
      "slug": "gate-response-sheet"
    },
    {
      "id": 37,
      "date": "15 Mar 2026",
      "category": "Answer Key",
      "cat_slug": "answer-key",
      "title": "SBI PO Memory Based Paper Solutions",
      "excerpt": "Verify your answers with our expert-solved memory based paper.",
      "slug": "sbi-po-solutions"
    },
    {
      "id": 42,
      "date": "10 Mar 2026",
      "category": "Answer Key",
      "cat_slug": "answer-key",
      "title": "SSC CPO 2026 Official Final Key",
      "excerpt": "SSC has released the final answer key for Sub-Inspector posts.",
      "slug": "ssc-cpo-final-key"
    },
    {
      "id": 47,
      "date": "05 Mar 2026",
      "category": "Answer Key",
      "cat_slug": "answer-key",
      "title": "AFCAT 1 2026 Answer Key Analysis",
      "excerpt": "Score calculation and expected cut-off for Air Force entrance.",
      "slug": "afcat-answer-key-analysis"
    }
  ],
  "pagination": {
    "totalCount": 9,
    "totalPage": 1,
    "currentPage": 1
  }
}
```

## Entry 11
**Key:** `blogs:category:recruitments:page:1`

```json
{
  "blogs": [
    {
      "id": 2,
      "date": "19 Apr 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "SSC Selection Post Phase 14: 3003 Vacancies",
      "excerpt": "Apply online for various central government posts before May 4.",
      "slug": "ssc-phase-14-notification"
    },
    {
      "id": 6,
      "date": "15 Apr 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "Railway TTE 11,500+ Vacancy Update",
      "excerpt": "New notification expected for Travelling Ticket Examiner posts.",
      "slug": "railway-tte-vacancy-2026"
    },
    {
      "id": 11,
      "date": "10 Apr 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "UP Police Constable New Vacancy 2026",
      "excerpt": "Latest updates on the upcoming recruitment drive for 60,000+ posts.",
      "slug": "up-police-new-vacancy"
    },
    {
      "id": 15,
      "date": "06 Apr 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "SBI Clerk 2026 Notification Expected",
      "excerpt": "Bank aspirants should prepare for the Junior Associate notification.",
      "slug": "sbi-clerk-2026-update"
    },
    {
      "id": 20,
      "date": "01 Apr 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "Delhi Police SI Recruitment via SSC CPO",
      "excerpt": "Physical standards and application process for CPO 2026.",
      "slug": "ssc-cpo-delhi-police"
    },
    {
      "id": 24,
      "date": "28 Mar 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "CISF Tradesman Notification PDF",
      "excerpt": "Details of the latest recruitment for Constable (Tradesman).",
      "slug": "cisf-tradesman-vacancy"
    },
    {
      "id": 29,
      "date": "23 Mar 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "FCI Manager Zone-wise Vacancy List",
      "excerpt": "Which zone has the lowest competition? Detailed report here.",
      "slug": "fci-manager-vacancy-analysis"
    },
    {
      "id": 34,
      "date": "18 Mar 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "Agniveer Army Rally Schedule 2026",
      "excerpt": "Dates for state-wise physical rallies for Indian Army.",
      "slug": "army-agniveer-rally"
    },
    {
      "id": 39,
      "date": "13 Mar 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "Navodaya Vidyalaya NVS Recruitment 2026",
      "excerpt": "Vacancies for teaching and non-teaching posts announced.",
      "slug": "nvs-recruitment-2026"
    }
  ],
  "pagination": {
    "totalCount": 11,
    "totalPage": 2,
    "currentPage": 1
  }
}
```

## Entry 12
**Key:** `blogs:category:recruitments:page:2`

```json
{
  "blogs": [
    {
      "id": 44,
      "date": "08 Mar 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "DRDO CEPTAM Recruitment 2026 Updates",
      "excerpt": "Latest status of technician and assistant vacancies.",
      "slug": "drdo-ceptam-vacancy"
    },
    {
      "id": 49,
      "date": "03 Mar 2026",
      "category": "Recruitments",
      "cat_slug": "recruitments",
      "title": "AAI Junior Executive Notification 2026",
      "excerpt": "Airport Authority of India recruitment for various streams.",
      "slug": "aai-junior-executive"
    }
  ],
  "pagination": {
    "totalCount": 11,
    "totalPage": 2,
    "currentPage": 2
  }
}
```

## Entry 13
**Key:** `blogs:category:results:page:1`

```json
{
  "blogs": [
    {
      "id": 1,
      "date": "20 Apr 2026",
      "category": "Results",
      "cat_slug": "results",
      "title": "JEE Main Session 2 Result Declared",
      "excerpt": "NTA has announced the AIR and scorecards for over 11 lakh students.",
      "slug": "jee-main-session-2-result"
    },
    {
      "id": 7,
      "date": "14 Apr 2026",
      "category": "Results",
      "cat_slug": "results",
      "title": "CBSE Class 10th Result 2026 Direct Link",
      "excerpt": "Board results are now live on the official portal and DigiLocker.",
      "slug": "cbse-10th-result-2026"
    },
    {
      "id": 12,
      "date": "09 Apr 2026",
      "category": "Results",
      "cat_slug": "results",
      "title": "UPSC CSE Final Toppers List 2025-26",
      "excerpt": "Meet the candidates who cleared the Civil Services examination.",
      "slug": "upsc-toppers-list"
    },
    {
      "id": 17,
      "date": "04 Apr 2026",
      "category": "Results",
      "cat_slug": "results",
      "title": "Nagaland Board HSLC/HSSLC Result Date",
      "excerpt": "NBSE results expected to be declared on April 24, 2026.",
      "slug": "nbse-result-date"
    },
    {
      "id": 21,
      "date": "31 Mar 2026",
      "category": "Results",
      "cat_slug": "results",
      "title": "IBPS Clerk Mains Provisional Allotment",
      "excerpt": "Check your bank allotment status for the 2026 cycle.",
      "slug": "ibps-clerk-allotment"
    },
    {
      "id": 26,
      "date": "26 Mar 2026",
      "category": "Results",
      "cat_slug": "results",
      "title": "Bihar Board 10th Result Scrutiny Apply",
      "excerpt": "Apply for re-checking if you're not satisfied with BSEB marks.",
      "slug": "bseb-scrutiny-form"
    },
    {
      "id": 31,
      "date": "21 Mar 2026",
      "category": "Results",
      "cat_slug": "results",
      "title": "UGC NET JRF Result Updates",
      "excerpt": "NTA prepares to release the results for the December/June cycle.",
      "slug": "ugc-net-result"
    },
    {
      "id": 36,
      "date": "16 Mar 2026",
      "category": "Results",
      "cat_slug": "results",
      "title": "RPF SI Result: PET/PST Dates",
      "excerpt": "List of candidates selected for the physical tests.",
      "slug": "rpf-si-result-out"
    },
    {
      "id": 41,
      "date": "11 Mar 2026",
      "category": "Results",
      "cat_slug": "results",
      "title": "RBI Grade B Phase 1 Result PDF",
      "excerpt": "Qualified roll numbers for the Phase 2 examination.",
      "slug": "rbi-grade-b-phase-1"
    }
  ],
  "pagination": {
    "totalCount": 10,
    "totalPage": 2,
    "currentPage": 1
  }
}
```

## Entry 14
**Key:** `blogs:category:results:page:2`

```json
{
  "blogs": [
    {
      "id": 46,
      "date": "06 Mar 2026",
      "category": "Results",
      "cat_slug": "results",
      "title": "LIC AAO Mains Final Selection List",
      "excerpt": "Names of candidates selected for the insurance officer posts.",
      "slug": "lic-aao-final-result"
    }
  ],
  "pagination": {
    "totalCount": 10,
    "totalPage": 2,
    "currentPage": 2
  }
}
```

## Entry 15
**Key:** `blogs:category:tips-and-tricks:page:1`

```json
{
  "blogs": [
    {
      "id": 4,
      "date": "17 Apr 2026",
      "category": "Tips & Tricks",
      "cat_slug": "tips-and-tricks",
      "title": "5 Last Minute Revision Hacks for SSC GD",
      "excerpt": "Focus on high-yield topics to maximize your score in the final week.",
      "slug": "ssc-gd-revision-hacks"
    },
    {
      "id": 9,
      "date": "12 Apr 2026",
      "category": "Tips & Tricks",
      "cat_slug": "tips-and-tricks",
      "title": "How to Master Current Affairs in 30 Days",
      "excerpt": "A strategy for covering 6 months of news for competitive exams.",
      "slug": "master-current-affairs"
    },
    {
      "id": 13,
      "date": "08 Apr 2026",
      "category": "Tips & Tricks",
      "cat_slug": "tips-and-tricks",
      "title": "Vedic Math Tricks for Fast Calculations",
      "excerpt": "Save precious seconds in the Quant section with these shortcuts.",
      "slug": "vedic-math-quant-tricks"
    },
    {
      "id": 18,
      "date": "03 Apr 2026",
      "category": "Tips & Tricks",
      "cat_slug": "tips-and-tricks",
      "title": "Avoid Negative Marking: Mathematical Guide",
      "excerpt": "Learn when to skip and when to take a calculated risk.",
      "slug": "negative-marking-strategy"
    },
    {
      "id": 23,
      "date": "29 Mar 2026",
      "category": "Tips & Tricks",
      "cat_slug": "tips-and-tricks",
      "title": "English Grammar: Most Asked Rules",
      "excerpt": "10 grammar rules that appear every year in SSC and Banking.",
      "slug": "essential-grammar-rules"
    },
    {
      "id": 28,
      "date": "24 Mar 2026",
      "category": "Tips & Tricks",
      "cat_slug": "tips-and-tricks",
      "title": "Mock Test Analysis: How to do it right",
      "excerpt": "Don't just take tests; analyze your mistakes to improve.",
      "slug": "mock-test-analysis"
    },
    {
      "id": 33,
      "date": "19 Mar 2026",
      "category": "Tips & Tricks",
      "cat_slug": "tips-and-tricks",
      "title": "Memorizing History Dates with Mnemonics",
      "excerpt": "Visual tricks to never forget historical timelines again.",
      "slug": "history-mnemonics-tips"
    },
    {
      "id": 38,
      "date": "14 Mar 2026",
      "category": "Tips & Tricks",
      "cat_slug": "tips-and-tricks",
      "title": "How to Improve Typing Speed for Skill Tests",
      "excerpt": "Software and drills to hit 40 WPM in less than a month.",
      "slug": "typing-speed-hacks"
    },
    {
      "id": 43,
      "date": "09 Mar 2026",
      "category": "Tips & Tricks",
      "cat_slug": "tips-and-tricks",
      "title": "Building a Revision Schedule for Finals",
      "excerpt": "How to allocate subjects in the last 15 days before an exam.",
      "slug": "revision-schedule-tips"
    }
  ],
  "pagination": {
    "totalCount": 10,
    "totalPage": 2,
    "currentPage": 1
  }
}
```

## Entry 16
**Key:** `blogs:category:tips-and-tricks:page:2`

```json
{
  "blogs": [
    {
      "id": 48,
      "date": "04 Mar 2026",
      "category": "Tips & Tricks",
      "cat_slug": "tips-and-tricks",
      "title": "Physics Formula Cheat Sheet for SSC",
      "excerpt": "Essential formulas for General Science section in one page.",
      "slug": "physics-formula-cheat-sheet"
    }
  ],
  "pagination": {
    "totalCount": 10,
    "totalPage": 2,
    "currentPage": 2
  }
}
```
