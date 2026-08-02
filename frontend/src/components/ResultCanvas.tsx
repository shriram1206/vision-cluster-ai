import { useEffect, useRef } from "react"


export type BoundingBox = {
    cluster_id: number
    color_bgr: [number, number, number]
    min_x: number
    min_y: number
    max_x: number
    max_y: number
}

type Props = {
    imageSrc: string
    boxes: BoundingBox[]
}

export function ResultCanvas({ imageSrc, boxes }: Props) {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext("2d")
        if (!ctx) return

        const image = new Image()
        image.onload = () => {
            // Intrinsic sizes
            canvas.width = image.width
            canvas.height = image.height

            // Draw actual base image
            ctx.drawImage(image, 0, 0)

            // Dynamically scale line width and text size for massive 4K/8K smartphone images
            const scale = Math.max(1, canvas.width / 800)
            const strokeWidth = 4 * scale
            const fontSize = 14 * scale
            const labelPadY = 6 * scale
            const labelPadX = 6 * scale
            const boxPadding = 24 * scale
            const boxWidth = 76 * scale

            // Draw ML boxes grouping
            boxes.forEach(box => {
                // OpenCV is BGR. Canvas expects RGB.
                const [b, g, r] = box.color_bgr
                const rgbColor = `rgb(${r}, ${g}, ${b})`

                ctx.beginPath()
                ctx.rect(box.min_x, box.min_y, box.max_x - box.min_x, box.max_y - box.min_y)
                ctx.lineWidth = strokeWidth
                ctx.strokeStyle = rgbColor
                ctx.stroke()

                // Label Box Background
                ctx.fillStyle = rgbColor
                ctx.fillRect(box.min_x, box.min_y - boxPadding, boxWidth, boxPadding)

                // Label Text
                ctx.fillStyle = "#fff"
                ctx.font = `bold ${fontSize}px Inter, sans-serif`
                ctx.fillText(`Group ${box.cluster_id}`, box.min_x + labelPadX, box.min_y - labelPadY)
            })
        }
        image.src = imageSrc
    }, [imageSrc, boxes])

    return (
        <div style={{ width: "100%", maxHeight: "35vh", display: "flex", justifyContent: "center", overflow: "hidden", borderRadius: 8, background: "#fafafa" }}>
            <canvas
                ref={canvasRef}
                style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", display: "block" }}
            />
        </div>
    )
}
