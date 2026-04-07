import type { Metadata } from "next";
import MobileGreeting from "@/components/alerts/MobileGreatingAlert";
import PageHead from "@/components/user/pageHeadingandMessage";
import { FaHome } from "react-icons/fa";

// import widgrts components
import ActivitiesWidget from "@/components/user/ActivitiesWidget";
import PurchasedSetsWidget from "@/components/user/PurchasedSetsWidget";
import BookmarkedPYQsWidget from "@/components/user/BookmarkedPYQsWidget";
import BookmarkedClassesWidget from "@/components/user/BookmarkedClassesWidget";
import BookmarkedBlogsWidget from "@/components/user/BookmarkedBlogsWidget";
import YourCommentsWidget from "@/components/user/YourCommentsWidget";
import YouLikedWidget from "@/components/user/YouLikedWidget";
import YourMessagesWidget from "@/components/user/YourMessagesWidget";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Dashboard Page Meta Description",
};

export default function UserDashboard() {
  return (
    <>
      <MobileGreeting userName="Kartik Bhowmik" />
      <PageHead userName="Kartik Bhowmik" pageName="Overview">
        <FaHome />
      </PageHead>
      {/* <!-- Widgets Container Start --> */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ActivitiesWidget />
        <PurchasedSetsWidget />
        <BookmarkedPYQsWidget/>
        <BookmarkedClassesWidget/>
        <BookmarkedBlogsWidget />
        <YourCommentsWidget/>
        <YouLikedWidget/>
        <YourMessagesWidget/>
      </div>
      {/* <!-- Widgets Container Start --> */}
    </>
  );
}