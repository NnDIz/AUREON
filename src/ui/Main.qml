import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    id: window
    width: 1440
    height: 900
    minimumWidth: 1050
    minimumHeight: 680
    visible: true
    title: "AUREON"
    color: "#0b0a10"

    property string activePage: "Dashboard"
    readonly property color panel: "#14121c"
    readonly property color muted: "#9690a5"
    readonly property color line: "#292435"

    RowLayout {
        anchors.fill: parent
        spacing: 0

        Rectangle {
            Layout.preferredWidth: 248
            Layout.fillHeight: true
            color: "#100e16"

            ColumnLayout {
                anchors.fill: parent
                anchors.margins: 18
                spacing: 16

                RowLayout {
                    spacing: 10
                    Rectangle {
                        width: 38; height: 38; radius: 12
                        color: "#281d3b"
                        Text { anchors.centerIn: parent; text: "A"; color: "#d8c2ff"; font.pixelSize: 22; font.bold: true }
                    }
                    Column {
                        spacing: 1
                        Text { text: "AUREON"; color: "#f4efff"; font.pixelSize: 18; font.bold: true; letterSpacing: 2 }
                        Text { text: "CONTROL CENTER"; color: muted; font.pixelSize: 9; letterSpacing: 1.5 }
                    }
                }

                Rectangle { Layout.fillWidth: true; height: 1; color: line }
                Text { text: "WORKSPACES"; color: muted; font.pixelSize: 10; font.bold: true; font.letterSpacing: 1.5 }

                Repeater {
                    model: [
                        ["Dashboard", "⌂"], ["System Control", "◈"], ["Personalization", "✧"],
                        ["Startup Manager", "↗"], ["Performance", "⌁"], ["Disk Analyzer", "▤"],
                        ["PC Cleaner", "⌫"], ["Automation Studio", "◇"], ["Network", "⌘"],
                        ["Applications", "▦"], ["AUREON Assistant", "◎"], ["Data Recovery", "↶"],
                        ["Diagnostics", "⌕"], ["Settings", "⚙"]
                    ]
                    delegate: Item {
                        Layout.fillWidth: true
                        height: 40
                        Rectangle {
                            anchors.fill: parent
                            radius: 9
                            color: activePage === modelData[0] ? "#292039" : "transparent"
                            border.color: activePage === modelData[0] ? "#493568" : "transparent"
                        }
                        RowLayout {
                            anchors.fill: parent
                            anchors.leftMargin: 11
                            anchors.rightMargin: 10
                            spacing: 11
                            Text { text: modelData[1]; color: activePage === modelData[0] ? "#c9aaff" : muted; font.pixelSize: 17 }
                            Text { text: modelData[0]; color: activePage === modelData[0] ? "#f2eaff" : "#b8b2c4"; font.pixelSize: 12; Layout.fillWidth: true }
                        }
                        MouseArea {
                            anchors.fill: parent
                            cursorShape: Qt.PointingHandCursor
                            onClicked: activePage = modelData[0]
                        }
                    }
                }

                Item { Layout.fillHeight: true }
                Rectangle { Layout.fillWidth: true; height: 1; color: line }
                RowLayout {
                    spacing: 8
                    Rectangle { width: 7; height: 7; radius: 4; color: "#d6a64d" }
                    Text { text: "Foundation preview · 0.1.0"; color: muted; font.pixelSize: 10 }
                }
            }
        }

        Rectangle {
            Layout.fillWidth: true
            Layout.fillHeight: true
            color: "#0d0b12"

            ColumnLayout {
                anchors.fill: parent
                anchors.margins: 30
                spacing: 22

                RowLayout {
                    Layout.fillWidth: true
                    ColumnLayout {
                        spacing: 4
                        Text { text: activePage; color: "#f3effa"; font.pixelSize: 27; font.weight: Font.DemiBold }
                        Text { text: "Universal Windows Control Center"; color: muted; font.pixelSize: 12 }
                    }
                    Item { Layout.fillWidth: true }
                    Rectangle {
                        radius: 9; color: panel; border.color: line
                        Layout.preferredWidth: 150; Layout.preferredHeight: 36
                        RowLayout {
                            anchors.centerIn: parent
                            spacing: 8
                            Rectangle { width: 7; height: 7; radius: 4; color: "#d6a64d" }
                            Text { text: "PRE-ALPHA"; color: "#c5b8d8"; font.pixelSize: 10; font.bold: true; letterSpacing: 1 }
                        }
                    }
                }

                Rectangle { Layout.fillWidth: true; height: 1; color: line }

                GridLayout {
                    Layout.fillWidth: true
                    columns: 2
                    columnSpacing: 14
                    rowSpacing: 14
                    Repeater {
                        model: [
                            ["CPU", "—", "Telemetry adapter not connected"],
                            ["MEMORY", "—", "Telemetry adapter not connected"],
                            ["STORAGE", "—", "Disk inventory not connected"],
                            ["NETWORK", "—", "Network monitor not connected"]
                        ]
                        delegate: Rectangle {
                            Layout.fillWidth: true
                            Layout.preferredHeight: 112
                            radius: 13; color: panel; border.color: line
                            Column {
                                anchors.fill: parent
                                anchors.margins: 17
                                spacing: 8
                                Text { text: modelData[0]; color: muted; font.pixelSize: 10; font.bold: true; letterSpacing: 1.2 }
                                Text { text: modelData[1]; color: "#eee7fa"; font.pixelSize: 25; font.bold: true }
                                Text { text: modelData[2]; color: muted; font.pixelSize: 10 }
                            }
                        }
                    }
                }

                Rectangle {
                    Layout.fillWidth: true
                    Layout.fillHeight: true
                    radius: 14; color: panel; border.color: line
                    ColumnLayout {
                        anchors.fill: parent
                        anchors.margins: 22
                        spacing: 12
                        Text { text: activePage === "Dashboard" ? "Welcome to AUREON" : activePage + " workspace"; color: "#eee7fa"; font.pixelSize: 18; font.bold: true }
                        Text {
                            Layout.fillWidth: true
                            text: activePage === "Dashboard"
                                  ? "The first desktop shell is in place. System integrations will be added behind isolated modules, with explicit permissions for actions that change Windows."
                                  : "This workspace is registered in the navigation shell. Its functional module will be implemented in a dedicated development phase."
                            color: "#b7afc5"; font.pixelSize: 13; wrapMode: Text.WordWrap
                        }
                        Rectangle { Layout.fillWidth: true; height: 1; color: line }
                        Text { text: "FOUNDATION STATUS"; color: muted; font.pixelSize: 10; font.bold: true; font.letterSpacing: 1.2 }
                        Text {
                            text: "✓ Qt Quick application shell\n✓ Workspace navigation prototype\n✓ Dark visual foundation\n○ Windows system adapters\n○ Permission and action service\n○ Persistent storage and event log"
                            color: "#c8bfd4"; font.pixelSize: 12; lineHeight: 1.45
                        }
                        Item { Layout.fillHeight: true }
                        Text { text: "This preview does not yet read or modify Windows system settings."; color: "#d6a64d"; font.pixelSize: 11 }
                    }
                }
            }
        }
    }
}
