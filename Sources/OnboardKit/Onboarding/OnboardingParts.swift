import SwiftUI

/// The parts the onboarding components share: the filled primary button,
/// the tinted icon tile and the card background. They read `CoachMarkTheme`,
/// so the components match the coach marks.

/// The filled capsule button: Continue, Back up now, Create family.
struct OnboardingPrimaryButton: View {
    let title: Text
    var identifier: String
    var isEnabled = true
    let action: () -> Void
    @Environment(\.coachMarkTheme) private var theme

    var body: some View {
        Button(action: action) {
            title
                .font(.body.weight(.semibold))
                .lineLimit(2)
                .multilineTextAlignment(.center)
                .minimumScaleFactor(0.8)
                .foregroundStyle(isEnabled ? theme.primaryLabel : Color.secondary)
                .padding(.horizontal, 20)
                .padding(.vertical, 8)
                .frame(maxWidth: .infinity, minHeight: 50)
                .background(Capsule().fill(isEnabled ? theme.primaryFill : Color.primary.opacity(0.08)))
                .contentShape(Capsule())
        }
        .buttonStyle(.plain)
        .disabled(!isEnabled)
        .accessibilityIdentifier(identifier)
    }
}

/// A symbol on a rounded tile tinted with the accent.
struct OnboardingIconTile: View {
    let systemImage: String
    let accent: Color
    var size: CGFloat = 40

    var body: some View {
        Image(systemName: systemImage)
            .font(.system(size: size * 0.45, weight: .semibold))
            .foregroundStyle(accent)
            .frame(width: size, height: size)
            .background(accent.opacity(0.14), in: RoundedRectangle(cornerRadius: size * 0.3, style: .continuous))
            .accessibilityHidden(true)
    }
}

extension View {
    /// The background of a card that sits in the app's layout: the theme's
    /// surface with a hairline edge, so it reads on a plain or grouped page.
    func onboardingCard(_ theme: CoachMarkTheme, cornerRadius: CGFloat = 22, castsShadow: Bool = true) -> some View {
        background {
            RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                .fill(theme.surface)
                .overlay {
                    RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                        .strokeBorder(theme.cardBorder)
                }
                .shadow(color: .black.opacity(castsShadow ? 0.06 : 0), radius: 12, y: 4)
        }
    }
}

extension CoachMarkTheme {
    /// The accent, or the app's accent colour when the theme has none.
    var resolvedAccent: Color { accent ?? .accentColor }
    /// The theme's secondary text colour, or the system's hierarchical style.
    var secondaryStyle: AnyShapeStyle { secondaryText.map { AnyShapeStyle($0) } ?? AnyShapeStyle(.secondary) }
}
