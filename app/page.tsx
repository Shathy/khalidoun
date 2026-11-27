import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 dir-rtl">
      {/* قسم العنوان الرئيسي */}
      <h1 className="text-4xl md:text-6xl font-bold text-amber-500 mb-4 tracking-tight">
        منصة خَالِدُون
      </h1>
      
      <p className="text-lg md:text-xl text-gray-300 max-w-2xl mb-8 leading-relaxed">
        وثيقة رسمية تحفظ سير الشهداء وصورهم، وتربط كل اسم بمسقط رأسه وحيثيات استشهاده.
      </p>

      {/* أزرار التنقل السريع */}
      <div className="flex flex-wrap gap-4 justify-center">
        <Link
          href="/martyrs"
          className="px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-lg transition-colors shadow-lg"
        >
          جدارية الشهداء
        </Link>
        
        <Link
          href="/contribute"
          className="px-6 py-3 border border-amber-500/40 text-amber-400 hover:bg-amber-500/10 font-semibold rounded-lg transition-colors"
        >
          ساهم بالتوثيق
        </Link>
      </div>
    </div>
  );
}
