"use client"

import { MeshGradient } from "@paper-design/shaders-react"
import type React from "react"
import { useRef } from "react"

interface ShaderBackgroundProps {
  children: React.ReactNode
  colors?: string[]
  speed?: number
}

export function ShaderBackground({ children, colors, speed = 0.3 }: ShaderBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  return (
    <div ref={containerRef} className="w-full relative overflow-hidden">
      <MeshGradient
        className="absolute inset-0 w-full h-full"
        colors={colors ?? ["#000000", "#8B4513", "#ffffff", "#3E2723", "#5D4037"]}
        speed={speed}
        distortion={0.4}
        swirl={0.3}
      />
      {children}
    </div>
  )
}
