import type { CSSProperties, ReactNode } from "react"

export const theme = {
  colors: {
    bg: "#ffffff",
    bgSoft: "#fafafa",
    surface: "#ffffff",
    surfaceSoft: "#f7f7f7",
    text: "#0a0a0a",
    textMuted: "#737373",
    textSubtle: "#a3a3a3",
    border: "#e5e5e5",
    borderSoft: "#f0f0f0",
    primary: "#0a0a0a",
    primaryHover: "#171717",
    primaryText: "#ffffff",
    success: "#22c55e",
    successBg: "#f0fdf4",
    danger: "#dc2626",
    dangerBg: "#fef2f2",
  },
  radius: {
    sm: 8,
    md: 10,
    lg: 14,
    xl: 20,
    xxl: 24,
  },
  shadow: {
    sm: "0 1px 2px rgba(0, 0, 0, 0.06)",
    md: "0 4px 14px rgba(10, 10, 10, 0.12)",
    lg: "0 24px 60px rgba(10, 10, 10, 0.25)",
  },
  font: {
    body: "'Geist', 'Inter', sans-serif",
    display: "'Instrument Serif', Georgia, serif",
  },
  layout: {
    container: 1100,
    pagePadding: 48,
  },
} as const

type ThemeVariant = "solid" | "outline" | "ghost"
type ThemeTone = "default" | "muted" | "success" | "danger"

export type ThemeButtonProps = {
  children: ReactNode
  variant?: ThemeVariant
  tone?: ThemeTone
  href?: string
  onClick?: () => void
  type?: "button" | "submit" | "reset"
  fullWidth?: boolean
  disabled?: boolean
  style?: CSSProperties
}

export function ThemeButton({
  children,
  variant = "solid",
  tone = "default",
  href,
  onClick,
  type = "button",
  fullWidth = false,
  disabled = false,
  style,
}: ThemeButtonProps) {
  const isSolid = variant === "solid"
  const isOutline = variant === "outline"
  const isGhost = variant === "ghost"

  const background = isSolid
    ? tone === "default"
      ? theme.colors.primary
      : tone === "success"
        ? theme.colors.success
        : tone === "danger"
          ? theme.colors.danger
          : theme.colors.primary
    : isOutline
      ? theme.colors.surface
      : "transparent"

  const color = isSolid
    ? theme.colors.primaryText
    : tone === "success"
      ? "#15803d"
      : tone === "danger"
        ? theme.colors.danger
        : theme.colors.primary

  const borderColor = isOutline ? theme.colors.border : "transparent"

  const baseStyle: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    width: fullWidth ? "100%" : "auto",
    padding: "12px 18px",
    borderRadius: theme.radius.md,
    border: `1px solid ${borderColor}`,
    background,
    color,
    textDecoration: "none",
    fontFamily: theme.font.body,
    fontSize: 14,
    fontWeight: 600,
    letterSpacing: "-0.2px",
    boxShadow: isSolid ? theme.shadow.sm : "none",
    opacity: disabled ? 0.55 : 1,
    pointerEvents: disabled ? "none" : "auto",
    transition: "transform 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease, color 0.15s ease",
    cursor: disabled ? "not-allowed" : "pointer",
    ...(isGhost ? { padding: "8px 12px", background: "transparent" } : {}),
    ...style,
  }

  if (href) {
    return (
      <a href={href} style={baseStyle} aria-disabled={disabled} onClick={disabled ? (event) => event.preventDefault() : undefined}>
        {children}
      </a>
    )
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} style={baseStyle}>
      {children}
    </button>
  )
}

type ThemeCardProps = {
  children: ReactNode
  padding?: number | string
  radius?: keyof typeof theme.radius
  background?: string
  border?: string
  shadow?: keyof typeof theme.shadow | "none"
  style?: CSSProperties
}

export function ThemeCard({
  children,
  padding = 24,
  radius = "xl",
  background = theme.colors.surface,
  border = theme.colors.border,
  shadow = "none",
  style,
}: ThemeCardProps) {
  return (
    <div
      style={{
        background,
        border: `1px solid ${border}`,
        borderRadius: theme.radius[radius],
        padding,
        boxShadow: shadow === "none" ? "none" : theme.shadow[shadow],
        ...style,
      }}
    >
      {children}
    </div>
  )
}

type ThemeInputProps = {
  label?: string
  helperText?: string
  errorText?: string
  placeholder?: string
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  type?: string
  multiline?: boolean
  rows?: number
  fullWidth?: boolean
  style?: CSSProperties
}

