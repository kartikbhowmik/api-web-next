export default function CourseLoading() {
  return (
    <div className="bg-gray-100">
      <div className="flex flex-col lg:flex-row gap-4 max-w-7xl mx-auto lg:px-6 lg:py-12">
        <main className="lg:basis-[70%]">
          <div className="bg-white lg:shadow-sm lg:border lg:rounded-sm overflow-hidden min-h-[700px]">
            <div className="aspect-video bg-slate-300 animate-pulse" />
            <div className="bg-slate-200 shadow-md flex gap-2 p-2">
              <div className="h-9 w-24 rounded bg-slate-300 animate-pulse" />
              <div className="h-9 w-20 rounded bg-slate-300 animate-pulse" />
              <div className="h-9 w-28 rounded bg-slate-300 animate-pulse" />
            </div>
            <div className="p-6 space-y-4">
              <div className="h-8 w-3/4 rounded bg-slate-200 animate-pulse" />
              <div className="h-4 rounded bg-slate-200 animate-pulse" />
              <div className="h-4 w-10/12 rounded bg-slate-200 animate-pulse" />
              <div className="h-4 w-8/12 rounded bg-slate-200 animate-pulse" />
            </div>
          </div>
        </main>
        <aside className="lg:basis-[30%] p-2 lg:p-0 space-y-8">
          <div className="hidden lg:block h-80 rounded bg-white border border-orange-200 animate-pulse" />
          <div className="aspect-square rounded bg-white border border-slate-200 animate-pulse" />
          <div className="aspect-video rounded bg-white border border-slate-200 animate-pulse" />
        </aside>
      </div>
    </div>
  );
}
