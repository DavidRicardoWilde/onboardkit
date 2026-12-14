import XCTest
@testable import OnboardKit

final class CoachMarkLayoutTests: XCTestCase {
    private let screen = CGSize(width: 390, height: 844)
    private let safeArea = CoachMarkLayout.Insets(top: 59, bottom: 34)

    func testCardGoesUnderATargetNearTheTop() throws {
        let layout = try XCTUnwrap(CoachMarkLayout(
            target: CGRect(x: 300, y: 70, width: 44, height: 44), container: screen, safeArea: safeArea,
            cardHeight: 200))
        XCTAssertEqual(layout.edge, .below)
        XCTAssertGreaterThan(layout.cardFrame.minY, layout.spotFrame.maxY)
        XCTAssertEqual(layout.arrowBase.y, layout.cardFrame.minY)
    }

    func testCardGoesOverATargetNearTheBottom() throws {
        let layout = try XCTUnwrap(CoachMarkLayout(
            target: CGRect(x: 20, y: 760, width: 44, height: 44), container: screen, safeArea: safeArea,
            cardHeight: 200))
        XCTAssertEqual(layout.edge, .above)
        XCTAssertLessThan(layout.cardFrame.maxY, layout.spotFrame.minY)
    }

    func testPreferredEdgeAboveIsUsedWhenItFits() throws {
        let layout = try XCTUnwrap(CoachMarkLayout(
            target: CGRect(x: 100, y: 400, width: 44, height: 44), container: screen, safeArea: safeArea,
            cardHeight: 150, preferredEdge: .above))
        XCTAssertEqual(layout.edge, .above)
    }

    func testCardStaysInsideTheSafeAreaAndArrowClearsCorners() throws {
        let metrics = CoachMarkLayout.Metrics()
        let layout = try XCTUnwrap(CoachMarkLayout(
            target: CGRect(x: 370, y: 70, width: 20, height: 44), container: screen, safeArea: safeArea,
            cardHeight: 200))
        XCTAssertLessThanOrEqual(layout.cardFrame.maxX, screen.width - metrics.gutter)
        XCTAssertLessThanOrEqual(layout.arrowBase.x, layout.cardFrame.maxX - metrics.arrowInset)
    }

    func testOffScreenOrEmptyTargetsGiveNoLayout() {
        XCTAssertNil(CoachMarkLayout(target: CGRect(x: 500, y: 100, width: 44, height: 44), container: screen,
                                     safeArea: safeArea, cardHeight: 100))
        XCTAssertNil(CoachMarkLayout(target: .zero, container: screen, safeArea: safeArea, cardHeight: 100))
    }

    func testSpotShapes() {
        let target = CGRect(x: 0, y: 0, width: 100, height: 40)
        let circle = CoachMarkLayout.spotFrame(for: target, shape: .circle)
        XCTAssertEqual(circle.width, 108)
        XCTAssertEqual(CoachMarkLayout.cornerRadius(of: circle, shape: .circle), 54)
        let capsule = CoachMarkLayout.spotFrame(for: target, shape: .capsule)
        XCTAssertEqual(capsule.height, 48)
        XCTAssertEqual(CoachMarkLayout.cornerRadius(of: capsule, shape: .capsule), 24)
        XCTAssertEqual(CoachMarkLayout.cornerRadius(of: capsule, shape: .roundedRect(cornerRadius: 12)), 16)
    }

    func testSkipSitsInTheTopLeftCornerWhenItIsFree() throws {
        let layout = try XCTUnwrap(CoachMarkLayout(
            target: CGRect(x: 170, y: 400, width: 44, height: 44), container: screen, safeArea: safeArea,
            cardHeight: 200, skipSize: CGSize(width: 96, height: 36)))
        XCTAssertEqual(layout.skipFrame, CGRect(x: 20, y: 63, width: 96, height: 36))
    }

    func testSkipMovesToTheTopRightCornerWhenTheLeftIsCovered() throws {
        let layout = try XCTUnwrap(CoachMarkLayout(
            target: CGRect(x: 16, y: 62, width: 44, height: 44), container: screen, safeArea: safeArea,
            cardHeight: 200, skipSize: CGSize(width: 96, height: 36)))
        XCTAssertEqual(layout.skipFrame, CGRect(x: 274, y: 63, width: 96, height: 36))
    }

    func testSkipMovesBesideTheCardWhenBothCornersAreCovered() throws {
        let layout = try XCTUnwrap(CoachMarkLayout(
            target: CGRect(x: 16, y: 62, width: 358, height: 44), container: screen, safeArea: safeArea,
            cardHeight: 200, shape: .roundedRect(cornerRadius: 12), skipSize: CGSize(width: 96, height: 36)))
        let skip = try XCTUnwrap(layout.skipFrame)
        XCTAssertGreaterThan(skip.minY, layout.cardFrame.maxY)
        XCTAssertEqual(skip.minX, layout.cardFrame.minX)
    }

    func testCardMeasurementBelongsToItsStep() {
        var measurement = CoachMarkCardMeasurement()
        XCTAssertEqual(measurement.height(forStep: 0), 0)
        measurement.record(180, forStep: 0)
        XCTAssertEqual(measurement.height(forStep: 0), 180)
        XCTAssertEqual(measurement.height(forStep: 1), 0, "the next step never borrows the last one's height")
        measurement.record(180, forStep: 1)
        XCTAssertEqual(measurement.height(forStep: 1), 180, "a card as tall as the last one still shows")
        XCTAssertEqual(measurement.height(forStep: 0), 0)
    }
}
