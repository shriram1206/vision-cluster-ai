import { ThemeText, ThemeCard, ThemeStack } from "./theme-kit"

export function HistoryList({ history }: { history: any[] }) {
    if (!history || history.length === 0) return null

    return (
        <div style={{ width: "100%" }}>
            <ThemeText size={20} weight={700} style={{ marginBottom: 16 }}>Processing History</ThemeText>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, maxHeight: "70vh", overflowY: "auto", paddingRight: 8 }}>
                {history.map(run => (
                    <ThemeCard key={run.id} padding={16} shadow="sm">
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            <div>
                                <ThemeText weight={600} size={15} style={{ wordBreak: "break-all" }}>{run.image_name}</ThemeText>
                                <ThemeText tone="subtle" size={13}>{new Date(run.created_at).toLocaleString()}</ThemeText>
                            </div>
                            <ThemeStack gap={8}>
                                <div style={{ padding: "4px 10px", background: "#f0fdf4", color: "#166534", borderRadius: 12, fontWeight: 600, fontSize: 12 }}>
                                    K = {run.optimal_k}
                                </div>
                                <div style={{ padding: "4px 10px", background: "#eff6ff", color: "#1d4ed8", borderRadius: 12, fontWeight: 600, fontSize: 12 }}>
                                    {run.objects_count} Objects
                                </div>
                            </ThemeStack>
                        </div>
                    </ThemeCard>
                ))}
            </div>
        </div>
    )
}
