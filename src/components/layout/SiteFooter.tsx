import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div>
            <h3 className="mb-3 text-2xl font-bold text-orange-500">Solved PYQs</h3>
            <p className="text-sm leading-relaxed">
              Master competitive exams with expertly solved Previous Year Questions, smart filters, and video
              explanations.
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-lg font-semibold text-white">Important Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/about-us" className="transition hover:text-orange-500">About Us</Link></li>
              <li><Link href="/contact-us" className="transition hover:text-orange-500">Contact Us</Link></li>
              <li><Link href="/privacy-policy" className="transition hover:text-orange-500">Privacy Policy</Link></li>
              <li><Link href="/refund-policy" className="transition hover:text-orange-500">Refund Policy</Link></li>
              <li><Link href="/disclaimer" className="transition hover:text-orange-500">Disclaimer</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-lg font-semibold text-white">Important Pages</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/pyqs" className="transition hover:text-orange-500">PYQs</Link></li>
              <li><Link href="/blogs" className="transition hover:text-orange-500">Blogs</Link></li>
              <li><Link href="/courses" className="transition hover:text-orange-500">Courses</Link></li>
              <li><Link href="/login" className="transition hover:text-orange-500">Login</Link></li>
              <li><Link href="/register" className="transition hover:text-orange-500">Register</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-lg font-semibold text-white">Follow Us</h4>
            <div className="flex space-x-4">
              {['f', 'i', 'y', 't'].map((letter, index) => (
                <span
                  key={index}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-800 text-sm font-semibold uppercase"
                >
                  {letter}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-gray-800 pt-6 text-center text-sm">© Solved PYQs. All rights reserved.</div>
      </div>
    </footer>
  );
}
