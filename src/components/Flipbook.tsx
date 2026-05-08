import { useState, useEffect, useCallback, useRef } from "react";
import HTMLFlipBook from "react-pageflip";
import { ChevronLeft, ChevronRight, Download, Grid3X3, X, ZoomIn, ZoomOut } from "lucide-react";
import React from "react";

const TOTAL_PAGES = 12;

const getPageUrl = (pageNum: number) => `/catalog/pages/${pageNum}.jpg`;

const Page = React.forwardRef<HTMLDivElement, { number: number; src: string }>(
  ({ number, src }, ref) => {
    return (
      <div
        ref={ref}
        style={{ width: "100%", height: "100%", overflow: "hidden" }}
      >
        <img
          src={src}
          alt={`Halaman ${number}`}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
          draggable={false}
        />
      </div>
    );
  },
);
Page.displayName = "Page";

const Flipbook = () => {
  const [currentPage, setCurrentPage] = useState(0);
  const [showThumbnails, setShowThumbnails] = useState(false);
  const [scale, setScale] = useState(1);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const flipBookRef = useRef<any>(null);
  const thumbnailRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [bookSize, setBookSize] = useState({ w: 400, h: 566 });
  const [isMobile, setIsMobile] = useState(false);
  const [bookKey, setBookKey] = useState(0);

  const pages = Array.from({ length: TOTAL_PAGES }, (_, i) =>
    getPageUrl(i + 1),
  );

  useEffect(() => {
    const calc = () => {
      if (!containerRef.current) return;
      const cw = containerRef.current.clientWidth;
      const ch = containerRef.current.clientHeight;
      const mobile = cw < 768; // Adjust breakpoint for mobile/portrait behavior
      const ratio = 2340 / 1655;

      let pageW: number;
      let pageH: number;

      if (mobile) {
        // Single page mode: try to fill width first with padding
        pageW = cw - 32;
        pageH = Math.floor(pageW * ratio);

        // If it still overflows vertically, scale down by height
        if (pageH > ch - 32) {
          pageH = ch - 32;
          pageW = Math.floor(pageH / ratio);
        }
      } else {
        // Spread mode: each page is half the available width
        pageW = Math.floor((cw - 80) / 2);
        pageH = Math.floor(pageW * ratio);

        // If it overflows vertically, scale down by height
        if (pageH > ch - 64) {
          pageH = ch - 64;
          pageW = Math.floor(pageH / ratio);
        }
      }

      // Ensure minimum sensible size
      pageW = Math.max(150, pageW);
      pageH = Math.floor(pageW * ratio);

      setBookSize({ w: pageW, h: pageH });
      setIsMobile((prev) => {
        if (prev !== mobile) {
          // Force remount when switching modes
          setBookKey((k) => k + 1);
        }
        return mobile;
      });
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);

  const goNext = useCallback(() => {
    flipBookRef.current?.pageFlip()?.flipNext();
  }, []);

  const goPrev = useCallback(() => {
    flipBookRef.current?.pageFlip()?.flipPrev();
  }, []);

  const goToPage = (pageNum: number) => {
    flipBookRef.current?.pageFlip()?.flip(pageNum - 1);
    setShowThumbnails(false);
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const onFlip = (e: any) => {
    setCurrentPage(e.data);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "Escape") setShowThumbnails(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev]);

  useEffect(() => {
    if (showThumbnails && thumbnailRef.current) {
      const active = thumbnailRef.current.querySelector("[data-active='true']");
      active?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [currentPage, showThumbnails]);

  const displayPage = currentPage + 1;
  const pageLabel = isMobile
    ? `${displayPage}`
    : currentPage === 0
      ? "1"
      : currentPage + 2 <= TOTAL_PAGES
        ? `${displayPage}-${displayPage + 1}`
        : `${displayPage}`;

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gradient-to-br from-flipbook-bg to-flipbook-bg/90">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-3 sm:px-6 py-3 bg-flipbook-toolbar/95 backdrop-blur-md text-flipbook-toolbar-fg shadow-md z-20 shrink-0 transition-all gap-1">
        <div className="flex items-center gap-2 shrink-0">
          <h1 className="text-xs sm:text-sm font-semibold tracking-wide whitespace-nowrap">
            E-Modul SIAGA Siber
          </h1>
        </div>
        <div className="flex items-center gap-0 sm:gap-1 shrink-0">
          <span className="text-[10px] sm:text-xs opacity-70 mr-1 sm:mr-2 whitespace-nowrap">
            {pageLabel} / {TOTAL_PAGES}
          </span>
          <button
            onClick={() => setScale((s) => Math.max(0.5, s - 0.1))}
            className="p-1.5 sm:p-2 rounded-md hover:bg-primary/20 transition-colors"
            title="Perkecil"
          >
            <ZoomOut size={16} className="sm:w-[18px] sm:h-[18px]" />
          </button>
          <button
            onClick={() => setScale((s) => Math.min(1.8, s + 0.1))}
            className="p-1.5 sm:p-2 rounded-md hover:bg-primary/20 transition-colors"
            title="Perbesar"
          >
            <ZoomIn size={16} className="sm:w-[18px] sm:h-[18px]" />
          </button>
          <button
            onClick={() => setShowThumbnails(!showThumbnails)}
            className="p-1.5 sm:p-2 rounded-md hover:bg-primary/20 transition-colors"
            title="Daftar Halaman"
          >
            <Grid3X3 size={16} className="sm:w-[18px] sm:h-[18px]" />
          </button>
          <a
            href="/catalog/E-Modul SIAGA SIBER.pdf"
            download="E-Modul_SIAGA_Siber.pdf"
            className="p-1.5 sm:p-2 rounded-md hover:bg-primary/20 transition-colors"
            title="Download E-Modul"
          >
            <Download size={16} className="sm:w-[18px] sm:h-[18px]" />
          </a>
        </div>
      </div>

      {/* Main area - perfect fit */}
      <div
        ref={containerRef}
        className="flex-1 flex flex-col items-center justify-center relative overflow-hidden"
      >
        {/* Navigation arrows */}
        <button
          onClick={goPrev}
          disabled={currentPage === 0}
          className="fixed left-2 sm:left-4 md:left-6 top-1/2 -translate-y-1/2 z-10 p-2 sm:p-3 rounded-full bg-flipbook-toolbar/70 backdrop-blur-sm text-flipbook-toolbar-fg hover:bg-primary hover:text-primary-foreground hover:scale-110 shadow-lg transition-all disabled:opacity-0 disabled:cursor-not-allowed"
        >
          <ChevronLeft size={24} className="sm:w-8 sm:h-8" />
        </button>
        <button
          onClick={goNext}
          disabled={currentPage >= TOTAL_PAGES - 1}
          className="fixed right-2 sm:right-4 md:right-6 top-1/2 -translate-y-1/2 z-10 p-2 sm:p-3 rounded-full bg-flipbook-toolbar/70 backdrop-blur-sm text-flipbook-toolbar-fg hover:bg-primary hover:text-primary-foreground hover:scale-110 shadow-lg transition-all disabled:opacity-0 disabled:cursor-not-allowed"
        >
          <ChevronRight size={24} className="sm:w-8 sm:h-8" />
        </button>

        <div
          style={{
            transform: `scale(${scale})`,
            transformOrigin: "top center",
            transition: "transform 0.3s ease",
          }}
        >
          {/* @ts-expect-error react-pageflip types */}
          <HTMLFlipBook
            key={bookKey}
            ref={flipBookRef}
            width={bookSize.w}
            height={bookSize.h}
            size="fixed"
            minWidth={200}
            maxWidth={bookSize.w}
            minHeight={280}
            maxHeight={bookSize.h}
            showCover={true}
            maxShadowOpacity={isMobile ? 0.3 : 0.5}
            mobileScrollSupport={true}
            onFlip={onFlip}
            className=""
            flippingTime={600}
            usePortrait={isMobile}
            startZIndex={0}
            autoSize={false}
            drawShadow={true}
            useMouseEvents={true}
            swipeDistance={30}
            showPageCorners={true}
            disableFlipByClick={false}
            startPage={0}
            clickEventForward={true}
          >
            {pages.map((src, idx) => (
              <Page key={idx} number={idx + 1} src={src} />
            ))}
          </HTMLFlipBook>
        </div>
      </div>

      {/* Thumbnail overlay */}
      {showThumbnails && (
        <div className="fixed inset-0 z-30 bg-flipbook-bg/95 flex flex-col animate-fade-in">
          <div className="flex items-center justify-between px-3 sm:px-4 py-3 border-b border-border/20 sticky top-0 bg-flipbook-bg/95 backdrop-blur-sm">
            <h2 className="text-flipbook-toolbar-fg font-medium text-sm">
              Daftar Halaman
            </h2>
            <button
              onClick={() => setShowThumbnails(false)}
              className="p-2 rounded-md text-flipbook-toolbar-fg hover:bg-primary/20 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
          <div
            ref={thumbnailRef}
            className="flex-1 overflow-y-auto px-3 sm:px-4 py-4"
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
              {pages.map((src, idx) => {
                const isActive = idx === currentPage;
                return (
                  <button
                    key={idx}
                    data-active={isActive}
                    onClick={() => goToPage(idx + 1)}
                    className={`group relative rounded-xl overflow-hidden border-2 bg-card/40 p-1.5 sm:p-2 transition-all hover:scale-[1.02] ${isActive ? "border-primary shadow-lg shadow-primary/30" : "border-transparent hover:border-primary/40"}`}
                  >
                    <div className="aspect-[1655/2340] w-full overflow-hidden rounded-md bg-card flex items-center justify-center">
                      <img
                        src={src}
                        alt={`Halaman ${idx + 1}`}
                        className="w-full h-full object-contain"
                        loading="lazy"
                      />
                    </div>
                    <div className="mt-1.5 text-center text-xs sm:text-sm font-medium text-flipbook-toolbar-fg">
                      {idx + 1}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Flipbook;
