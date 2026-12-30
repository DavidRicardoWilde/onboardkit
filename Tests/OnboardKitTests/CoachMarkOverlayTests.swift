import SwiftUI
import XCTest
@testable import OnboardKit

@MainActor
final class CoachMarkOverlayTests: XCTestCase {
    private final class Recorder {
        var frame: CGRect?
    }

    private struct RecordingStyle: CoachMarkStyle {
        let recorder: Recorder

        func makeBody(configuration: Configuration) -> some View {
            GeometryReader { proxy in
                let frame = proxy.frame(in: .global)
                Color.clear
                    .onAppear { recorder.frame = frame }
                    .onChange(of: frame) { _, frame in recorder.frame = frame }
            }
        }
    }

    /// A foldable phone has insets on two neighbouring edges, not on opposite ones.
    func testOverlayFillsTheWindowWithUnevenSafeAreaInsets() async throws {
        let bounds = CGRect(x: 0, y: 0, width: 466, height: 678)
        let tour = CoachMarkTour(id: "overlay", steps: [CoachMarkStep(target: "a", title: "Title", message: "Message")],
                                 store: InMemoryCoachMarkStore())
        tour.container = bounds.size
        tour.start()
        tour.update(now: Date()) { _ in CGRect(x: 100, y: 100, width: 44, height: 44) }
        XCTAssertTrue(tour.showsTarget)

        let recorder = Recorder()
        let controller = CoachMarkPresenter.Coordinator.makeController(rootView: CoachMarkOverlay(
            tour: tour, style: AnyCoachMarkStyle(RecordingStyle(recorder: recorder)),
            contentLayoutDirection: .leftToRight
        ))
        controller.additionalSafeAreaInsets = UIEdgeInsets(top: 40, left: 0, bottom: 0, right: 84)
        let window = UIWindow(frame: bounds)
        window.rootViewController = controller
        window.isHidden = false
        defer { window.isHidden = true }
        window.layoutIfNeeded()
        await Task.yield()

        let frame = try XCTUnwrap(recorder.frame)
        XCTAssertEqual(frame.minX, 0, accuracy: 0.5)
        XCTAssertEqual(frame.minY, 0, accuracy: 0.5)
        XCTAssertEqual(frame.width, bounds.width, accuracy: 0.5)
        XCTAssertEqual(frame.height, bounds.height, accuracy: 0.5)
    }
}
