import Hero from "@/components/home/Hero";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import ExplorePYQSets from "@/components/home/PYQCards";
import LatestBlogs from "@/components/home/LatestBlogs";
import BookmarkedCourses from "@/components/home/BookmarkedCourses";
import axios from "axios";
import { getEnv } from "@/lib/env";

export default async function Home() {
  const { BASE_URL } = getEnv();
  const response = await axios.get(`${BASE_URL}/api/v1/home`);
  // console.log(response.data);
  const responseData = response.data;
  if(!responseData.success){
    // unable to get success from api
  }

  const pyqsData = responseData.data.pyqs;
  const blogsData = responseData.data.blogs;
  const coursesData = responseData.data.courses;

  // console.log(pyqsData)
  // console.log(blogsData)
  // console.log(coursesData)

  return (
    <>
      <Hero />
      <WhyChooseUs />
      <ExplorePYQSets data={pyqsData}/>
      <LatestBlogs data={blogsData} />
      <BookmarkedCourses data={coursesData} />
    </>
  );
}
