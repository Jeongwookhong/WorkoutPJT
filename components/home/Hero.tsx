export function Hero() {
  return (
    <section
      id="about"
      aria-labelledby="hero-title"
      className="flex flex-1 scroll-mt-16 flex-col items-center justify-center px-5 py-20 text-center sm:px-8"
    >
      <h1
        id="hero-title"
        className="text-5xl font-bold tracking-tighter sm:text-7xl lg:text-8xl"
      >
        Workout<span className="text-accent">PJT</span>
      </h1>
      <p className="mt-6 max-w-xl text-lg leading-relaxed break-keep text-balance text-muted sm:mt-8 sm:text-xl">
        오늘의 운동을 간단하게 기록하고, 꾸준히 쌓이는 변화를 한눈에 확인하세요.
      </p>
    </section>
  )
}
