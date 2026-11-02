
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function HeroScroll() {
  const canvasRef = useRef(null);
  const sectionRef = useRef(null);
  const messageRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    const message = messageRef.current;
    const context = canvas.getContext("2d");

    const frameCount = 119;
    const images = [];
    const animation = { frame: 0 };

    let loaded = 0;
    let destroyed = false;
    let tween;

    const render = () => {
      const image = images[Math.round(animation.frame)];

      if (!image || !image.complete) return;

      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const dpr = window.devicePixelRatio || 1;

      context.clearRect(0, 0, width * dpr, height * dpr);

      const scale = Math.max(
        width / image.width,
        height / image.height
      );

      const x = (width - image.width * scale) / 2;
      const y = (height - image.height * scale) / 2;

      context.drawImage(
        image,
        x * dpr,
        y * dpr,
        image.width * scale * dpr,
        image.height * scale * dpr
      );
    };

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;

      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;

      canvas.style.width = "100%";
      canvas.style.height = "100%";

      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      render();
    };

    gsap.set(message, {
      opacity: 0,
      y: 25,
      scale: 0.96
    });

    const loadFrames = () => {
      for (let i = 1; i <= frameCount; i++) {
        const image = new Image();

        image.src = `/frames/frame-${String(i).padStart(4, "0")}.webp`;

        image.onload = () => {
          if (destroyed) return;

          loaded++;

          if (loaded === frameCount) {
            render();

            tween = gsap.to(animation, {
              frame: frameCount - 1,
              snap: "frame",
              ease: "none",

              scrollTrigger: {
                trigger: section,
                start: "top top",
                end: "+=3000",
                scrub: 0.5,
                pin: true
              },

              onUpdate: () => {
                render();

                const progress = animation.frame / (frameCount - 1);

                const reveal = gsap.utils.clamp(
                  0,
                  1,
                  (progress - 0.88) / 0.12
                );

                gsap.set(message, {
                  opacity: reveal,
                  y: 25 * (1 - reveal),
                  scale: 0.96 + 0.04 * reveal
                });
              }
            });

            ScrollTrigger.refresh();
          }
        };

        image.onerror = () => {
          console.error(`Failed to load frame ${i}`);
        };

        images.push(image);
      }
    };

    resizeCanvas();
    loadFrames();

    window.addEventListener("resize", resizeCanvas);

    return () => {
      destroyed = true;
      window.removeEventListener("resize", resizeCanvas);

      tween?.scrollTrigger?.kill();
      tween?.kill();
    };
  }, []);

  return (
    <section className="hero-scroll" ref={sectionRef}>
      <canvas ref={canvasRef} />

      <div className="hero-message" ref={messageRef}>
        THIS IS FOR YOU BABE ❤️
      </div>
    </section>
  );
}

export default HeroScroll;
