import QtQuick
import QtQuick.Effects
import qs.Commons

Item {
  id: root

  property real iconSize: Style.font.icon
  property color color: Color.foreground
  property bool active: false

  implicitWidth: iconSize
  implicitHeight: iconSize
  width: iconSize
  height: iconSize

  Image {
    id: sourceImage
    anchors.fill: parent
    source: Qt.resolvedUrl(root.active ? "refresh-active.svg" : "refresh-idle.svg")
    sourceSize.width: Math.round(root.iconSize * Screen.devicePixelRatio)
    sourceSize.height: Math.round(root.iconSize * Screen.devicePixelRatio)
    fillMode: Image.PreserveAspectFit
    visible: false
    layer.enabled: true
  }

  // Paint the target color through the SVG's alpha so light, dark, translucent,
  // and urgent colors render faithfully with antialiased edges.
  Rectangle {
    anchors.fill: sourceImage
    color: root.color
    layer.enabled: true
    layer.effect: MultiEffect {
      maskEnabled: true
      maskSource: sourceImage
      maskThresholdMin: 0.5
      maskSpreadAtMin: 1.0
    }
  }
}
