"use client";

import React, { useEffect, useRef, useState } from "react";
import { Button, Dialog } from "@/components/ui";
import { formatPaise } from "@/lib/money/paise";
import { Sparkles, CheckCircle2 } from "lucide-react";

interface ScratchCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRewardWon: (discountPaise: number, label: string) => void;
}

const REWARD_POOL = [
  { paise: 5000, label: "₹50 Instant Table Discount" },
  { paise: 7500, label: "₹75 Chef's Table Bonus" },
  { paise: 10000, label: "₹100 Golden Cloche Reward" },
];

export const ScratchCardModal: React.FC<ScratchCardModalProps> = ({
  isOpen,
  onClose,
  onRewardWon,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isScratching, setIsScratching] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [prize] = useState(
    () => REWARD_POOL[Math.floor(Math.random() * REWARD_POOL.length)]
  );

  useEffect(() => {
    if (!isOpen) return;
    setRevealed(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Paint champagne gold scratch foil
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, "#D8BC8E");
    grad.addColorStop(0.5, "#B48B4F");
    grad.addColorStop(1, "#8F6A35");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#4D0516";
    ctx.font = "bold 16px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Scratch Here to Reveal Reward", canvas.width / 2, canvas.height / 2 + 5);
  }, [isOpen]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    // Check scratched percentage
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    for (let i = 3; i < pixels.length; i += 16) {
      if (pixels[i] === 0) cleared++;
    }
    const totalSampled = pixels.length / 16;
    if (cleared / totalSampled > 0.35) {
      triggerReveal();
    }
  };

  const triggerReveal = () => {
    if (revealed) return;
    setRevealed(true);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    onRewardWon(prize.paise, prize.label);
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Table Scratch & Win"
      description="Scratch the golden foil to unlock an instant discount applied automatically to your bill."
      maxWidth="sm"
    >
      <div className="space-y-5 text-center">
        <div className="relative mx-auto w-full max-w-[300px] h-[160px] rounded-2xl border-2 border-champagne bg-gradient-to-br from-roseSurface to-white flex flex-col items-center justify-center p-4 overflow-hidden select-none shadow-card">
          {/* Underlying Reward */}
          <div className="flex flex-col items-center gap-1.5">
            <Sparkles className="w-6 h-6 text-burgundy" />
            <span className="text-xs font-bold uppercase tracking-wider text-burgundy">
              You Unlocked
            </span>
            <span className="font-serif text-2xl font-bold text-mainText">
              {formatPaise(prize.paise)} OFF
            </span>
            <span className="text-xs text-mainText-muted">{prize.label}</span>
          </div>

          {/* HTML5 Scratch Canvas Overlay */}
          <canvas
            ref={canvasRef}
            width={300}
            height={160}
            onMouseDown={(e) => {
              setIsScratching(true);
              scratchAt(e.clientX, e.clientY);
            }}
            onMouseMove={(e) => {
              if (isScratching) scratchAt(e.clientX, e.clientY);
            }}
            onMouseUp={() => setIsScratching(false)}
            onMouseLeave={() => setIsScratching(false)}
            onTouchStart={(e) => {
              if (e.touches[0]) {
                setIsScratching(true);
                scratchAt(e.touches[0].clientX, e.touches[0].clientY);
              }
            }}
            onTouchMove={(e) => {
              if (e.touches[0]) {
                scratchAt(e.touches[0].clientX, e.touches[0].clientY);
              }
            }}
            onTouchEnd={() => setIsScratching(false)}
            className={`absolute inset-0 w-full h-full cursor-pointer touch-none transition-opacity duration-300 ${
              revealed ? "opacity-0 pointer-events-none" : "opacity-100"
            }`}
          />
        </div>

        {revealed ? (
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
              <CheckCircle2 className="w-4 h-4" />
              <span>{formatPaise(prize.paise)} discount applied to your bill!</span>
            </div>
            <Button className="w-full" onClick={onClose}>
              Continue to Payment
            </Button>
          </div>
        ) : (
          <Button variant="outline" size="sm" onClick={triggerReveal}>
            Tap to Reveal (Accessibility Fallback)
          </Button>
        )}
      </div>
    </Dialog>
  );
};
