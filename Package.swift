// swift-tools-version: 5.9
// The swift-tools-version declares the minimum version of Swift required to build this package.
//
// NOTE: This Package.swift provides an SPM manifest for the model + service layer so
// it can be compiled and unit-tested without Xcode. The full iOS app must be built
// with Xcode using AlarmClock.xcodeproj.

import PackageDescription

let package = Package(
    name: "AlarmClockCore",
    platforms: [
        .iOS(.v16),
        .macOS(.v13),   // allows `swift test` on macOS
    ],
    products: [
        .library(
            name: "AlarmClockCore",
            targets: ["AlarmClockCore"]
        ),
    ],
    targets: [
        .target(
            name: "AlarmClockCore",
            path: "AlarmClock",
            exclude: [
                "Views",
                "ViewModels",
                "Resources",
                "Info.plist",
                "AlarmClockApp.swift",
            ]
        ),
        .testTarget(
            name: "AlarmClockTests",
            dependencies: ["AlarmClockCore"],
            path: "AlarmClockTests"
        ),
    ]
)
