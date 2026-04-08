import { useState, useEffect, useCallback, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ImageCarouselProps {
  images: string[];
  autoPlayInterval?: number;
}

function ImageCarousel({ images, autoPlayInterval = 4500 }: ImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const goToSlide = useCallback((index: number) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentIndex(index);
    setTimeout(() => setIsTransitioning(false), 600);
  }, [isTransitioning]);

  const goToNext = useCallback(() => {
    const nextIndex = (currentIndex + 1) % images.length;
    goToSlide(nextIndex);
  }, [currentIndex, images.length, goToSlide]);

  const goToPrevious = useCallback(() => {
    const prevIndex = (currentIndex - 1 + images.length) % images.length;
    goToSlide(prevIndex);
  }, [currentIndex, images.length, goToSlide]);

  useEffect(() => {
    if (isPaused || images.length <= 1) return;

    const interval = setInterval(goToNext, autoPlayInterval);
    return () => clearInterval(interval);
  }, [currentIndex, isPaused, autoPlayInterval, images.length, goToNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe) {
      goToNext();
    }
    if (isRightSwipe) {
      goToPrevious();
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePosition({ x, y });
  };

  const getSlidePosition = (index: number) => {
    const diff = index - currentIndex;
    const total = images.length;

    let position = diff;
    if (diff > total / 2) position = diff - total;
    if (diff < -total / 2) position = diff + total;

    return position;
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full group"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        setMousePosition({ x: 0, y: 0 });
      }}
      onMouseMove={handleMouseMove}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative w-full mx-auto max-w-7xl" style={{ height: 'min(70vh, 600px)' }}>
        <div className="absolute inset-0 flex items-center justify-center px-4 md:px-0">
          {images.map((image, index) => {
            const position = getSlidePosition(index);
            const isActive = position === 0;
            const isPrev = position === -1;
            const isNext = position === 1;
            const isVisible = Math.abs(position) <= 1;

            return (
              <div
                key={index}
                className={`absolute transition-all duration-700 ease-in-out ${
                  isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
                } ${isActive ? 'block' : 'hidden md:block'}`}
                style={{
                  transform: `
                    translateX(${position * 45}%)
                    translateY(${isActive ? mousePosition.y * 10 : 0}px)
                    scale(${isActive ? 1 : 0.85})
                    rotateY(${isActive ? mousePosition.x * 5 : position * -8}deg)
                  `,
                  zIndex: isActive ? 30 : isPrev || isNext ? 20 : 10,
                  width: isActive ? '100%' : '85%',
                  maxWidth: isActive ? '1200px' : '1000px',
                  filter: isActive ? 'blur(0px) brightness(1)' : 'blur(1px) brightness(0.7)',
                }}
              >
                <div className="relative w-full h-full">
                  <div
                    className={`bg-white rounded-2xl shadow-2xl overflow-hidden transition-all duration-700 ${
                      isActive ? 'shadow-pink-200/50' : 'shadow-gray-400/30'
                    }`}
                    style={{
                      height: 'min(55vh, 500px)',
                    }}
                  >
                    <img
                      src={image}
                      alt={`Slide ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <button
        onClick={goToPrevious}
        className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 bg-white/95 hover:bg-white p-3 md:p-4 rounded-full shadow-2xl opacity-70 md:opacity-0 group-hover:opacity-100 transition-all duration-300 transform hover:scale-110 z-40 backdrop-blur-sm active:scale-95"
        aria-label="Previous slide"
      >
        <ChevronLeft size={24} className="text-gray-800 md:w-7 md:h-7" />
      </button>

      <button
        onClick={goToNext}
        className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 bg-white/95 hover:bg-white p-3 md:p-4 rounded-full shadow-2xl opacity-70 md:opacity-0 group-hover:opacity-100 transition-all duration-300 transform hover:scale-110 z-40 backdrop-blur-sm active:scale-95"
        aria-label="Next slide"
      >
        <ChevronRight size={24} className="text-gray-800 md:w-7 md:h-7" />
      </button>

      <div
        className="absolute left-1/2 -translate-x-1/2 flex gap-2 z-40"
        style={{ bottom: 'max(-60px, -10vh)' }}
      >
        {images.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`transition-all duration-300 rounded-full ${
              index === currentIndex
                ? 'w-10 h-3 bg-gradient-to-r from-pink-500 to-purple-500 shadow-lg'
                : 'w-3 h-3 bg-gray-400 hover:bg-gray-600'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

export default ImageCarousel;
