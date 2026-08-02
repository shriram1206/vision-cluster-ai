import { ThemeStack, ThemeText } from "./theme-kit"
import type { BoundingBox } from "./ResultCanvas"

export function ClusterLegend({ groups }: { groups: BoundingBox[] }) {
    const uniqueGroups = new Map()
    groups.forEach(g => {
        uniqueGroups.set(g.cluster_id, g.color_bgr)
    })

    return (
        <div style={{ marginTop: 24, padding: 16, background: "#f9f9f9", borderRadius: 12, border: "1px solid #eee" }}>
            <ThemeText weight={600} style={{ marginBottom: 16 }}>Cluster Object Legend</ThemeText>
            <ThemeStack wrap gap={16}>
                {Array.from(uniqueGroups.entries()).map(([id, color]) => (
                    <ThemeStack key={id} align="center" gap={8} style={{ background: "#fff", padding: "8px 14px", borderRadius: 8, border: "1px solid #ddd", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
                        <div style={{ width: 14, height: 14, borderRadius: 4, background: `rgb(${color[2]}, ${color[1]}, ${color[0]})` }} />
                        <ThemeText style={{ fontWeight: 600 }}>Group {id}</ThemeText>
                    </ThemeStack>
                ))}
            </ThemeStack>
        </div>
    )
}
