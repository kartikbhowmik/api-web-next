import Hero from "@/components/home/Hero";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import ExplorePYQSets from "@/components/home/PYQCards";
import LatestBlogs from "@/components/home/LatestBlogs";
import BookmarkedCourses from "@/components/home/BookmarkedCourses";

export default function Home() {
  return (
    <>
      <Hero />
      <WhyChooseUs />
      <ExplorePYQSets />
      <LatestBlogs />
      <BookmarkedCourses />
    </>
  );
}
