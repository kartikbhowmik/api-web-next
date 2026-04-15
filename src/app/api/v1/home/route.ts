import { NextResponse } from 'next/server';

export async function GET() {
  let data = {
    pyqs: [
        {
            icon: "📘",
            name: "SSC GD",
            description: "Practice SSC GD previous year questions with exam-wise and topic-wise solutions.",
            slug: "ssc-gd"
        },
        {
            icon: "📝",
            name: "SSC MTS",
            description: "Improve your speed and accuracy with solved SSC MTS PYQs from all years.",
            slug: "ssc-mts"
        },
        {
            icon: "🎓",
            name: "SSC CHSL",
            description: "Master SSC CHSL with topic-wise and exam-wise PYQs along with video explanations.",
            slug: "ssc-chsl"
        }
    ],
    blogs: [
        {
        date: "12 Dec 2025",
        category: "SSC",
        cat_slug: "ssc",
        title: "How to Use Previous Year Questions for SSC GD",
        excerpt: "Learn the smart way to analyze PYQs and boost your SSC GD exam score effectively.",
        slug: "ssc-gd-pyq-guide",
        },
        {
        date: "10 Dec 2025",
        category: "Strategy",
        cat_slug: "strategy",
        title: "SSC CHSL Preparation Strategy Using PYQs",
        excerpt: "Understand patterns, repeated questions, and time management tips for the upcoming exam.",
        slug: "ssc-chsl-strategy",
        },
        {
        date: "08 Dec 2025",
        category: "English",
        cat_slug: "english",
        title: "Mastering English Grammar via Previous Papers",
        excerpt: "The most repeated grammar rules found in the last 5 years of competitive exams.",
        slug: "english-grammar-pyqs",
        },
        {
        date: "05 Dec 2025",
        category: "Maths",
        cat_slug: "maths",
        title: "Quantitative Aptitude: Speed Math Tricks",
        excerpt: "How toppers solve complex math problems in under 30 seconds using smart shortcuts.",
        slug: "maths-speed-tricks",
        },
        {
        date: "02 Dec 2025",
        category: "Updates",
        cat_slug: "updates",
        title: "Upcoming SSC Exams Calendar 2026",
        excerpt: "Check out the official dates and start your preparation journey early with our tools.",
        slug: "ssc-calendar-2026",
        },
        {
        date: "28 Nov 2025",
        category: "GS",
        cat_slug: "gs",
        title: "Static GK: Important Topics to Revise",
        excerpt: "A list of high-yield static GK topics that appear frequently in almost every set.",
        slug: "static-gk-topics",
        }
    ],
    coourses: [
        {
        title: "SSC GD Complete Course",
        category: "SSC GD",
        cat_slug: "ssc-gd", // Added for linking
        thumbnail: "/assets/uploads/courses/course1.jpg",
        classesCount: 45,
        description: "Complete syllabus coverage with PYQs, practice sets, and expert explanations.",
        slug: "ssc-gd-complete-course",
        },
        {
        title: "SSC MTS Target Batch",
        category: "SSC MTS",
        cat_slug: "ssc-mts",
        thumbnail: "/assets/uploads/courses/course2.jpg",
        classesCount: 38,
        description: "Strategic preparation focused on previous year patterns for maximum marks.",
        slug: "ssc-mts-target-batch",
        },
        {
        title: "SSC CHSL Success Pack",
        category: "SSC CHSL",
        cat_slug: "ssc-chsl",
        thumbnail: "/assets/uploads/courses/course3.jpg",
        classesCount: 52,
        description: "In-depth video solutions and topic-wise mastery for Tier 1 and Tier 2.",
        slug: "ssc-chsl-success-pack",
        },
    ],
  };
  
  return NextResponse.json(
        {
            success: true,
            message: "Home data facthed",
            data
        },
        { status: 200 }
    );
}