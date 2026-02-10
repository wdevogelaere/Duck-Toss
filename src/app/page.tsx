"use client";

import DuckToss from "@/components/DuckToss";

export default function Home() {
  // Token gating disabled for now - game loads directly
  const handleToss = async (): Promise<boolean> => {
    return true;
  };

  return (
    <DuckToss
      onToss={handleToss}
      tokenBalance={9999}
      tokensPerToss={50}
    />
  );
}
