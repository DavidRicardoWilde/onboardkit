import SwiftUI

/// One stop of a tour: the control it points at and what it says.
///
/// ```swift
/// CoachMarkStep(target: "switcher",
///               eyebrow: "Other lists",
///               title: "Switch lists here",
///               message: "Tap to jump to another list.")
/// ```
public struct CoachMarkStep {
    /// The id given to the control with `.coachMarkTarget(_:)`.
    public var target: String
    /// The small label over the title. Optional.
    public var eyebrow: Text?
    public var title: Text
    public var message: Text
    /// The spotlight's shape around the control.
    public var shape: CoachMarkSpotShape
    /// Colours the eyebrow, the step dots and the progress. The theme's accent if nil.
    public var accent: Color?
    /// A button of the step's own, such as "Turn on backup". Tapping it ends the tour, then runs it.
    public var action: CoachMarkAction?
    /// Overrides the tour's minimum time before Next, for this step only.
    public var minimumDwell: Duration?
    /// Brings the control on screen before the step shows, such as a scroll
    /// to it with `ScrollViewProxy.scrollTo`. The tour runs it on a later
    /// turn of the main loop, never inside a view update, and skips it if the
    /// tour has ended or moved on by then. It then waits up to
    /// `CoachMarkTiming.patience` for the control rather than passing the
    /// step over, keeping the screen dimmed between steps.
    public var prepare: (@MainActor () -> Void)?

    public init(
        target: String,
        eyebrow: LocalizedStringKey? = nil,
        title: LocalizedStringKey,
        message: LocalizedStringKey,
        shape: CoachMarkSpotShape = .circle,
        accent: Color? = nil,
        action: CoachMarkAction? = nil,
        minimumDwell: Duration? = nil,
        prepare: (@MainActor () -> Void)? = nil
    ) {
        self.init(target: target, eyebrow: eyebrow.map { Text($0) }, title: Text(title), message: Text(message),
                  shape: shape, accent: accent, action: action, minimumDwell: minimumDwell, prepare: prepare)
    }

    /// Builds a step from `Text` values, for text that is already localized or styled.
    public init(
        target: String,
        eyebrow: Text?,
        title: Text,
        message: Text,
        shape: CoachMarkSpotShape = .circle,
        accent: Color? = nil,
        action: CoachMarkAction? = nil,
        minimumDwell: Duration? = nil,
        prepare: (@MainActor () -> Void)? = nil
    ) {
        self.target = target
        self.eyebrow = eyebrow
        self.title = title
        self.message = message
        self.shape = shape
        self.accent = accent
        self.action = action
        self.minimumDwell = minimumDwell
        self.prepare = prepare
    }
}

/// A step's own button, so a tour can do the setup rather than only point at it.
public struct CoachMarkAction {
    public var title: Text
    public var perform: @MainActor () -> Void

    public init(_ title: LocalizedStringKey, perform: @escaping @MainActor () -> Void) {
        self.title = Text(title)
        self.perform = perform
    }

    public init(title: Text, perform: @escaping @MainActor () -> Void) {
        self.title = title
        self.perform = perform
    }
}

/// The spotlight's shape: a circle for a round button, a capsule for a pill,
/// a rounded rectangle for a card or a row.
public enum CoachMarkSpotShape: Equatable, Sendable {
    case circle
    case capsule
    case roundedRect(cornerRadius: CGFloat)
}
