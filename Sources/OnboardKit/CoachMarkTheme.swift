import SwiftUI
import UIKit

/// The colours and shapes the built-in styles draw with.
///
/// ```swift
/// var theme = CoachMarkTheme()
/// theme.accent = .orange
/// theme.primaryFill = .orange
/// content.coachMarkTheme(theme)
/// ```
public struct CoachMarkTheme: Sendable {
    /// The dim over the rest of the screen.
    public var dim: Color
    /// The deeper dim of the cutout style, where text sits on it.
    public var deepDim: Color
    /// The ring around the spotlight.
    public var ring: Color
    public var ringWidth: CGFloat
    /// The card's and sheet's background.
    public var surface: Color
    /// Eyebrows, step dots and progress. The app's accent colour if nil.
    public var accent: Color?
    /// The primary button, and the popover's bubble.
    public var primaryFill: Color
    public var primaryLabel: Color
    public var cornerRadius: CGFloat
    /// The hairline around the onboarding cards that sit in the app's layout.
    public var cardBorder: Color
    /// The tick of a finished task on the `.allTasks` setup card. The accent if nil.
    public var done: Color?
    /// Secondary text on the setup checklist's card and list. The system's if nil.
    public var secondaryText: Color?

    public init(
        dim: Color = Color(red: 28 / 255, green: 22 / 255, blue: 40 / 255).opacity(0.66),
        deepDim: Color = Color(red: 14 / 255, green: 11 / 255, blue: 20 / 255).opacity(0.93),
        ring: Color = .white.opacity(0.95),
        ringWidth: CGFloat = 3,
        surface: Color = Color(uiColor: .systemBackground),
        accent: Color? = nil,
        primaryFill: Color = CoachMarkTheme.plum,
        primaryLabel: Color = CoachMarkTheme.plumLabel,
        cornerRadius: CGFloat = 26,
        cardBorder: Color = .primary.opacity(0.08),
        done: Color? = nil,
        secondaryText: Color? = nil
    ) {
        self.dim = dim
        self.deepDim = deepDim
        self.ring = ring
        self.ringWidth = ringWidth
        self.surface = surface
        self.accent = accent
        self.primaryFill = primaryFill
        self.primaryLabel = primaryLabel
        self.cornerRadius = cornerRadius
        self.cardBorder = cardBorder
        self.done = done
        self.secondaryText = secondaryText
    }

    /// Deep plum in light mode, pale lilac in dark mode.
    public static let plum = Color(uiColor: UIColor { traits in
        traits.userInterfaceStyle == .dark
            ? UIColor(red: 0.925, green: 0.902, blue: 0.965, alpha: 1)
            : UIColor(red: 0.180, green: 0.149, blue: 0.251, alpha: 1)
    })

    /// White in light mode, deep plum in dark mode: readable on `plum`.
    public static let plumLabel = Color(uiColor: UIColor { traits in
        traits.userInterfaceStyle == .dark
            ? UIColor(red: 0.133, green: 0.106, blue: 0.188, alpha: 1)
            : .white
    })
}