export function ThemeInput({
  label,
  helperText,
  errorText,
  placeholder,
  value,
  defaultValue,
  onChange,
  type = "text",
  multiline = false,
  rows = 4,
  fullWidth = true,
  style,
}: ThemeInputProps) {
  const sharedStyle: CSSProperties = {
    width: fullWidth ? "100%" : "auto",
    padding: "12px 14px",
    borderRadius: theme.radius.md,
    border: `1px solid ${errorText ? theme.colors.danger : theme.colors.border}`,
    background: theme.colors.surface,
    color: theme.colors.text,
    fontFamily: theme.font.body,
    fontSize: 14,
    transition: "border-color 0.15s ease, box-shadow 0.15s ease",
    ...style,
  }

  return (
    <label style={{ display: "block", width: fullWidth ? "100%" : "auto" }}>
      {label ? (
        <span style={{ display: "block", marginBottom: 8, fontSize: 13, fontWeight: 600, color: theme.colors.text, letterSpacing: "-0.1px" }}>
          {label}
        </span>
      ) : null}
      {multiline ? (
        <textarea
          rows={rows}
          placeholder={placeholder}
          value={value}
          defaultValue={defaultValue}
          onChange={(event) => onChange?.(event.target.value)}
          style={sharedStyle as CSSProperties}
        />
      ) : (
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          defaultValue={defaultValue}
          onChange={(event) => onChange?.(event.target.value)}
          style={sharedStyle}
        />
      )}
      {errorText ? (
        <span style={{ display: "block", marginTop: 8, fontSize: 12, color: theme.colors.danger }}>{errorText}</span>
      ) : helperText ? (
        <span style={{ display: "block", marginTop: 8, fontSize: 12, color: theme.colors.textSubtle }}>{helperText}</span>
      ) : null}
    </label>
  )
}

type ThemeBadgeProps = {
  children: ReactNode
  tone?: ThemeTone
  style?: CSSProperties
}

export function ThemeBadge({ children, tone = "default", style }: ThemeBadgeProps) {
  const colors = {
    default: { bg: theme.colors.bgSoft, fg: theme.colors.textMuted, border: theme.colors.border },
    muted: { bg: theme.colors.bgSoft, fg: theme.colors.textSubtle, border: theme.colors.borderSoft },
    success: { bg: theme.colors.successBg, fg: "#15803d", border: "#bbf7d0" },
    danger: { bg: theme.colors.dangerBg, fg: theme.colors.danger, border: "#fecaca" },
  }[tone]

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "6px 10px",
        borderRadius: 999,
        border: `1px solid ${colors.border}`,
        background: colors.bg,
        color: colors.fg,
        fontSize: 13,
        fontWeight: 500,
        lineHeight: 1,
        ...style,
      }}
    >
      {children}
    </span>
  )
}

type ThemeSectionProps = {
  children: ReactNode
  title?: string
  eyebrow?: string
  description?: string
  maxWidth?: number
  align?: "left" | "center"
  style?: CSSProperties
}

export function ThemeSection({ children, title, eyebrow, description, maxWidth = theme.layout.container, align = "left", style }: ThemeSectionProps) {
  return (
    <section style={{ width: "100%", maxWidth, margin: "0 auto", padding: `0 ${theme.layout.pagePadding}px`, textAlign: align, ...style }}>
      {eyebrow ? (
        <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "3px", color: theme.colors.textSubtle, textTransform: "uppercase", marginBottom: 20 }}>
          {eyebrow}
        </p>
      ) : null}
      {title ? (
        <h2 style={{ fontFamily: theme.font.display, fontSize: "clamp(36px, 4vw, 52px)", fontWeight: 400, letterSpacing: "-1.5px", lineHeight: 1.1, marginBottom: description ? 18 : 0 }}>
          {title}
        </h2>
      ) : null}
      {description ? <p style={{ color: theme.colors.textMuted, fontSize: 17, lineHeight: 1.65, marginBottom: 0, maxWidth: align === "center" ? 460 : 620, marginLeft: align === "center" ? "auto" : 0, marginRight: align === "center" ? "auto" : 0 }}>{description}</p> : null}
      <div style={{ marginTop: title || description ? 32 : 0 }}>{children}</div>
    </section>
  )
}

type ThemeDividerProps = {
  style?: CSSProperties
}

export function ThemeDivider({ style }: ThemeDividerProps) {
  return (
    <div
      style={{
        height: 1,
        width: "100%",
        background: "linear-gradient(to right, transparent, #e5e5e5 30%, #e5e5e5 70%, transparent)",
        ...style,
      }}
    />
  )
}

type ThemeStackProps = {
  children: ReactNode
  gap?: number
  align?: CSSProperties["alignItems"]
  justify?: CSSProperties["justifyContent"]
  wrap?: boolean
  style?: CSSProperties
}

export function ThemeStack({ children, gap = 12, align = "center", justify = "flex-start", wrap = false, style }: ThemeStackProps) {
  return (
    <div
      style={{
        display: "flex",
        gap,
        alignItems: align,
        justifyContent: justify,
        flexWrap: wrap ? "wrap" : "nowrap",
        ...style,
      }}
    >
      {children}
    </div>
  )
}

type ThemeTextProps = {
  children: ReactNode
  size?: number
  tone?: "default" | "muted" | "subtle"
  weight?: 400 | 500 | 600 | 700
  style?: CSSProperties
}

export function ThemeText({ children, size = 14, tone = "default", weight = 400, style }: ThemeTextProps) {
  const color = tone === "muted" ? theme.colors.textMuted : tone === "subtle" ? theme.colors.textSubtle : theme.colors.text

  return (
    <p style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.7, ...style }}>{children}</p>
  )
}

type ThemeContainerProps = {
  children: ReactNode
  maxWidth?: number
  paddingX?: number
  style?: CSSProperties
}

export function ThemeContainer({ children, maxWidth = theme.layout.container, paddingX = theme.layout.pagePadding, style }: ThemeContainerProps) {
  return (
    <div style={{ width: "100%", maxWidth, margin: "0 auto", paddingLeft: paddingX, paddingRight: paddingX, ...style }}>
      {children}
    </div>
  )
}